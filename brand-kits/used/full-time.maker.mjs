// What Full Time really makes, tried on its maker page: all 380 fixtures of the season, the six AI Pundits, and the four matches with shows on
// fulltime.fm. The clubs come from the website's list, brand-kits/files/full-time/clubs.json, less the six that are not in the league this season.
import { readFileSync } from 'node:fs'

const NOT_NOW = ['Burnley', 'Leicester', 'Sheffield Utd', 'Southampton', 'West Ham', 'Wolves'], clubs = JSON.parse(readFileSync(new URL('../files/full-time/clubs.json', import.meta.url), 'utf8')).filter((c) => !NOT_NOW.includes(c.name)).map((c) => ({ ...c, name: c.name.replace(/’/g, "'") }))
const IDS = ['zen', 'gaffer', 'stats', 'romantic', 'doomer', 'banter']
const uniq = (a) => [...new Set(a)]
const m = (home, away, hs, as, date, more = {}) => ({ home, away, date, state: hs === null ? 'no' : 'yes', ...(hs === null ? {} : { hs: `${hs}`, as: `${as}` }), ...more }), post = (id, shows = [id]) => ({ pundit: id, shows: uniq(shows), posted: '2026-12-22' }), line = (quote, from = 'sample') => ({ quote, from })
// The four matches with a published show, and the lines the approved designs use.
const REAL = [['Tottenham', 'Coventry', 3, 1, '2026-10-19', '519f3f12-1f7d-411a-9021-9f128ffd8496'], ['Crystal Palace', "Nott'm Forest", 3, 1, '2026-10-11', '4e640fad-e3ea-400e-9e1f-e8481ff9a182'], ['Man City', 'Sunderland', 5, 3, '2026-09-20', '18f075fd-3c2b-47d1-b2ed-c1ebda74acd5'], ['Tottenham', 'Aston Villa', 2, 3, '2026-09-19', '8b7b68ac-9618-49be-b810-da65eeddc21e']].map(([h, a, x, y, d, show]) => m(h, a, x, y, d, { show }))
const [tc, pf, cs, tv] = REAL, next = (d) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10)
const APPROVED = [['zen', tc, 'Calm, clear, and first with the facts.'], ['romantic', cs, 'This is the kind of night you tell your kids about.'], ['gaffer', tv, 'Football is choices. I would have made different ones.'], ['stats', pf, 'Do not tell me how it felt. Show me the count, then let me count it again.'], ['doomer', tv, 'Enjoy it while it lasts. I am already worried.'], ['banter', tc, 'Your lot will not like this one. Good.']]
// Ninety letters, as a script really runs, and as wide as words get.
const NINETY = ['Forget the noise. They made one change at half time, and the whole of the match followed it.'.slice(0, 90), 'It was never a penalty, it was never in doubt, and no one on that touchline said so later.']
const DAY = '2026-12-21', fixtures = clubs.flatMap((h) => clubs.filter((a) => a !== h).map((a) => [h.name, a.name])), scores = [[0, 0], [3, 1], [10, 9], [2, 12], [1, 0]]

/** Runs beside the picture. The clubs' colours are compared with the kit's own list, not with the code that drew them. */
const seen = (doc, c) => {
  const bad = [], v = c.set, text = doc.body.textContent.replace(/’/g, "'"), rgb = (x) => { const e = doc.createElement('i'); e.style.color = x; doc.body.append(e); const y = getComputedStyle(e).color; e.remove(); return y }
  if (!v) return bad
  if (/undefined|NaN|null/.test(text)) bad.push('the picture says undefined')
  if (c.piece.startsWith('board')) {
    const half = [...doc.querySelectorAll('.match-split-half')].map((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color, e.textContent.replace(/’/g, "'")]), [home, away] = c.clubs
    const is = (h, g) => h[0] === rgb(g.bg) && h[1] === rgb(g.ink)
    if (half[0][2] !== v.home || half[1][2] !== v.away) bad.push('the names are not the clubs')
    if (!is(half[0], home[0])) bad.push('the home club is not on its first colour')
    if (!away.some((g) => is(half[1], g))) bad.push('the away club is on a colour that is not its own')
    if (half[0][0] === half[1][0]) bad.push('both halves are one colour')
    const score = doc.querySelector('.match-seal .serif').textContent; if (score !== (v.state === 'yes' ? `${v.hs}${v.as}` : 'v')) bad.push(`the ring says ${score}`)
    return bad
  }
  if (doc.querySelectorAll('.tab.off').length !== 6 - v.shows.length) bad.push('the strip dims the wrong AI Pundits')
  if (!doc.querySelector('.seal .sc').textContent.includes(`${v.hs}-${v.as}`) || /\u2013|Manchester|Nottingham/.test(text)) bad.push('the score or a club is not written as the website writes it')
  if (c.piece === 'morning' && text.includes('Dimmed') !== (v.shows.length < 6)) bad.push('the line about the dimmed ones is wrong')
  if (![...doc.images].every((i) => i.src.startsWith('data:image/'))) bad.push('a picture is not inside the page')
  if (doc.images.length !== 3) bad.push(`${doc.images.length} pictures, not the ring, the cover and the mark`)
  if (c.day && !text.includes(c.day)) bad.push(`the day line is not “${c.day}”`)
  if (v.from && text.includes('Sample line') !== (v.from === 'sample')) bad.push('the word sample is wrong')
  return bad
}
const grounds = (v) => [v.home, v.away].map((n) => clubs.find((c) => c.name === n).grounds)
const board = (piece, v, says, save) => ({ says: `${says}, ${piece}`, piece, set: v, clubs: grounds(v), save })
const tcm = { ...tc, ...post('zen'), posted: '2026-10-20' }, change = (o) => ({ ...tcm, ...o }), clip = (o) => ({ ...tc, ...post('zen'), ...line('Calm, clear, and first with the facts.'), ...o })

