// Project content that ships with the code, merged over the Firestore
// "projects" collection when the Projects page loads. New projects and
// updates to existing ones go through a pull request (and the green
// pre-deployment branch) like any other change, and nothing here removes a
// project.
//
//   NEW_PROJECTS     added to the carousel, newest work first. One is skipped
//                    if Firestore already has a project with the same name,
//                    so copying it into Firestore later never shows it twice.
//   PROJECT_UPDATES  changes to existing Firestore projects, keyed by document
//                    id. `set` replaces fields; `append` adds to the end of
//                    `description` (as a new paragraph) and `languages`
//                    (skipping tags already there). Once an update has been
//                    copied into Firestore, delete it here or it applies twice.
//
// Description format, as parsed by utils/formatText.js in the project modal:
// a literal backslash-n ("\\n" in this file) starts a new paragraph, "- "
// starts a bullet, *text* is italic and [text](url) is a link.

export const NEW_PROJECTS = [
  {
    id: "repo-bio-study",
    name: "Bio Study",
    description:
      "Built a class-agnostic study platform that turns real course material, such as past exams, quizzes, lecture polls, and worksheets, into practice questions. The app holds no course content of its own: adding a class means adding a folder of its documents and a course config, and a Python pipeline sorts the documents into question sets, checks every question against the course's study plan, and links each one back to its source and the lecture slides it tests. Students practice through six game modes, including spaced-practice drills, full-exam walkthroughs, and flashcards, and progress is tracked as a flower shop where each document's pot blooms as its questions are answered correctly. Progress syncs across devices through a Node.js API that batches autosaves into a Redis write-behind cache backed by MySQL. Self-hosted with Docker, Kubernetes, and Argo CD behind a Cloudflare Tunnel.",
    languages:
      "React, TypeScript, Vite, Node.js, Redis, MySQL, Python, Vitest, Playwright, Docker, Kubernetes, Argo CD, Cloudflare Tunnel, GitHub Actions",
    image: "bio-study.jpg",
    link: "https://biostudy.nirvek.xyz",
    demo: true,
    code: false,
    date: "November 2026 - Present",
    category: "miscellaneous",
  },
  {
    id: "repo-battleship-esp",
    name: "ESP32 Battleship",
    description:
      "Built a two-player Battleship console on an ESP32-C3 microcontroller with two 128x64 OLED panels, one for aiming and one for your own fleet, steered with a 5-way switch. Wrote the game as a hardware-free C++ core that compiles unchanged into the firmware and into a WebAssembly build, so the exact same code plays on the device and in the browser. Developed a Go relay server that pairs players into five concurrent lobbies, carries moves in a compact 8-byte packet protocol, and hands the board back to a player who reconnects mid-match, while two boards can also play each other directly over ESP-NOW with no server at all. Self-hosted the relay on a Proxmox container behind nginx and a Cloudflare Tunnel, with a live operator dashboard and Grafana monitoring. Try it out in your browser at [battleship.nirvek.xyz](https://battleship.nirvek.xyz).",
    languages:
      "C++, ESP32, PlatformIO, WebAssembly, TypeScript, Go, ESP-NOW, nginx, Proxmox, Cloudflare Tunnel, Grafana",
    image: "battleship-esp.jpg",
    link: "https://battleship.nirvek.xyz",
    demo: true,
    code: true,
    github: "https://github.com/NirvekPanda/battleship-esp",
    date: "September 2026",
    category: "game",
  },
];

export const PROJECT_UPDATES = {
  // Portfolio Site (the same id as PORTFOLIO_PROJECT_ID in BackgroundContext.js)
  "8XulpucyZZnvdDMD5RSE": {
    set: {
      date: "February 2025 - Present",
      github: "https://github.com/NirvekPanda/homepage",
    },
    append: {
      description:
        "Recent updates include: self-hosting the site on a three-node k3s Kubernetes cluster in my homelab, packaged as a multi-stage Docker image published to GitHub Container Registry. Each change goes through a GitOps pipeline: GitHub Actions lints, tests, and builds the image, then pins its tag in the cluster manifests, and Argo CD rolls it out to five replicas spread across the nodes. Traffic reaches the cluster through a Cloudflare Tunnel with no open ports, and Prometheus and Grafana track request rates, latency, and status codes for the site and the Go API that serves its travel-photo backgrounds.",
      languages:
        "Docker, Kubernetes, Argo CD, GitHub Actions, Cloudflare Tunnel, Prometheus, Grafana",
    },
  },
};

const normalize = (value) => (value || "").trim().toLowerCase();

const splitList = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function applyUpdate(project, update) {
  if (!update) return project;
  const { set = {}, append = {} } = update;
  const next = { ...project, ...set };

  if (append.description) {
    next.description = next.description
      ? `${next.description}\\n${append.description}`
      : append.description;
  }

  if (append.languages) {
    const current = splitList(next.languages);
    const seen = new Set(current.map(normalize));
    const extra = splitList(append.languages).filter((language) => {
      const key = normalize(language);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    next.languages = [...current, ...extra].join(", ");
  }

  return next;
}

export function mergeProjects(
  firestoreProjects = [],
  { newProjects = NEW_PROJECTS, updates = PROJECT_UPDATES } = {}
) {
  const existing = firestoreProjects.map((project) =>
    applyUpdate(project, updates[project.id])
  );
  const names = new Set(existing.map((project) => normalize(project.name)));
  const added = newProjects.filter((project) => !names.has(normalize(project.name)));
  return [...added, ...existing];
}
