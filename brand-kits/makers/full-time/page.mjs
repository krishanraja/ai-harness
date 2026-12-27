// Full Time's boxes, what has to be true of them, and the four pictures. A person chooses clubs and types a score; the colours, the ring, the covers,
// the swap for two clubs that look alike and the day are worked out.
import data from './data.json'
import { createElement as h, esc } from '../shell/jsx'
import { MatchSplit } from 'site/src/components/MatchSplit'
import { clubColours, clubInks } from 'site/src/lib/club-colours'
import { COVER_HEIGHT, COVER_WIDTH, coverArt } from 'site/src/lib/pundit-cover'
import { sealPlate, sealTrack, sealWeave } from 'site/src/lib/match-seal'
import { splitGrounds, weaveInk } from 'site/src/lib/match-split'
import templates from 'site/social/templates'
import checkArt, { BANNED } from 'site/social/check'

const PUNDITS = [['zen', 'The Reporter'], ['gaffer', 'The Gaffer'], ['stats', 'The Numbers Guy'], ['romantic', 'The Romantic'], ['doomer', 'The Doomer'], ['banter', 'The Wind-Up']], named = Object.fromEntries(PUNDITS)
/** Clubs and scores are written the way the website writes them: Man City, Nott’m Forest, 3-1. */
const plain = (c) => (c ?? '').replace(/\u2019/g, "'"), full = (c) => plain(c).replace(/'/g, '\u2019')
const today = () => new Date(globalThis.makerNow ?? Date.now()).toLocaleDateString('en-CA', { timeZone: 'Europe/London' })
const real = (d) => /^\d{4}-\d\d-\d\d$/.test(d ?? '') && new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d
const day = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' }).replace(',', '')
const long = (d) => day(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), after = (v) => Math.round((Date.parse(v.posted) - Date.parse(v.date)) / 864e5)
const goals = (t) => (/^\d{1,2}$/.test(String(t ?? '').trim()) && Number(t) <= 30 ? Number(t) : null), UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
const code = (v) => UUID.exec(v.show ?? '')?.[0].toLowerCase(), seed = (v) => code(v) ?? `${v.date}-${plain(v.home)}-${plain(v.away)}`
const said = (v) => String(v.quote ?? '').trim().replace(/^["“”']+|["“”]+$/g, '').replace(/(\w)'(\w)/g, '$1’$2').replace(/\s+/g, ' ')

const CLUB = (id, label) => ({ id, kind: 'choice', label, half: true, options: data.clubs.map((c) => ({ id: plain(c), label: c })) })
const fields = (v, p) => [
  CLUB('home', 'Home club'), CLUB('away', 'Away club'), { id: 'date', kind: 'date', label: 'Day of the match' },
  { id: 'state', kind: 'choice', label: 'Has it been played?', options: [{ id: 'yes', label: 'Yes, it is over' }, { id: 'no', label: 'Not played yet' }] },
  ...(v.state === 'yes' ? [{ id: 'hs', kind: 'number', label: 'Home goals', half: true }, { id: 'as', kind: 'number', label: 'Away goals', half: true }] : []),
  ...(p.id.startsWith('board') ? [] : [
    ...(p.id === 'morning' ? [{ id: 'posted', kind: 'date', label: 'Day you will post it', hint: 'The line at the top is worked out from this day and the day of the match.' }] : []),
    { id: 'shows', kind: 'many', label: 'Which AI Pundits have a published show for this match?', hint: 'The others are dimmed in the strip.', options: PUNDITS.map(([id, label]) => ({ id, label })) },
    { id: 'pundit', kind: 'choice', label: 'Whose post is it?', options: PUNDITS.map(([id, label]) => ({ id, label })) },
    ...(p.id === 'clip' ? [{ id: 'quote', kind: 'lines', rows: 2, label: 'The line', hint: 'Aim for 80 letters or fewer, spaces included. Up to 90 can fit when the words are short, and the page says so if a line is too long. The quote marks are added for you.' }, { id: 'from', kind: 'choice', label: 'Where is the line from?', options: [{ id: 'show', label: 'It is said in the published show' }, { id: 'sample', label: 'It is only an example' }] }] : []),
  ]),
  { id: 'show', label: 'The show’s own code, if you have it', hint: 'Paste any address of the show that has its long code in it. Then the ring and the cover match the website line for line. Without it they are drawn for this match by the same rules.' },
]
const pieces = [
  { id: 'morning', title: 'The morning card', width: 1080, height: 1350, says: 'A post for the day after a match, with the AI Pundit whose show is out.', fields },
  { id: 'clip', title: 'A clip opening', width: 1080, height: 1920, says: 'The first frame of a vertical clip. Every word stays clear of the parts that TikTok, Instagram and YouTube cover.', fields },
  { id: 'board', title: 'The board, wide', width: 1600, height: 900, zoom: 4 / 3, says: 'The two clubs and the score, or “v” before the match. For a slide, a page or a wide post.', fields },
  { id: 'board-tall', title: 'The board, tall', width: 1080, height: 1350, zoom: 2, says: 'The same board, cut for a tall post.', fields },
]

function check(v, p) {
  const bad = [], no = (field, say, missing = false) => bad.push({ field, say, missing }), board = p.id.startsWith('board')
  if (!v.home) no('home', 'The home club.', true)
  if (!v.away) no('away', 'The away club.', true); else if (v.home === v.away) no('away', 'A club does not play itself. Choose another away club.')
  for (const [id, name] of [['home', 'home'], ['away', 'away']]) if (v[id] && !data.clubs.some((c) => plain(c) === plain(v[id]))) no(id, `${v[id]} is not in the Premier League this season, so Full Time makes no show about it.`)
  if (!v.date) no('date', 'The day of the match.', true); else if (!real(v.date)) no('date', 'This is not a date.')
  if (!v.state) no('state', 'Whether it has been played.', true)
  else if (v.state === 'no' && !board) no('state', `${p.id === 'morning' ? 'The morning card' : 'A clip opening'} is about a finished match. Before the match, make the board.`)
  else if (v.state === 'no' && real(v.date) && v.date < today()) no('state', `${long(v.date)} has passed. If the match was played, put the score in. If it was moved, change the day.`)
  if (v.state === 'yes') { if (real(v.date) && v.date > today()) no('date', `${long(v.date)} has not come yet, so the match has no score.`)
    for (const [id, name] of [['hs', 'The home goals'], ['as', 'The away goals']]) if (!String(v[id] ?? '').trim()) no(id, `${name}.`, true); else if (goals(v[id]) === null) no(id, `${name} are a whole number.`)
    else if (!board && goals(v[id]) > 9) no(id, 'The approved design has room for one figure on each side. Use the board for this score.') }
  if (String(v.show ?? '').trim() && !code(v)) no('show', 'There is no show code in this. It is 36 letters, digits and dashes. Leave the box empty if you do not have it.')
  if (board) return bad
  if (p.id === 'morning') { if (!v.posted) no('posted', 'The day you will post it.', true); else if (!real(v.posted)) no('posted', 'This is not a date.'); else if (real(v.date) && v.posted < v.date) no('posted', 'This day is before the match.') }
  if (!v.shows?.length) no('shows', 'Which AI Pundits have a show.', true)
  if (!v.pundit) no('pundit', 'Whose post it is.', true); else if (v.shows?.length && !v.shows.includes(v.pundit)) no('pundit', `You did not tick ${named[v.pundit]} above, and a post is only for an AI Pundit with a published show.`)
  if (p.id === 'clip') {
    const q = said(v), banned = BANNED.find((b) => new RegExp(`(^|\\W)${b.replace(/\W/g, '\\$&')}(\\W|$)`, 'i').test(q))
    if (!q) no('quote', 'The line.', true)
    else if (q.length > 90) no('quote', `The line has ${q.length} letters, and 90 is the most that fits.`)
    else if (/[<>{}]/.test(q)) no('quote', 'Take the angle brackets out of the line.')
    else if (banned) no('quote', banned === '\u2014' ? 'Take the long dash out of the line. Use a comma or a full stop.' : `Full Time does not use “${banned}”.`)
    if (!v.from) no('from', 'Where the line is from.', true)
  }
  return bad
}

const svg = (box, inner) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`)}`
/** The locked template, given this match. Its three pictures are drawn here by the website's own code instead of read from files. */
function social(v, p) {
  const score = [goals(v.hs), goals(v.as)], art = { seed: seed(v), homeGoals: score[0], awayGoals: score[1] }, { away } = splitGrounds(v.home, v.away)
  window.SLOTS = { cta: data.cta, grid: [], matches: { m: { slug: 'm', home: full(v.home), away: full(v.away), score, date: v.date, shows: v.shows } },
    posts: { it: p.id === 'morning' ? { format: 'morning', pundit: v.pundit, match: 'm' } : { format: 'take_first', pundit: v.pundit, match: 'm', quote: esc(said(v)), sample: v.from === 'sample' } } }
  const was = document.body.className; document.body.className = 'social'
  let html
  try { templates(); html = window.FT.ART.it.html() } finally { document.body.className = was }
  const pictures = {
    'assets/podcast-cover.png': data.mark,
    'assets/seal_m.svg': svg('-10 -10 220 220', sealPlate(art.seed) + sealWeave({ ...art, home: clubInks(v.home), away: away.swapped ? { weave: weaveInk(away.bg), weaveWidth: 0.42, thread: null, rim: null } : clubInks(v.away) }) + sealTrack()),
    [`assets/cover_${v.pundit}_m.svg`]: svg(`0 0 ${COVER_WIDTH} ${COVER_HEIGHT}`, coverArt(v.pundit, { ...art, homeColours: clubColours(v.home), awayColours: clubColours(v.away) })),
  }
  // The locked template has a longer dash in a score. Everything new has the website’s hyphen.
  const dash = html.split('\u2013').length - 1; if (!dash) throw new Error('the score has moved'); html = html.replace(/\u2013/g, '-')
  if (p.id === 'morning' && v.shows.length === PUNDITS.length) { const was = html; html = html.replace(/<div class="abs cap t"[^>]*>Dimmed: no show for this match<\/div>/, ''); if (html === was) throw new Error('the line about the dimmed ones has moved') }
  html = html.replace(/src="(assets\/[^"]+)"/g, (all, f) => { if (!pictures[f]) throw new Error(`no picture for ${f}`); return `src="${pictures[f]}"` })
  // The template prints the day of the match beside "the morning after", which is the day before it. Here the day is the one it is posted on.
  if (p.id === 'morning') { const old = `${day(v.date)}, the morning after`; if (!html.includes(old)) throw new Error('the day line has moved'); html = html.replace(old, after(v) === 1 ? `${day(v.posted)}, the morning after` : `Played on ${day(v.date)}`) }
  return `<div class="social" id="root">${html}</div>`
}
const board = (v) => `<div class="board">${h(MatchSplit, { fixture: { homeTeam: plain(v.home), awayTeam: plain(v.away), homeScore: v.state === 'yes' ? goals(v.hs) : null, awayScore: v.state === 'yes' ? goals(v.as) : null }, seed: seed(v), crests: false })}</div>`
const isBoard = (p) => p.id.startsWith('board'), words = (v) => (v.state === 'yes' ? `${full(v.home)} ${goals(v.hs)}, ${full(v.away)} ${goals(v.as)}` : `${full(v.home)} v ${full(v.away)}`), slug = (c) => plain(c).toLowerCase().replace(/[^a-z]+/g, '-')

export default {
  root: '', pieces, fields, check, misfits: () => [],
  draw: (v, p) => (isBoard(p) ? board(v) : social(v, p)),
  /** The social kit's own check of where every word landed, and room for the line between the name and the ring. */
  after: (root, v, p) => {
    const at = root.getBoundingClientRect(), box = (e) => e.getBoundingClientRect(), bad = []
    if (isBoard(p)) { const seal = box(root.querySelector('.match-split-seal')), r = seal.width / 2, cx = seal.left + r, cy = seal.top + r
      root.querySelectorAll('.match-split-name').forEach((n, i) => { const b = box(n), x = i ? b.left : b.right, y = b.top + b.height * 0.2, off = Math.hypot(x - cx, Math.max(0, y - cy)); if (b.left < at.left || b.right > at.right || (i ? b.left < cx : b.right > cx) || off < r) bad.push({ field: i ? 'away' : 'home', say: 'This name does not fit its half.' }) })
      return bad }
    const wrong = checkArt({ id: p.id === 'clip' ? 'take_first' : 'morning', ov: false, BANNED: [] })
    if (wrong.length) bad.push({ field: p.id === 'clip' ? 'quote' : 'home', say: p.id === 'clip' ? 'The words do not fit. Make the line shorter.' : `The words do not fit: ${wrong[0]}.` })
    if (p.id === 'clip') { const q = [...root.querySelectorAll('.t')].find((e) => e.textContent.startsWith('“')), next = v.from === 'sample' ? 38 : 0; if (box(q).bottom - at.top + next > 1084) bad.push({ field: 'quote', say: 'The line is too long for its place. Make it shorter.' }) }
    return bad
  },
  example: (id) => ({ home: 'Tottenham', away: 'Coventry', date: data.example.date, state: 'yes', hs: '3', as: '1', show: data.drop, ...(id.startsWith('board') ? {} : { shows: ['zen'], pundit: 'zen' }), ...(id === 'morning' ? { posted: '2026-10-20' } : {}), ...(id === 'clip' ? { quote: data.quote, from: 'sample' } : {}) }),
  alt: (v, p) => `${words(v)}. Premier League, ${long(v.date)}.${isBoard(p) ? '' : ` ${named[v.pundit]}, AI Pundit.${p.id === 'clip' ? ` “${said(v)}”${v.from === 'sample' ? ' Sample line.' : ''}` : ''} Pick your channel. Free pilot beta at fulltime.fm.`}`,
  file: (v, p) => `full-time-${p.id}-${slug(v.home)}-${slug(v.away)}-${v.date}${isBoard(p) ? '' : `-${named[v.pundit].slice(4).toLowerCase().replace(/ /g, '-')}`}-${p.width}x${p.height}`,
}
