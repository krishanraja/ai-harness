// How somebody uses Legibility's kit: another giant figure, other prices, another check, and the web pieces on a page of their own.
/** What the check writes for a shop that went wrong: its longest lines, from src/lib/api/markup-evidence.ts, src/lib/api/readability.ts and src/routes/api/check.ts on 27 December 2026. */
const prices = (template, slide) => ({ template, slide, says: 'prices of $0, $99 and $1,000', do: [['$0', '$0'], ['$29', '$99'], ['$199', '$1,000']].map(([a, b]) => ({ box: a, told: /price/i, what: 'the prices', text: b })) })

export default {
  first: ['E9B626', '0B0B0B'],
  not: { any: 'B3261E', folHlink: 'B3261E' },
  slides: [
    prices('deck', 5), prices('one-pager', 1),
  ],
  nav: {
    examples: { Header: {}, Footer: {} },
    cases: [
      { says: 'Header', all: ['Check a site', 'The index', 'Docs', 'Pricing', 'Sign in'], of: (h, L, to) => h('div', null, h(L.Header, { links: ['Check a site', 'The index', 'Docs', 'Pricing'].map((t) => [t, to(t)]), onAct: to('Sign in') }), h('div', { style: { height: 500 } })) },
      { says: 'Header, with nothing given', ways: ['nothing given'], of: (h, L) => h('div', null, h(L.Header), h('div', { style: { height: 600 } })) },
      { says: 'Footer', all: ['Terms', 'Privacy', 'Docs'], of: (h, L, to) => h(L.Footer, { lists: [['Legal', [['Terms', to('Terms')], ['Privacy', to('Privacy')]]], ['Product', [['Docs', to('Docs')]]]] }, 'Legibility is a Mindmaker LLC company.') },
    ],
  },
  web: (h, L) => {
    const LINES = ['312 characters of text before scripts run (fewer than 500)', 'HTTP 403 on one request. Inconclusive. We could not confirm a block.', 'The JSON-LD Product has no usable price. Add price and priceCurrency to its offer.', 'The JSON-LD Product contains invalid JSON, so its price and stock are lost. Check the quotes, brackets and commas.']
    const side = { padding: innerWidth < 701 ? '24px 18px' : '24px 40px' }, long = 'What stopped the read on the homepage of your website?'
    return [
      { says: 'Header', of: h(L.Header, null) },
      { says: 'Header with two links and a long button', of: h(L.Header, { links: [['The findings of the check', '#'], ['Pricing', '#']], action: 'Create an account' }) },
      { says: 'Footer', of: h(L.Footer, { lists: [['Product', [['Check a site', '#'], ['The index of shops and news', '#']]], ['Company', [['Our crawler', '#']]], ['Legal', [['Terms', '#'], ['Privacy', '#']]]] }, 'Legibility is a Mindmaker LLC company.') },
      ...['0.7', '0.9', '88', '500', '100%', '1,000', '0'].map((value) => ({ says: `Figure ${value}`, of: h(L.Band, { ground: 'ink' }, h(L.Figure, { value, title: 'What a trusted read needs, and why it matters.' }, h('p', null, 'The product API needs a score of at least 0.7 before it calls an answer a trusted read.'))) })),
      ...['opening', 'band', 'section', 'small'].flatMap((size) => [
        { says: `Headline ${size}, then a list`, style: side, of: [h(L.Headline, { key: 1, size }, long), h(L.Rows, { key: 2 }, h(L.Row, { title: 'A restriction interrupted the read', href: '#', aside: 'Access' }, 'The checker cannot judge what was behind it.'))] },
        { says: `Headline ${size}, then a button`, style: side, of: [h(L.Headline, { key: 1, size }, long), h(L.Button, { key: 2, label: 'Check homepage' })] },
        { says: `Headline ${size}, then a sentence`, style: side, of: [h(L.Headline, { key: 1, size }, long), h('p', { key: 2, className: 'lede' }, 'Enter your address and see the evidence.')] }]),
      { says: 'Plans', of: h(L.Band, { ground: 'gold' }, h(L.Headline, null, 'Product API plans.'), h(L.Plans, null, h(L.Plan, { name: 'Free', price: '$0', thousands: 1, includes: ['1,000 trusted reads a month'], action: 'Create a free account' }), h(L.Plan, { name: 'Business', price: '$999', thousands: 100, includes: ['100,000 trusted reads a month', 'Answers by email within one working day'], action: 'Review Business', variant: 'ink' }))) },
      { says: 'ResultCard', style: side, of: h(L.ResultCard, { host: 'www.example-of-a-long-shop-name.co.uk', checked: '2027-01-09 23:59 UTC', headline: 'We could not find structured data on this homepage.', guidance: 'This check covers one homepage before scripts run.', evidence: 'No JSON-LD blocks', verdict: 'No usable markup found', method: 'jsonld', next: 'Ask your developer to put the facts in the first response.' }) },
      ...LINES.map((evidence, i) => ({ says: `ResultCard, evidence line ${i + 1}`, style: side, of: h(L.ResultCard, { host: 'legibility.io', checked: '2026-12-27 10:28 UTC', headline: 'We could not find usable data on this homepage.', guidance: 'This check covers one homepage before scripts run.', evidence, verdict: 'Product data needs a correction', method: 'none' }) })),
      { says: 'CheckForm', style: side, of: h(L.CheckForm, { defaultValue: 'www.example-of-a-long-shop-name.co.uk', error: 'We could not check that homepage. Try again.' }) },
      { says: 'Facts', style: side, of: h(L.Facts, { facts: [['Observation time', '2027-01-09 23:59 UTC'], ['Verdict', 'No usable markup found on this homepage']] }) },
      { says: 'Questions', style: side, of: h(L.Questions, { items: [{ q: 'Does the homepage check respect the rules in robots.txt?', a: 'Yes.', open: true }, { q: 'Why?', a: 'So.' }] }) },
      { says: 'CodeBlock', style: side, of: h(L.CodeBlock, null, 'curl -X POST https://legibility.io/api/v1/read_product -H "content-type: application/json"') },
      { says: 'Field and Notice', style: side, of: [h(L.Field, { key: 1, label: 'The address of the page you want to check', hint: 'Without https.', error: 'That address does not answer.' }), h(L.Notice, { key: 2, title: 'We could not check that homepage.' }, 'Try again in a minute.')] },
      { says: 'Barcode', style: side, of: h(L.Barcode, { text: 'legibility.io', letters: true, className: 'barcode-hero' }) },
    ]
  },
  pages: { 'a page from tokens.css alone': '<div style="padding:var(--band-space) var(--page-margin);background:var(--gold);color:var(--ink);font:400 19px/1.45 var(--font-text)"><h1 class="lg-band-headline" style="margin:0 0 var(--headline-space)">What stopped the read on your site?</h1><p class="lg-lead" style="margin:0">Enter your address and see the evidence.</p></div>' },
}
