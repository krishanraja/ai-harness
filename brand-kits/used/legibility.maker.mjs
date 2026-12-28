// What Legibility's free check really answers, tried on its maker page. Every line below is one the check writes: they are in the product's
// src/lib/api/markup-evidence.ts, src/lib/api/readability.ts and src/routes/api/check.ts, read on 27 December 2026.
const ISSUES = ['A JSON-LD block contains invalid JSON. Check the quotes, brackets and commas.', 'A JSON-LD object repeats a field name. Give each field one value or a list of values.', 'A JSON-LD block has no usable @type. Use a type name or a list of type names.', 'A JSON-LD script has a src attribute. Remove src and put the data inside the script.', 'A JSON-LD script has no closing tag. Close the script after the JSON.']
const PRODUCT = ['The JSON-LD Product contains invalid JSON, so its price and stock are lost. Check the quotes, brackets and commas.', 'The JSON-LD Product has no usable price. Add price and priceCurrency to its offer.', 'The JSON-LD Product has a highPrice below its lowPrice. Correct the range.', 'The JSON-LD Product price differs from the price in the page’s own price tag. Give both the price a shopper pays.', 'The JSON-LD Product has no stock status. Add availability to its offer, spelled in lower case.']
const NONE = 'No usable markup', FIX = 'Product data needs a correction', MIXED = 'Markup found. Check the JSON-LD.', SHUT = 'Access restricted', UNSURE = 'Inconclusive', FOUND = 'Markup found'
const LINES = [
  ['1 JSON-LD block', FOUND], ['2 JSON-LD blocks', FOUND], ['148 JSON-LD blocks', FOUND], ['2 og: tags', FOUND], ['27 og: tags', FOUND],
  ...ISSUES.flatMap((i) => [[`1 JSON-LD block passed. ${i}`, MIXED], [`128 JSON-LD blocks passed. ${i}`, MIXED], [`12 og: tags passed. ${i}`, MIXED], [i, NONE], [`None of the 14 JSON-LD blocks passed. ${i}`, NONE]]),
  ...PRODUCT.map((p) => [p, FIX]), ['No JSON-LD, 0 og: tags', NONE], ['No JSON-LD, 1 og: tag', NONE], ['0 characters of text before scripts run (fewer than 500)', NONE], ['499 characters of text before scripts run (fewer than 500)', NONE],
  ['200 with a challenge interstitial', SHUT], ['The page was too deeply nested to check in full.', UNSURE], ['HTTP 404', UNSURE], ['HTTP 503', UNSURE], ...[401, 403, 429].map((n) => [`HTTP ${n} on one request. Inconclusive. We could not confirm a block.`, UNSURE]),
  ['robots.txt asks machines to skip this page. We stopped before requesting it.', SHUT], ...['We could not check robots.txt, so we stopped before reading the page. Try again later.', 'The site leads to an address that is not on the public internet, so we did not read it.', 'We could not read a complete page within the check limits.', 'The site did not answer within 12 seconds.', 'We could not reach the site.'].map((l) => [l, UNSURE]),
]
/** Lines the check adds the final address to, when the page sent it on. The five answers of a check that read nothing never have one. */
const SENT = LINES.slice(0, 41).filter(([l]) => l !== 'robots.txt asks machines to skip this page. We stopped before requesting it.')
const HOSTS = ['ox.io', 'legibility.io', 'www.example-of-a-long-shop-name.co.uk', 'www.www-mmmmmmmmmm-wwwwwwwwww-mmmmmm.example', 'a-very-long-address-for-a-shop-that-sells-coats.example.com']
const set = (host, [evidence, verdict], o = {}) => ({ host, date: '2026-12-27', time: '10:28', evidence, verdict, ...o }), real = set('legibility.io', ['2 JSON-LD blocks', FOUND])

