# EndCard

The last picture of an upright film, 1080 by 1920.

```jsx
<EndCard headline="Your dog’s gift for you." picture={src} alt="A painting of a goldendoodle with a stick" />
```

- The words stand clear of the buttons and captions the apps lay over a film. Leave the burgundy below them empty.
- The headline takes two lines, and about 40 letters fit. A longer one gets smaller by itself, and the card carries `data-toolong="yes"` when it cannot.
- It has no closing line while the shop is closed. When the shop opens, put back the approved one: `call="Link in bio"`.
- It stands still.
