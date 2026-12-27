// How somebody uses Full Time's kit: another match, another score, another AI Pundit, and the web pieces on a page of their own.
import { readFileSync } from 'node:fs'
const CLUBS = JSON.parse(readFileSync(new URL('../files/full-time/clubs.json', import.meta.url), 'utf8')), club = (n) => { const c = CLUBS.find((x) => x.name === n); if (!c) throw new Error(`no club ${n}`); return c }
const hex = (c) => c.slice(1).toUpperCase()
const SCORE = { deck: 62, 'one-pager': 37 }
const NEUTRAL = { box: 'Seal', told: /neutral/, what: 'the ring' }
/** The two halves and the names on them, changed as the note says. The old clubs' colours must be gone afterwards. */
const board = (template, slide, home, away, score) => ({ template, slide, says: `${home} ${score} ${away}`, gone: [/Tottenham/, /Coventry/, /^3-1$/m], left: ['132257', '59B7E6'], do: [
  ...[['Home', home], ['Away', away]].flatMap(([side, name]) => { const c = club(name), on = c.grounds[0]; return [
    { box: `${side} half`, told: /board colour/, what: 'the colour of each half', fill: hex(on.bg) },
    { box: `${side} club`, told: /name/i, what: 'the name of a club', text: c.name }, { box: `${side} club`, told: /name colour/, what: 'the colour of a name', colour: hex(on.ink) }] }),
  { box: 'Score', told: /score/i, what: 'the score', text: score }, ...(score.length > 3 ? [{ box: 'Score', told: /two, set it to/, what: 'the size a longer score needs', size: SCORE[template] }] : []), NEUTRAL,
] })
const NAMES = ['Reporter', 'Gaffer', 'Numbers Guy', 'Romantic', 'Doomer', 'Wind-Up']
/** Another AI Pundit and another match on the card and the clip. */
const pundit = (template, name, points) => ({ template, says: `The ${name}`, gone: [/Reporter/, /Tottenham/, /Coventry/], do: [
  { box: 'Reporter', told: /AI Pundit/, what: 'the AI Pundit', text: name }, ...(name === 'Numbers Guy' ? [{ box: 'Reporter', told: new RegExp(`${points} points`), what: 'the size the longest name needs', size: points }] : []),
  { box: /Tottenham/, told: /match/, what: 'the match', to: (b) => ({ text: b.text.replace('Tottenham', 'Man City').replace('Coventry', 'Newcastle') }) },
  { box: 'Score', told: /score/i, what: 'the score', text: '0-0' }, NEUTRAL,
] })
export default {
  first: ['4E6B3C', '4F4868'], not: { any: 'FF8877', folHlink: '7DFA46' },
  // Words stand inside the line that marks the safe area.
  over: ['Safe area, delete before saving'],
  slides: [
    ...[['deck', 2], ['one-pager', 1]].flatMap(([t, n]) => [board(t, n, 'Crystal Palace', 'Nott’m Forest', '0-0'), board(t, n, 'Sheffield Utd', 'Southampton', '10-9'), board(t, n, 'Bournemouth', 'Newcastle', '2-2')]),
    ...NAMES.slice(1).flatMap((n) => [pundit('morning-card-1080x1350', n, 69), pundit('clip-opening-1080x1920', n, 118)]),
  ],
  // The pieces that stand on the page's umber are given it. The boards and the players bring their own, so they stand on a white page.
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
      ...['club', 'pundit', 'page', 'part'].map((size) => ({ says: `Headline ${size}`, style: side, of: [h(F.Headline, { key: 1, size }, size === 'club' ? 'Bournemouth' : size === 'pundit' ? 'The Numbers Guy' : 'Pick the brain you fancy, then change your mind.'), h('p', { key: 2 }, 'The data shows what happened, but not always why.')] })),
      { says: 'Buttons', style: { ...side, display: 'flex', flexWrap: 'wrap', gap: 12 }, of: [h(F.Button, { key: 1, label: 'Email me a sign-in link for the free pilot' }), h(F.Button, { key: 2, variant: 'choice', label: 'No, thanks' }), h(F.Button, { key: 3, variant: 'choice', label: 'Go', pressed: true })] },
      { says: 'Rows', style: side, of: h(F.Rows, null, h(F.Row, { over: 'Premier League, Wednesday 30 September', match: M[1] }, h(F.Link, null, 'Open')), h(F.Row, { over: 'Your AI Pundit', title: 'The Numbers Guy', picture: h(F.PunditCover, { name: 'The Numbers Guy', width: 40, height: 48 }) }, h(F.Link, null, 'Change')), h(F.Row, { over: 'Your clubs', title: 'Nott’m Forest and Crystal Palace' }, h(F.Link, null, 'Change'))) },
      { says: 'Field', style: side, of: h(F.Field, { label: 'The address we should send your sign-in link to', error: 'That address does not look right. Check it and try again.', defaultValue: 'a.very.long.address.for.a.person@example.com' }) },
      { says: 'Notice', style: side, of: h(F.Notice, { title: 'Check your inbox.', error: true, action: h(F.Link, null, 'Try again') }, 'We could not load this show. It may still be on its way from the data provider.') },
      { says: 'TabBar', style: { maxWidth: 480 }, of: h(F.TabBar, { tabs: [['Today', '#'], ['Teams', '#'], ['Past matches', '#'], ['Settings', '#']], current: 'Past matches' }) },
    ]
  },
  pages: { 'a page from tokens.css alone': '<div style="padding:24px var(--gutter);background:var(--ground);color:var(--ink);font:480 20px/1.4 var(--font-text)"><h1 class="ft-page-title" style="margin:0">Pick the brain you fancy, then change your mind.</h1><p class="ft-reading" style="margin:16px 0 0">The data shows what happened, but not always why.</p><p class="ft-small-print" style="margin:16px 0 0">Synthetic voice. No broadcast audio.</p></div>' },
}