export default { maker: {
  now: '2026-12-27T20:00:00Z', seen,
  draw: () => [
    ...APPROVED.map(([id, v, q]) => ({ says: `approved clip ${id}`, piece: 'clip', set: { ...v, ...post(id, v === cs ? ['romantic'] : v === tv ? ['gaffer', id] : ['zen', id]), ...line(q) } })),
    ...REAL.map((v) => ({ says: `morning card ${v.home}`, piece: 'morning', day: 'the morning after', set: { ...v, ...post('zen'), posted: next(v.date) } })),
    { says: 'a morning card two days late', piece: 'morning', day: 'Played on Mon 19 Oct', set: change({ posted: '2026-10-21' }) },
    ...REAL.flatMap((v) => ['board', 'board-tall'].map((p) => board(p, v, `${v.home} ${v.away}`, true))),
    ...[['Bournemouth', 'Crystal Palace'], ['Arsenal', 'Liverpool'], ["Nott'm Forest", 'Man Utd']].flatMap(([h, a]) => ['board', 'board-tall'].map((p) => board(p, m(h, a, null, null, '2027-01-02'), `${h} ${a} not played`, true))),
    ...IDS.flatMap((id) => NINETY.map((q, i) => ({ says: `ninety letters ${i + 1} from ${id}`, piece: 'clip', set: { ...m("Nott'm Forest", 'Crystal Palace', 9, 9, DAY), ...post(id, IDS), ...line(q, i ? 'show' : 'sample') }, save: id === 'stats' }))),
    ...IDS.map((id) => ({ says: `morning card from ${id}`, piece: 'morning', set: { ...m('Man Utd', "Nott'm Forest", 9, 9, DAY), ...post(id, IDS) }, save: ['stats', 'romantic'].includes(id) })),
    ...fixtures.flatMap(([h, a], i) => { const [x, y] = scores[i % scores.length], v = m(h, a, x, y, DAY), one = m(h, a, Math.min(x, 9), Math.min(y, 9), DAY), id = IDS[i % 6]; return [
      board('board', v, `${h} ${a}`, false), board('board-tall', m(h, a, null, null, '2027-01-02'), `${h} ${a} not played`, false),
      { says: `morning ${h} ${a}`, piece: 'morning', day: 'Tue 22 Dec, the morning after', set: { ...one, ...post(id) }, save: false },
      { says: `clip ${h} ${a}`, piece: 'clip', set: { ...one, ...post(id), ...line(APPROVED[i % 6][2]) }, save: false }] }),
  ],
  refuse: [
    { says: 'a club against itself', piece: 'board', set: { ...tc, away: 'Tottenham' }, why: /play itself/ },
    { says: 'a club that went down', piece: 'board', set: { ...tc, away: 'Leicester' }, why: /not in the Premier League/ },
    { says: 'a score before the match', piece: 'board', set: { ...tc, date: '2027-01-02' }, why: /has not come yet/ },
    { says: 'an old match not played', piece: 'board', set: { ...tc, state: 'no' }, why: /has passed/ },
    { says: 'a morning card before the match', piece: 'morning', set: change({ state: 'no', date: '2027-01-02' }), why: /finished match/ },
    { says: 'a clip before the match', piece: 'clip', set: clip({ state: 'no', date: '2027-01-02' }), why: /finished match/ },
    { says: 'ten goals on a post', piece: 'morning', set: change({ hs: '10' }), why: /Use the board/ },
    { says: 'no score', piece: 'board', set: { ...tc, hs: '' }, why: /home goals/ },
    { says: 'a score in words', piece: 'board', set: { ...tc, hs: 'three' }, why: /whole number/ },
    { says: 'a post before the match', piece: 'morning', set: change({ posted: '2026-10-18' }), why: /before the match/ },
    { says: 'an AI Pundit with no show', piece: 'morning', set: change({ pundit: 'doomer' }), why: /did not tick The Doomer/ },
    { says: 'ninety-one letters', piece: 'clip', set: clip({ quote: `${NINETY[1]}s`.padEnd(91, 's') }), why: /91 letters/ },
    { says: 'ninety wide letters', piece: 'clip', set: clip({ quote: 'WWWWWWWW MMMMMMMM WWWWWWWW MMMMMMMM WWWWWWWW MMMMMMMM WWWWWWWW MMMMMMMM WWWWWWWW MMMMMMMM' }), why: /too long|shorter/ },
    { says: 'ninety letters of long words', piece: 'clip', set: clip({ quote: 'Wembley was warm, Wolves were woeful, and whoever watched will want what Wilson had, too.' }), why: /too long/ },
    { says: 'a long dash', piece: 'clip', set: clip({ quote: 'One change \u2014 and it was over.' }), why: /long dash/ },
    { says: 'a word Full Time does not use', piece: 'clip', set: clip({ quote: 'An unmissable night of football.' }), why: /does not use/ },
    { says: 'a line from nowhere', piece: 'clip', set: clip({ from: '' }), why: /Where the line is from/ },
    { says: 'a show code that is not one', piece: 'board', set: { ...tc, show: 'episode 12' }, why: /no show code/ },
    { says: 'nothing filled in', piece: 'morning', set: {}, why: /home club/ },
  ],
} }
