// How somebody uses Heartside's kit. The headlines are ones Heartside has written for its own posts, and the notes, questions and answers are the ones
// the new shop holds (the words of its gift steps, one set for each way a note can sound). A dog's name is at most 14 letters there.
const HEADLINES = ['The person with the treats deserves a gift.', 'Every greeting at the door, remembered.', 'Who is your dog’s favorite person?', 'Your dog, as a portrait.', 'Some pockets have a purpose.']
const SECONDS = ['The old him couldn’t come to the phone.', 'Some of us won’t be silenced.', 'He’s going for four.']
const NOTES = ['I play it cool when you get home for two whole seconds, a personal best. I ride in the car like a very important passenger with no destination.', 'I follow you everywhere.', 'I wait at the door all day because someone has to supervise it. I nap next to you to make sure you’re doing it right.']
const GONE = [/loves you too/]
/** Every headline at the smallest size its note offers, and its burgundy line at the smaller one. */
const card = (template, slide, title, two, size, small) => HEADLINES.map((t, i) => ({ template, slide, says: `the headline “${t}”`, gone: GONE, do: [
  { box: title, told: /headline/i, what: 'the headline', to: () => ({ text: broken(t), size }) }, ...(two ? [{ box: two, told: /burgundy line/i, what: 'the burgundy line', to: () => ({ text: SECONDS[i % 3], size: small }) }] : []),
] }))
/** Two lines of about the same length, the way the note asks a person to break them. */
const broken = (t) => { const w = t.split(' '); let best = [Infinity]; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.max(a.length, b.length); if (d < best[0]) best = [d, `${a}\n${b}`] } return best[1] }

