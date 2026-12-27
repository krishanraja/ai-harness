// How somebody uses Legibility's kit: another giant figure, other prices, another check, and the web pieces on a page of their own.
const POINT = 4 / 3
/** The giant figure with other figures in it, at the size the note gives for each. A note that gives none leaves the size as it is. */
const figure = (template, slide, [two, three, more]) => [
  ...['0.9', '88', '8.8', '0'].map((t) => [t, two]), ...['500', '888'].map((t) => [t, three]), ...['100%', '1,000'].map((t) => [t, more]),
].map(([t, size]) => ({ template, slide, says: `the figure ${t}`, do: [{ box: /^0\.7$/, told: /figure/i, what: 'the figure', text: t }, { box: /^0\.7$/, told: new RegExp(`${size} points`), what: 'the size a figure of that length needs', size }] }))
const prices = (template, slide) => ({ template, slide, says: 'prices of $0, $99 and $1,000', do: [['$0', '$0'], ['$29', '$99'], ['$199', '$1,000']].map(([a, b]) => ({ box: a, told: /price/i, what: 'the prices', text: b })) })

export default {
  first: ['E9B626', '0B0B0B'],
  not: { any: 'B3261E', folHlink: 'B3261E' },
  slides: [
    ...figure('deck', 3, [264, 208, 140]), ...figure('one-pager', 1, [132, 105, 74]), prices('deck', 5), prices('one-pager', 1),
    { template: 'result-card-1080x1080', says: 'another address, with the barcode deleted', do: [{ box: /^legibility\.io$/, told: /address/, what: 'the address', to: (b, k) => (k ? {} : { text: 'www.example-of-a-long-shop.com' }) }, { box: 'Barcode, reads legibility.io', told: /delete the barcode/, what: 'the barcode', drop: true }, { box: /10:28 UTC/, told: /check/i, what: 'the date', text: '9 January 2027, 23:59 UTC' }] },
  ],
  web: (h, L) => {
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
