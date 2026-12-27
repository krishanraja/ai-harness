// How somebody uses the krishraja.com kit: the web pieces with other words, on a page of their own, and the bars beside a figure at both ends.
import { execFileSync } from 'node:child_process'
const PICTURE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720"><rect width="600" height="720" fill="#8b8b8b"/></svg>')
// Every live session and talk on the speaker page, read from the site's own lists where the site is on this machine, and else as they stood on 27 December 2026.
const LISTS = ['src/content/lessons.ts', 'src/content/deck.ts'], repo = process.env.BRAND_KIT_KRISHRAJA_SITE ?? '/home/user/fleet/krishraja-site'
const listed = () => { try { return LISTS.flatMap((f) => [...execFileSync('git', ['-C', repo, 'show', `origin/main:${f}`], { stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8').matchAll(/^ {6}title: '((?:[^'\\]|\\.)+)'/gm)].map((m) => m[1])) } catch { return [] } }
const KNOWN = ['Build Your AI’s Permanent Identity', 'Build an Autonomous Business with AI', 'Vibe Coding: How Your Competitors Are Pulling Ahead', 'Create Your Business Agentic Org Chart', 'Build Your AI Chief of Staff', 'The Autonomous Business', 'The Agentic Org Chart', 'Vibe Coding', 'The Economics of AI']
const TITLES = [...new Set([...KNOWN, ...listed()])]
// Typed the way a person does: the title as one line that turns over by itself, at the size there, or at the smaller size the note gives for a long one.
const typed = ['speaker-deck', 'linkedin-post-1080x1350'].flatMap((template) => TITLES.map((title) => ({ template, says: `the live title “${title}”, typed as one line`, do: [{ box: 'Title', text: title, fits: true }] })))
export default {
  slides: typed,
  nav: {
    examples: { Byline: { scope: { photograph: '/none.jpg' } }, Tabs: { scope: { id: 'b', routes: [{ id: 'a', label: 'Media' }, { id: 'b', label: 'Immersion' }, { id: 'c', label: 'Sprint' }] } } },
    cases: [{ says: 'Tabs', ways: ['actions'], all: ['Media', 'Immersion', 'Sprint'], of: (h, K, to) => { const all = ['Media', 'Immersion', 'Sprint']; return h(K.Tabs, { label: 'Ways', value: all[1], options: all.map((id) => ({ id, label: id })), onChange: (id) => to(id)() }) } }],
  },
  web: `(h, K) => { const PICTURE = ${JSON.stringify(PICTURE)}; return (${((h, K) => {
    const side = { padding: innerWidth < 768 ? '24px 16px' : '24px 48px' }, long = 'Who briefs an AI agent, and who answers when it gets something wrong?', all = ['white', 'sky', 'ink', 'mist']
    return [
      ...all.map((ground) => ({ says: `Section ${ground}`, of: h(K.Section, { ground, title: long, lead: 'One sentence about the title, set on its right, and as long as anybody should write it.', still: true }, h('p', null, 'Two or three sentences at most.'), h(K.Button, { label: 'See the whole programme', tone: ground === 'ink' ? 'white' : 'dark' }), h('p', null, h(K.Link, { label: 'Read the one-page profile', href: '#' }))) })),
      ...['hero', 'ask', 'section', 'profile-title', 'profile-section'].map((size) => ({ says: `Headline ${size}`, style: side, of: [h(K.Headline, { key: 1, size, text: long, still: true }), h('p', { key: 2 }, 'Two or three sentences at most.')] })),
      { says: 'The top of a profile page', style: { ...side, background: 'var(--sky)' }, of: [h(K.Byline, { key: 1, page: 'Executive profile' }), h(K.Headline, { key: 2, size: 'profile-title', text: long, still: true })] },
      ...['white', 'sky', 'ink'].map((ground) => ({ says: `A Button beside a Link on ${ground}`, class: ground === 'ink' ? 'h-ink' : '', style: { ...side, background: `var(--${ground})`, color: ground === 'ink' ? 'var(--white)' : 'var(--ink)' }, of: [h(K.Button, { key: 1, label: 'Ask about a keynote', href: '#', tone: ground === 'ink' ? 'white' : 'dark' }), h(K.Link, { key: 2, label: 'Read the one-page profile', href: '#' })] })),
      { says: 'Aside', style: side, of: h(K.Aside, { title: 'A short speaker bio' }, h('p', null, long), h(K.Link, { label: 'Read the interview', href: '#', external: true })) },
      { says: 'Tabs', style: side, of: h(K.Tabs, { label: 'Ways', value: 'b', options: [['a', 'Media'], ['b', 'Immersion'], ['c', 'Sprint'], ['d', 'Ongoing work']].map(([id, label]) => ({ id, label })) }) },
      { says: 'Rows', style: side, of: h(K.Rows, null, h(K.Row, { title: long, detail: 'The event, the city and the date', href: '#' }), h(K.Row, { title: 'Go', href: '#' })) },
      { says: 'Talks', style: side, of: h(K.Rows, { kind: 'talk' }, h(K.TalkRow, { title: 'Managing Agentic Adoption Across Your Business', description: long, href: '#', date: 'Wednesday 30 September' }), h(K.TalkRow, { title: 'Go', href: '#' })) },
      { says: 'Panel and fields', style: side, of: h(K.Panel, { title: 'Tell me about your event and the people in the room', lead: long }, h(K.Field, { label: 'The name of the company or the conference', defaultValue: 'A Company With A Very Long Name Limited' }), h(K.Field, { label: 'What should change afterwards?', lines: 4 }), h(K.Button, { label: 'Send the question' })) },
      ...['done', 'problem', 'note'].map((kind) => ({ says: `Notice ${kind}`, style: side, of: h(K.Notice, { kind, title: 'That did not send.' }, 'Check your connection and try again in a minute.') })),
      { says: 'SlashPortrait', of: h(K.SlashPortrait, { src: PICTURE, alt: 'Where the photograph goes' }, h(K.Headline, { size: 'hero', text: 'Who answers for the agent?', still: true }), h('p', null, 'AI-Native Commercial Strategy Leader'), h(K.Button, { label: 'Get in touch' })) },
      ...[['$0', [1]], ['$55M P&L', [55]], ['$9M → $61M', [9, 61]], ['1,000 People → 100 Agents', [100, 10]]].map(([figure, units]) => ({ says: `Receipt ${figure}`, class: 'h-ink', style: { ...side, background: 'var(--ink)', color: 'var(--white)' }, of: h(K.Receipt, { figure, units, title: 'Digital revenue at a broadcaster', context: 'Over three years' }, long) })),
    ]
  }).toString()})(h, K) }`,
  known: [{ says: /The top of a profile page.*touches “Krish Raja” over it/, why: 'The live profile pages set the line this close to the title, and the kit keeps their spacing.' }],
  root: '(h, K, list) => h(K.Site, null, list)',
  pages: { 'a page from tokens.css alone': '<div style="padding:32px 24px;background:var(--sky);color:var(--ink);font:500 18px/1.44 var(--font-body)"><h1 style="margin:0;font:800 48px/1 var(--font-display)">Who answers for the agent?</h1><p style="margin:16px 0 0">Two or three sentences at most.</p></div>' },
}
