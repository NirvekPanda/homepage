# Portfolio Website
Welcome to my portfolio website! This website was developed to showcase my journey and skills as a Software and Machine Learning Engineer. Here you will find details about my academic projects, personal endeavors, and professional experiences.

## Overview
This website serves as a glimpse into who I am professionally. It highlights the projects I've worked on throughout my academic career and in my personal time. The site is built with modern web technologies to ensure a smooth and engaging user experience.

## Technologies Used

### Frontend
- **Next.js**
- **Tailwind CSS**

### Backend
- **Backgrounds powered by Go API**

### Database
- **Firebase - Firestore**
- **Supabase - PostgresSQL**

### Hosting
Self-hosted on a three-node k3s Kubernetes cluster in my homelab (`deploy/`):
- **Docker** - multi-stage image of the Next.js standalone server, published to GitHub Container Registry
- **Argo CD** - keeps the cluster in sync with `deploy/k8s` on `main` (five frontend replicas spread across the nodes)
- **Cloudflare Tunnel** - brings public traffic in with no open ports; Traefik routes it inside the cluster
- **Prometheus + Grafana** - request rate, latency and status codes for the site and the Go travel image API, which runs in the same cluster
- **Vercel** - builds a preview of every pushed branch

## Page Structure

### [Home](https://www.nirvekpandey.com/)
The landing page provides an overview of the website and introduces visitors to my work and professional background.

### [Resume](https://www.nirvekpandey.com/resume)
A dedicated section where you can learn more about my background, skills, academic and professional experiences. 

### [Projects](https://www.nirvekpandey.com/projects)
A showcase of various projects that I have worked on, including a playable 2048 demo. Most projects are stored in Firestore; [`src/app/projects/projectContent.js`](src/app/projects/projectContent.js) adds newer ones (Bio Study, ESP32 Battleship) and updates to existing ones in code, so content changes are reviewed in a pull request like any other change.

### [Blogs](https://www.nirvekpandey.com/blogs)
Work in progress page to display updates on my life through blogs and vlogs.

### [Contact](https://www.nirvekpandey.com/contact)
A page that provides contact information and a form for visitors to reach out for professional inquiries, collaborations, or networking opportunities.

## Branches and deployment
- **Feature branches** open pull requests into `green`.
- **`green`** is the pre-deployment branch. Pull requests into it run the same lint, unit tests and image build as pull requests into `main`, and Vercel builds a preview of it to check before release.
- **`main`** is production. Releases reach it through a pull request from `green`. Each merge runs `.github/workflows/ci.yml`: it builds the image, pushes it to GHCR, and opens and merges a PR that pins the new tag in `deploy/k8s/kustomization.yaml`. Argo CD then rolls it out.