const seen = (doc, c, alt) => {
  const bad = [], v = c.set, text = doc.body.textContent.replace(/\s+/g, ' '); if (!v) return bad
  if (/undefined|NaN/.test(text)) bad.push('the picture says undefined')
  if (c.piece === 'finding') return bad
  const dd = [...doc.querySelectorAll('dd')].map((e) => e.textContent)
  if (v.shows && doc.querySelector('[data-field=host]').textContent !== v.shows) bad.push(`the address says ${doc.querySelector('[data-field=host]').textContent}`)
  if (v.at && !text.includes(v.at)) bad.push(`the time is not ${v.at}`)
  if (dd[0] !== v.evidence) bad.push(`the evidence says ${dd[0]}`); if (dd[1] !== v.verdict) bad.push(`the verdict says ${dd[1]}`)
  if (!alt.includes(v.evidence)) bad.push('the words for people who cannot see it leave the evidence out')
  const code = doc.querySelector('.barcode'), says = code?.querySelector('title')?.textContent
  if (v.shows) return says === 'Barcode that reads xn--mnchen-mbel-yfb4e.de' ? bad : [...bad, `the barcode is ${says}`]
  if (v.host.length <= 44 ? says !== `Barcode that reads ${v.host}` : code) bad.push(`the barcode is ${says}`)
  const from = parseFloat(getComputedStyle(doc.querySelector('dd')).fontSize); if (from < 28) bad.push('the text is under 28px')
  return bad
}
const both = (says, v, save) => ['result', 'result-wide'].map((piece) => ({ says: `${says}, ${piece}`, piece, set: v, save }))

export default { maker: {
  now: '2026-12-27T20:00:00Z', seen,
  draw: () => [
    ...LINES.flatMap((l, i) => both(`line ${i + 1}: ${l[0]}`, set('legibility.io', l), l[0].length > 100 || i < 2)),
    ...SENT.flatMap(([l, v], i) => both(`line ${i + 1} sent on: ${l}`, set('legibility.io', [`${l} (redirected to www.example-of-a-long-shop-name.co.uk)`, v]), l.length > 110)),
    ...HOSTS.flatMap((host) => both(`the address ${host}`, set(host, ['3 og: tags', FOUND], { date: '2026-09-30', time: '23:59' }), true)),
    ...both('an address with accents', set('münchen-möbel.de', ['2 JSON-LD blocks', FOUND], { shows: 'münchen-möbel.de' }), true),
    ...both('a time with one figure', set('legibility.io', ['2 JSON-LD blocks', FOUND], { time: '9:05', at: ', 09:05 UTC' })),
    ...['js_shell', 'no_structured_data', 'blocked', 'robots_disallowed', 'timeout', 'error', 'product'].map((kind) => ({ says: `the finding ${kind}`, piece: 'finding', set: { kind } })),
  ],
  refuse: [
    { says: 'a verdict the evidence does not carry', piece: 'result', set: { ...real, verdict: NONE }, why: /With this evidence the check says “Markup found”/ },
    { says: 'evidence nobody wrote', piece: 'result', set: { ...real, evidence: 'The markup is excellent' }, why: /not a line the check writes/ },
    { says: 'a line cut short', piece: 'result', set: { ...real, evidence: '2 JSON-LD blocks passed. A JSON-LD block contains invalid JSON.' }, why: /not a line the check writes/ },
    { says: 'no blocks counted as found', piece: 'result', set: { ...real, evidence: '0 JSON-LD blocks' }, why: /not a line/ },
    { says: 'one og: tag counted as found', piece: 'result', set: { ...real, evidence: '1 og: tags' }, why: /not a line/ },
    { says: 'a refusal the check cannot confirm', piece: 'result', set: { ...real, evidence: 'HTTP 403', verdict: SHUT }, why: /not a line/ },
    { says: 'five hundred characters', piece: 'result', set: { ...real, evidence: '500 characters of text before scripts run (fewer than 500)', verdict: NONE }, why: /not a line/ },
    { says: 'sent on to itself', piece: 'result', set: { ...real, evidence: '2 JSON-LD blocks (redirected to legibility.io)' }, why: /not a line/ },
    { says: 'an address that is not public', piece: 'result', set: { ...real, host: 'shop.internal' }, why: /not reachable/ },
    { says: 'a number for an address', piece: 'result', set: { ...real, host: '10.0.0.1' }, why: /not an IP address/ },
    { says: 'a word for an address', piece: 'result', set: { ...real, host: 'legibility' }, why: /public domain/ },
    { says: 'a check from tomorrow', piece: 'result', set: { ...real, date: '2026-12-28' }, why: /not come yet/ },
    { says: 'a time that is not one', piece: 'result', set: { ...real, time: '25:00' }, why: /as the site does/ },
    { says: 'nothing filled in', piece: 'result-wide', set: {}, why: /The address/ },
    { says: 'no finding chosen', piece: 'finding', set: {}, why: /The finding/ },
  ],
} }
