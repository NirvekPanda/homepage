import {
  NEW_PROJECTS,
  PROJECT_UPDATES,
  applyUpdate,
  mergeProjects,
} from '../../projects/projectContent'
import { parseContent } from '../../utils/formatText'
import { PORTFOLIO_PROJECT_ID } from '../../contexts/BackgroundContext'

jest.mock('../../utils/backgroundUpdater', () => ({
  useBackgroundUpdater: () => ({}),
}))

const firestoreProjects = [
  {
    id: PORTFOLIO_PROJECT_ID,
    name: 'Portfolio Site',
    description: 'Developed this website.',
    languages: 'Next.js, Tailwind CSS, GitHub Actions',
    date: 'Feburary 2025 - March 2025',
    github: 'zhttps://github.com/NirvekPanda/homepage',
    category: 'miscellaneous',
  },
  { id: 'abc', name: '2048 Calculator', description: 'Expectimax.', languages: 'Python' },
]

describe('mergeProjects', () => {
  it('keeps every Firestore project and adds the new ones first', () => {
    const merged = mergeProjects(firestoreProjects)

    expect(merged).toHaveLength(firestoreProjects.length + NEW_PROJECTS.length)
    expect(merged.slice(0, NEW_PROJECTS.length).map((p) => p.name)).toEqual(
      NEW_PROJECTS.map((p) => p.name)
    )
    expect(merged.map((p) => p.id)).toEqual(
      expect.arrayContaining(firestoreProjects.map((p) => p.id))
    )
  })

  it('skips a new project Firestore already has, whatever the case', () => {
    const copied = { id: 'fs-copy', name: `  ${NEW_PROJECTS[0].name.toUpperCase()} ` }
    const merged = mergeProjects([...firestoreProjects, copied])

    const matches = merged.filter(
      (p) => p.name.trim().toLowerCase() === NEW_PROJECTS[0].name.toLowerCase()
    )
    expect(matches).toEqual([copied])
  })

  it('still shows the new projects when Firestore returns nothing', () => {
    expect(mergeProjects([]).map((p) => p.name)).toEqual(NEW_PROJECTS.map((p) => p.name))
  })

  it('updates the portfolio project by document id', () => {
    const portfolio = mergeProjects(firestoreProjects).find((p) => p.id === PORTFOLIO_PROJECT_ID)

    expect(portfolio.date).toBe('February 2025 - Present')
    expect(portfolio.github).toBe('https://github.com/NirvekPanda/homepage')
    expect(portfolio.category).toBe('miscellaneous')
    expect(portfolio.description.startsWith('Developed this website.\\nRecent updates include:')).toBe(true)
  })

  it('leaves projects without an update untouched', () => {
    const other = mergeProjects(firestoreProjects).find((p) => p.id === 'abc')
    expect(other).toBe(firestoreProjects[1])
  })
})

describe('applyUpdate', () => {
  it('appends languages without repeating ones already listed', () => {
    const next = applyUpdate(
      { languages: 'Next.js, GitHub Actions' },
      { append: { languages: 'github actions, Docker, Docker' } }
    )
    expect(next.languages).toBe('Next.js, GitHub Actions, Docker')
  })

  it('uses the appended description when there was none', () => {
    expect(applyUpdate({}, { append: { description: 'New.' } }).description).toBe('New.')
  })
})

describe('project content', () => {
  it('gives every new project the fields the carousel and modal read', () => {
    for (const project of NEW_PROJECTS) {
      expect(project).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          description: expect.any(String),
          languages: expect.any(String),
          image: expect.any(String),
          link: expect.stringMatching(/^https:\/\//),
          date: expect.any(String),
          category: expect.stringMatching(/^(game|research|industry|miscellaneous)$/),
        })
      )
      if (project.code) expect(project.github).toMatch(/^https:\/\/github\.com\//)
    }
  })

  it('links ESP32 Battleship to the playable game, as a button and in the text', () => {
    const battleship = NEW_PROJECTS.find((p) => p.name === 'ESP32 Battleship')
    expect(battleship.link).toBe('https://battleship.nirvek.xyz')
    expect(battleship.demo).toBe(true)
    expect(battleship.category).toBe('game') // the modal's button reads "Try it out!"

    const [paragraph] = parseContent(battleship.description)
    const links = paragraph.props.children.filter((part) => part?.type === 'a')
    expect(links.map((a) => a.props.href)).toEqual(['https://battleship.nirvek.xyz'])
  })

  it('keys the portfolio update by the id BackgroundContext uses', () => {
    expect(Object.keys(PROJECT_UPDATES)).toContain(PORTFOLIO_PROJECT_ID)
  })

  it('renders the appended update as its own paragraph in the modal', () => {
    const portfolio = mergeProjects(firestoreProjects).find((p) => p.id === PORTFOLIO_PROJECT_ID)
    const paragraphs = parseContent(portfolio.description)
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[1].type).toBe('p')
  })
})
