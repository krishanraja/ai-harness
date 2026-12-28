// How somebody uses mind/make's kit: the web pieces with other words, on a page of their own. The templates are filled by the lengths in their notes.
export default {
  first: ['9FF1C9'], over: ['Fade', 'Pen stroke, move it under the phrase you choose'],
  // The words on the guide slide stand where a network covers the banner, to say so.
  marks: [/covers\s+this/],
  // The masthead and the footer go to the site's own pages, so their addresses are theirs. Rail is markup with a few lines of script.
  nav: {
    examples: { Header: {}, Footer: {} },
    cases: [{ says: 'Header on the toolkit', ways: ['nothing given'], current: 'Toolkit', of: (h, M) => h(M.Header, { current: 'toolkit' }) }, { says: 'Footer', ways: ['nothing given'], of: (h, M) => h(M.Footer) }],
    previews: ['Rail'],
  },
  web: (h, M) => {
    const side = { padding: innerWidth < 760 ? '24px 18px' : '24px 32px' }, dark = { ...side, background: 'var(--mm-bg)', color: 'var(--mm-fg)' }, long = 'Keep the final say on the work that carries your name, and hand on the rest.'
    return [
      { says: 'Header', of: h(M.Header) }, { says: 'Header on the toolkit', of: h(M.Header, { current: 'toolkit', action: 'start' }) },
      { says: 'Footer', of: h(M.Footer, { startLabel: 'Start building your AI brain today', year: 2027 }) },
      { says: 'ActionBar', of: h(M.ActionBar, { label: 'Start building your AI brain today' }) },
      ...['ink', 'raise', 'paper'].flatMap((tone) => [{ says: `Ground ${tone}, with everything on it`, of: h(M.Ground, { tone, style: side }, [22, 44, 64].map((size) => h(M.Claim, { key: size, size, style: { marginBottom: 24 } }, long)), h('p', { key: 'p' }, 'One plain sentence that says why it matters to the reader.'),
        h('div', { key: 'b', style: { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' } }, h(M.Button, { key: 1, arrow: true }, 'Start building your AI brain today'), h(M.Button, { key: 2, variant: 'quiet', size: 'small' }, 'Go'), h(M.Link, { key: 3, href: '#', arrow: '↗' }, 'Read the whole of the story on our media channel'), h(M.Brand, { key: 4, ground: tone === 'paper' ? 'light' : 'dark' }), h(M.Brand, { key: 5, markOnly: true, ground: tone === 'paper' ? 'light' : 'dark' }))) }]),
      { says: 'SubscribeCta', style: dark, of: h(M.SubscribeCta) },
      { says: 'Instruments', style: { ...dark, display: 'flex', flexWrap: 'wrap', gap: 24 }, of: ['gauge', 'recorder', 'flap', 'drawer', 'rail', 'levels'].map((kind) => h(M.Instrument, { key: kind, kind, size: 54 })) },
    ]
  },
  pages: { 'a page from tokens.css alone': '<div style="padding:32px;background:var(--mm-bg);color:var(--mm-fg);font:400 18px/1.5 var(--font-serif)"><h1 style="margin:0;font:400 40px/1.05 var(--font-serif)">Keep the final say on the work that carries your name.</h1><p style="margin:16px 0 0">One plain sentence that says why it matters.</p></div>' },
}
