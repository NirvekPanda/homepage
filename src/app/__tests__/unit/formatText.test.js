import { renderToStaticMarkup } from 'react-dom/server'
import { legacyToMarkdown, parseContent } from '../../utils/formatText'

const html = (text) => renderToStaticMarkup(<div>{parseContent(text)}</div>)
const dom = (text) => {
  const el = document.createElement('div')
  el.innerHTML = html(text)
  return el.firstChild
}

describe('parseContent: Markdown', () => {
  it('renders a plain description as one paragraph', () => {
    const root = dom('Built a thing. It works.')
    expect(root.querySelectorAll('p')).toHaveLength(1)
    expect(root.textContent).toBe('Built a thing. It works.')
  })

  it('starts a paragraph on a blank line and a line break on Enter', () => {
    const root = dom('First paragraph.\n\nSecond line one.\nSecond line two.')
    const paragraphs = root.querySelectorAll('p')
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[1].querySelectorAll('br')).toHaveLength(1)
  })

  it('groups bullets into one list and nests indented ones', () => {
    const root = dom('Intro.\n\n- **Self-hosted** on k3s\n  - Argo CD\n  - Cloudflare Tunnel\n- Grafana')
    const outer = root.querySelector(':scope > ul')
    expect(outer.children).toHaveLength(2)
    expect(outer.querySelector('li > ul').children).toHaveLength(2)
    expect(outer.querySelector('strong').textContent).toBe('Self-hosted')
    expect(root.querySelector('p').textContent).toBe('Intro.')
  })

  it('renders numbered lists, bold and italic', () => {
    const root = dom('1. one\n2. **two** and *three*')
    expect(root.querySelectorAll('ol > li')).toHaveLength(2)
    expect(root.querySelector('strong').textContent).toBe('two')
    expect(root.querySelector('em').textContent).toBe('three')
  })

  it('leaves a lone asterisk alone', () => {
    expect(dom('Scored 2*3 points.').querySelector('em')).toBeNull()
  })

  it('opens links in a new tab', () => {
    const a = dom('Play at [battleship.nirvek.xyz](https://battleship.nirvek.xyz).').querySelector('a')
    expect(a.getAttribute('href')).toBe('https://battleship.nirvek.xyz')
    expect(a.getAttribute('target')).toBe('_blank')
    expect(a.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('never renders raw HTML or unsafe links', () => {
    const root = dom('<img src=x onerror=alert(1)> <b>bold</b> [x](javascript:alert(1))')
    // the HTML shows up as text instead of elements
    expect(root.querySelector('img, b, [onerror]')).toBeNull()
    expect(root.textContent).toContain('<b>bold</b>')
    // and the unsafe URL is dropped from the link
    expect(root.querySelector('a').getAttribute('href')).not.toMatch(/javascript:/i)
  })

  it('renders nothing for empty content', () => {
    expect(parseContent('')).toBeNull()
    expect(parseContent(undefined)).toBeNull()
  })
})

describe('legacy content (literal \\n)', () => {
  it('turns each segment into a paragraph, as before', () => {
    const root = dom('First line.\\nSecond line.')
    expect([...root.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'First line.',
      'Second line.',
    ])
  })

  it('keeps "- " and "-- " bullets as one list with a nested level', () => {
    expect(legacyToMarkdown('Intro.\\n- one\\n- two\\n-- nested')).toBe(
      'Intro.\n\n- one\n- two\n  - nested'
    )
    const root = dom('Intro.\\n- one\\n- two\\n-- nested')
    expect(root.querySelectorAll(':scope > ul > li')).toHaveLength(2)
    expect(root.querySelector('ul ul li').textContent).toBe('nested')
  })

  it('collapses indentation, so the hero text does not turn into code blocks', () => {
    const hero = `I am a graduate.

          \\n
            ★━━━★━━━★
          \\n


          I like systems.
          \\n
            ★━━━★━━━★
          \\n
          In my free time, I cook.
          `
    const root = dom(hero)
    expect(root.querySelector('pre, code')).toBeNull()
    expect([...root.children].map((el) => `${el.tagName}:${el.textContent}`)).toEqual([
      'P:I am a graduate.',
      'P:★━━━★━━━★',
      'P:I like systems.',
      'P:★━━━★━━━★',
      'P:In my free time, I cook.',
    ])
  })

  it('does not turn a legacy paragraph that looks like Markdown into a list or heading', () => {
    const root = dom('Intro.\\n 1. not a list\\n # not a heading')
    expect(root.querySelector('ol, h3, h4')).toBeNull()
    expect([...root.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'Intro.',
      '1. not a list',
      '# not a heading',
    ])
  })

  it('leaves text without a literal \\n untouched', () => {
    const text = '- a\n  - b'
    expect(legacyToMarkdown(text)).toBe(text)
  })
})
