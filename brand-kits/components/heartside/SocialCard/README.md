# SocialCard

A post, 1080 by 1350: a headline, one burgundy line and one picture.

```jsx
<SocialCard headline="Your dog loves you too." second="Terrible at shopping, though." picture={src} alt="A framed painting of a French bulldog, held in two hands" />
```

- The headline takes up to two lines and stops short of the mark. It starts at 134 pixels on a card 1080 wide, and gets smaller by itself down to 72.
- About 45 letters fit. When a headline is too long the card says so: it carries `data-toolong="yes"`. Shorten the words.
- `second` keeps to one line, and about 45 letters fit.
- The picture fills the lower part from its top edge down. Choose one with room above the dog.
- The left card is the approved picture’s own words. The shop is closed, so no post may send a person to it yet.
