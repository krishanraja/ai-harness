// How somebody uses the krishraja.com kit: the web pieces with other words, on a page of their own, and the bars beside a figure at both ends.
const PICTURE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720"><rect width="600" height="720" fill="#8b8b8b"/></svg>')
export default {
  web: `(h, K) => { const PICTURE = ${JSON.stringify(PICTURE)}; return (${((h, K) => {
    const side = { padding: innerWidth < 768 ? '24px 16px' : '24px 48px' }, long = 'Who briefs an AI agent, and who answers when it gets something wrong?', all = ['white', 'sky', 'ink', 'mist']
    return [
      ...all.map((ground) => ({ says: `Section ${ground}`, of: h(K.Section, { ground, title: long, lead: 'One sentence about the title, set on its right, and as long as anybody should write it.', still: true }, h('p', null, 'Two or three sentences at most.'), h(K.Button, { label: 'See the whole programme', tone: ground === 'ink' ? 'white' : 'dark' }), h('p', null, h(K.Link, { label: 'Read the one-page profile', href: '#' }))) })),
      ...['hero', 'ask', 'section'].map((size) => ({ says: `Headline ${size}`, style: side, of: [h(K.Headline, { key: 1, size, text: long, still: true }), h('p', { key: 2 }, 'Two or three sentences at most.')] })),
      { says: 'Tabs', style: side, of: h(K.Tabs, { label: 'Ways', value: 'b', options: [['a', 'Media'], ['b', 'Immersion'], ['c', 'Sprint'], ['d', 'Ongoing work']].map(([id, label]) => ({ id, label })) }) },
      { says: 'Rows', style: side, of: h(K.Rows, null, h(K.Row, { title: long, detail: 'The event, the city and the date', href: '#' }), h(K.Row, { title: 'Go', href: '#' })) },
      { says: 'Talks', style: side, of: h(K.Rows, { kind: 'talk' }, h(K.TalkRow, { title: 'Managing Agentic Adoption Across Your Business', description: long, href: '#', date: 'Wednesday 30 September' }), h(K.TalkRow, { title: 'Go', href: '#' })) },
      { says: 'Panel and fields', style: side, of: h(K.Panel, { title: 'Tell me about your event and the people in the room', lead: long }, h(K.Field, { label: 'The name of the company or the conference', defaultValue: 'A Company With A Very Long Name Limited' }), h(K.Field, { label: 'What should change afterwards?', lines: 4 }), h(K.Button, { label: 'Send the question' })) },
      ...['done', 'problem', 'note'].map((kind) => ({ says: `Notice ${kind}`, style: side, of: h(K.Notice, { kind, title: 'That did not send.' }, 'Check your connection and try again in a minute.') })),
      { says: 'SlashPortrait', of: h(K.SlashPortrait, { src: PICTURE, alt: 'Where the photograph goes' }, h(K.Headline, { size: 'hero', text: 'Who answers for the agent?', still: true }), h('p', null, 'AI-Native Commercial Strategy Leader'), h(K.Button, { label: 'Get in touch' })) },
      ...[['$0', [1]], ['$55M P&L', [55]], ['$9M → $61M', [9, 61]], ['1,000 People → 100 Agents', [100, 10]]].map(([figure, units]) => ({ says: `Receipt ${figure}`, class: 'h-ink', style: { ...side, background: 'var(--ink)', color: 'var(--white)' }, of: h(K.Receipt, { figure, units, title: 'Digital revenue at a broadcaster', context: 'Over three years' }, long) })),
    ]
  }).toString()})(h, K) }`,
  root: '(h, K, list) => h(K.Site, null, list)',
  pages: { 'a page from tokens.css alone': '<div style="padding:32px 24px;background:var(--sky);color:var(--ink);font:500 18px/1.44 var(--font-body)"><h1 style="margin:0;font:800 48px/1 var(--font-display)">Who answers for the agent?</h1><p style="margin:16px 0 0">Two or three sentences at most.</p></div>' },
}