export default {
  first: ['9E1A45', '8A4A2B'],
  slides: [
    ...card('social-card-1080x1350', 1, /^Your dog\nloves/, /^Terrible/, 44, 38),
    ...HEADLINES.map((t) => ({ template: 'end-card-1080x1920', slide: 1, says: `the headline “${t}”`, gone: [/gift for you/], do: [{ box: /^Your dog’s\ngift/, told: /headline/i, what: 'the headline', to: () => ({ text: broken(t), size: 44 }) }] })),
    ...card('deck', 1, /^Your dog\nloves/, /^Terrible/, 46, 34),
    ...card('one-pager', 1, /^Your dog\nloves/, /^Terrible/, 50, 40),
    ...card('share-card-1200x630', 1, /^Your dog\nloves/, /^Terrible/, 32, 24),
    ...card('facebook-cover-1640x856', 1, /^Your dog\nloves/, /^Terrible/, 42, 32),
    ...NOTES.map((t, i) => ({ template: 'deck', slide: 4, says: `the note “${t.slice(0, 24)}”`, gone: [/Maple/], do: [{ box: /^I wait by the door/, told: /note/i, what: 'the note', text: t }, { box: /^Love, Maple/, told: /name/i, what: 'the name', text: `Love, ${['Princess Daisy', 'Bo', 'Sir Barksalot'][i]}` }] })),
  ],
  known: [
    { says: /^SocialCard .*touches “The old him/, why: 'On the approved social card the burgundy line stands 8 pixels under the headline at full size, 1080 wide. The piece keeps that.' },
  ],
  root: "(h, K, list) => h('div', { className: 'hs-root' }, list)",
  web: (h, H) => {
    const pic = { picture: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 5"%3E%3Crect width="4" height="5" fill="%238a4a2b"/%3E%3C/svg%3E', alt: 'A painting' }, pad = { className: 'hs-frame hs-part' }
    const heads = ['The person with the treats deserves a gift.', 'Every greeting at the door, remembered.', 'Your dog, as a portrait.'], long = 'Your side of the bed, and most of the other side as well'
    return [
      { says: 'OfferStrip', of: h(H.OfferStrip, { top: 'Free US shipping on every order.', deal: 'One offer at a time, with its terms, in one line that a phone can hold' }) },
      { says: 'OfferStrip with no offer', of: h(H.OfferStrip, { top: 'Free US shipping on every order.' }) },
      ...['first', 'page', 'gift'].map((size) => ({ says: `Headline ${size}, then a button`, of: h('div', pad, h('div', { className: 'hs-stack' }, h(H.Headline, { size, second: 'The old him couldn’t come to the phone.' }, heads[0]), h('div', null, h(H.Button, { label: 'Make one for my dog' })))) })),
      { says: 'Buttons side by side, with long words', of: h('div', pad, h('div', { className: 'hs-side' }, h(H.Button, { label: 'Make one for Princess Daisy and her favorite person' }), h(H.Button, { label: 'Choose another photo from this phone', variant: 'ink' }))) },
      { says: 'Field', of: h('div', pad, h('div', { className: 'hs-side' }, h(H.Field, { label: 'Dog’s name', defaultValue: 'Princess Daisy' }), h(H.Field, { label: 'Dog’s name', error: 'That prints as “Love, Princess Daisy the First”, which is too long. Up to 14 letters: a nickname works.' }))) },
      { says: 'Rows', of: h('div', pad, h(H.Choices, { question: 'Best thing Princess Daisy and Alexandria do together?' }, h(H.Row, { name: 'a', label: long, defaultChecked: true }), h(H.Row, { name: 'a', label: 'Naps' }))) },
      { says: 'Chips', of: h('div', pad, h(H.Choices, { question: 'Princess Daisy’s favorite things', chips: true }, ...['Tennis ball', 'Big stick', 'Squeaky toy', 'Rope toy', 'Stuffed toy', 'Frisbee', 'Bone', 'Treats', long].map((t) => h(H.Chip, { key: t, many: true, label: t })))) },
      { says: 'Gifts', of: h('div', pad, h('div', { className: 'hs-side' }, h(H.GiftCard, { name: 'Your Dog’s Personality Blanket', price: '$1,000', facts: 'Covered in one dog, in the size and the color you choose in the shop.', ...pic }), h(H.GiftCard, { name: 'A mug', price: '$0', ...pic, chosen: true }))) },
      { says: 'Notes', of: h('div', pad, h('div', { className: 'hs-side' }, h(H.NoteCard, { dog: 'Princess Daisy' }, 'I play it cool when you get home for two whole seconds, a personal best. I ride in the car like a very important passenger with no destination.'), h(H.NoteCard, { dog: 'Bo' }, 'I go where you go.'))) },
      { says: 'The chat', of: h('div', pad, h('div', { className: 'hsk-chat' }, h(H.ReplyBubble, null, 'What is Princess Daisy to you?'), h(H.ReplyBubble, { from: 'customer' }, 'There on hard days, and the boss of the house on all the other ones.'), h(H.ReplyBubble, { from: 'customer' }, 'Yes'))) },
      ...heads.map((t) => ({ says: `SocialCard “${t}”`, of: h('div', { style: { width: 320, maxWidth: '100%' } }, h(H.SocialCard, { headline: t, second: 'The old him couldn’t come to the phone.', ...pic })) })),
      ...heads.map((t) => ({ says: `EndCard “${t}”`, of: h('div', { style: { width: 320, maxWidth: '100%' } }, h(H.EndCard, { headline: t, ...pic })) })),
      { says: 'EndCard once the shop is open', of: h('div', { style: { width: 320, maxWidth: '100%' } }, h(H.EndCard, { headline: heads[2], call: 'Link in bio', ...pic })) },
      { says: 'On burgundy', of: h('div', { className: 'hs-on-stamp' }, h('div', pad, h('div', { className: 'hs-stack' }, h(H.Headline, { second: 'The old him couldn’t come to the phone.' }, heads[1]), h('p', null, 'One photo is enough. ', h(H.Link, { href: '#' }, 'How it works')), h('div', null, h(H.Button, { label: 'Make one for my dog', variant: 'cream' }))))) },
    ]
  },
  pages: { 'a page from tokens.css alone': '<div style="padding:var(--hs-gap-lg) var(--hs-gutter);background:var(--hs-cream);color:var(--hs-ink)"><h1 class="hs-page-headline" style="margin:0 0 var(--hs-gap-md)">The person with the treats deserves a gift.</h1><p class="hs-reading" style="margin:0">One photo is enough.</p></div>' },
}
