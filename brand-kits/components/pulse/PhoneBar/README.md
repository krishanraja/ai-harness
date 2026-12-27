# PhoneBar

Three views at the thumb, on a phone. It is one of the two places where Pulse turns round, paper on ink.

```jsx
<PhoneBar current="Index" />
```

- It stands at the foot of the window, 58 pixels tall, and shows only under 1024 pixels. On a computer the views are in `Header`.
- Give it at most three `views`. With none given it has Index, My role and Ask.
- `current` is the label of the view that is open. A thick bar stands over it.
- Put it last on the page. Leave at least 80 pixels under the last words, so that the bar never covers them. `Footer` does this by itself.
