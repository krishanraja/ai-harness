# GiftCard

One gift: its picture, its name and one line of facts.

```jsx
<GiftCard name="Your Dog’s Portrait" picture={src} alt="A framed painting of a black Labrador on a wall" facts="With a frame, or without one." price={priceFromTheShop} />
```

- Take `price` from the shop on the day. This system holds no prices, and the preview shows none.
- The picture is cut to 16 by 11. Keep the gift in the middle of it.
- The gifts are artwork only. Never show one with words on it.
- `chosen` gives it the burgundy edge.
- The dogs in Imagery are examples. Never call one a customer’s.
