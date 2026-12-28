// How somebody uses Full Time's kit: another match, another score, another AI Pundit, and the web pieces on a page of their own.
import { readFileSync } from 'node:fs'
const CLUBS = JSON.parse(readFileSync(new URL('../files/full-time/clubs.json', import.meta.url), 'utf8')), club = (n) => { const c = CLUBS.find((x) => x.name === n); if (!c) throw new Error(`no club ${n}`); return c }
const hex = (c) => c.slice(1).toUpperCase()
// The six names, from src/lib/pundits.ts in the product, and the lines the approved clip openings carry, from the social kit's own list
// (brand/social-kit/slots.json). Every one of the 380 matches of a season is drawn by the maker page's own test, full-time.maker.mjs.
const NAMES = ['Reporter', 'Gaffer', 'Numbers Guy', 'Romantic', 'Doomer', 'Wind-Up']
const LINES = ['This is the kind\nof night you tell\nyour kids about.', 'Calm, clear, and\nfirst with the facts.', 'Football is choices.\nI would have made\ndifferent ones.', 'Do not tell me how\nit felt. Show me the\ncount, then let me\ncount it again.', 'Your lot will not\nlike this one.\nGood.', 'Enjoy it while\nit lasts. I am\nalready worried.']
export default {
  first: ['4E6B3C', '4F4868'], not: { any: 'FF8877', folHlink: '7DFA46' },
  slides: NAMES.map((n, i) => ({ template: 'deck', slide: 4 + i, says: `The ${n} says another line`, do: [{ box: 'The line', told: /One line/, what: 'the line', text: LINES[i] }, { box: 'Where the line is from', told: /published show/, what: 'the words that call it a sample', text: 'From a published show. Synthetic voice, written by AI.' }] })),
  // The pieces that stand on the page's umber are given it. The boards and the players bring their own, so they stand on a white page.
  nav: {
    examples: { TabBar: {} },
    cases: [
      { says: 'TabBar', all: ['Today', 'Teams', 'Settings'], current: 'Teams', of: (h, F, to) => h(F.TabBar, { current: 'Teams', tabs: ['Today', 'Teams', 'Settings'].map((t) => [t, to(t)]) }) },
      { says: 'TabBar, with nothing given', ways: ['nothing given'], current: 'Today', of: (h, F) => h(F.TabBar) },
    ],
  },
  web: (h, F) => {
    const NAMES = ['Reporter', 'Gaffer', 'Numbers Guy', 'Romantic', 'Doomer', 'Wind-Up']
    const side = { padding: innerWidth < 768 ? '24px 18px' : '24px 40px', background: 'var(--ground)', color: 'var(--ink)' }
    const match = (home, away, score) => ({ home, away, score, seed: `${home}${away}` }), M = [match('Tottenham', 'Coventry', [3, 1]), match("Nott'm Forest", 'Crystal Palace', [10, 9]), match('Sheffield Utd', 'Southampton', null), match('Man City', 'Newcastle', [0, 0])]
    const all = NAMES.map((n) => `The ${n}`), said = (m) => `${m.home} ${m.score ? m.score.join('-') : 'v'} ${m.away}`
    return [
      ...M.flatMap((m) => [340, 180].map((height) => ({ says: `SplitBoard ${said(m)} at ${height}`, of: h(F.SplitBoard, { match: m, height }) }))),
      ...M.flatMap((m) => [240, 120].map((size) => ({ says: `MatchSeal ${said(m)} at ${size}`, style: { ...side, display: 'inline-block' }, of: h(F.MatchSeal, { match: m, size }) }))),
      { says: 'PunditPicker with six shows', style: side, of: h(F.PunditPicker, { match: M[1], value: 'The Numbers Guy' }) },
      { says: 'PunditPicker with one show', style: side, of: h(F.PunditPicker, { match: M[3], available: ['The Numbers Guy'] }) },
      { says: 'PunditCovers in a row', style: { ...side, display: 'grid', gridTemplateColumns: `repeat(${innerWidth < 768 ? 2 : 6}, minmax(0, 1fr))`, gap: 20 }, of: all.map((name) => h(F.PunditCover, { key: name, name, match: M[1], width: '100%', height: 'auto', style: { aspectRatio: '100 / 118' } })) },
      ...['Playing', 'Loading', 'Retry'].map((state) => ({ says: `MiniPlayer ${state}`, of: h(F.MiniPlayer, { match: M[1], name: 'The Numbers Guy', state, at: 6000, of: 7210 }) })),
      { says: 'FullPlayer', style: { maxWidth: 520, margin: '0 auto' }, of: h(F.FullPlayer, { match: M[1], name: 'The Numbers Guy', date: 'Wednesday 30 September 2026', competition: 'Premier League', at: 6000, of: 7210, speed: 1.25 }) },
      ...[[0, 0], [100, 199], [7210, 7210]].map(([at, of]) => ({ says: `Progress ${at} of ${of}`, style: side, of: h(F.Progress, { at, of, state: 'Replay' }) })),
      ...['club', 'pundit', 'page', 'part', 'article', 'section'].map((size) => ({ says: `Headline ${size}`, style: side, of: [h(F.Headline, { key: 1, size }, size === 'club' ? 'Bournemouth' : size === 'pundit' ? 'The Numbers Guy' : 'Pick the brain you fancy, then change your mind.'), h('p', { key: 2 }, 'The data shows what happened, but not always why.')] })),
      { says: 'LongerPage', of: h('article', { className: 'ft-article' }, h(F.Headline, { size: 'article', as: 'h1' }, 'Every show starts with facts somebody checked.'), h('p', null, 'The data shows what happened, but not always why.'), h(F.Button, { label: 'Listen to the latest show' }), h(F.Headline, { size: 'section' }, 'Who writes the shows'), h('p', null, 'Six AI Pundits write from the same checked match facts.'), h(F.Headline, { size: 'section' }, 'Where the facts come from'), h('p', null, 'A football data provider sends them after the final whistle.')) },
      { says: 'Buttons', style: { ...side, display: 'flex', flexWrap: 'wrap', gap: 12 }, of: [h(F.Button, { key: 1, label: 'Email me a sign-in link for the free pilot' }), h(F.Button, { key: 2, variant: 'choice', label: 'No, thanks' }), h(F.Button, { key: 3, variant: 'choice', label: 'Go', pressed: true })] },
      { says: 'Rows', style: side, of: h(F.Rows, null, h(F.Row, { over: 'Premier League, Wednesday 30 September', match: M[1] }, h(F.Link, null, 'Open')), h(F.Row, { over: 'Your AI Pundit', title: 'The Numbers Guy', picture: h(F.PunditCover, { name: 'The Numbers Guy', width: 40, height: 48 }) }, h(F.Link, null, 'Change')), h(F.Row, { over: 'Your clubs', title: 'Nott’m Forest and Crystal Palace' }, h(F.Link, null, 'Change'))) },
      { says: 'Field', style: side, of: h(F.Field, { label: 'The address we should send your sign-in link to', error: 'That address does not look right. Check it and try again.', defaultValue: 'a.very.long.address.for.a.person@example.com' }) },
      { says: 'Notice', style: side, of: h(F.Notice, { title: 'Check your inbox.', error: true, action: h(F.Link, null, 'Try again') }, 'We could not load this show. It may still be on its way from the data provider.') },
      { says: 'TabBar', style: { maxWidth: 480 }, of: h(F.TabBar, { tabs: [['Today', '#'], ['Teams', '#'], ['Past matches', '#'], ['Settings', '#']], current: 'Past matches' }) },
    ]
  },
  pages: { 'a page from tokens.css alone': '<div style="padding:24px var(--gutter);background:var(--ground);color:var(--ink);font:480 20px/1.4 var(--font-text)"><h1 class="ft-page-title" style="margin:0">Pick the brain you fancy, then change your mind.</h1><p class="ft-reading" style="margin:16px 0 0">The data shows what happened, but not always why.</p><p class="ft-small-print" style="margin:16px 0 0">Synthetic voice. No broadcast audio.</p></div>' },
}
