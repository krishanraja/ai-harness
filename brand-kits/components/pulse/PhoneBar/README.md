# PhoneBar

Three views at the thumb, on a phone. It is one of the two places where Pulse turns round, paper on ink.

```jsx
<PhoneBar current="Index" views={[{ label: "Index", href: "/" }, { label: "My role", href: "/my-role" }, { label: "Ask", href: "/ask" }]} />
```

- It stands at the foot of the window, 58 pixels tall, and shows only under 1024 pixels. On a computer the views are in `Header`.
- Each view needs an address, `href`, or something to do, `onAct`. With an address it is a link, and with `onAct` a button. They look the same.
- Give it the same `views` as `Header`. It has room for three, so from a longer list it takes the first two and the last, and the header’s menu has the rest.
- With none given, it opens Index, My role and Ask on pulse.fractionl.ai.
- `current` is the label of the view that is open. A thick bar stands over it.
- Put it last on the page. Leave at least 80 pixels under the last words, so that the bar never covers them. `Footer` does this by itself.
