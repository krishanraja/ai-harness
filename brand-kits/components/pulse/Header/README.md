# Header

The top of every page: Fractionl, a line, the band mark and Pulse, then the views and the links.

```jsx
<Header current="Index" views={[{ label: "Index", href: "/" }, { label: "My role", href: "/my-role" }, { label: "Ask", href: "/ask" }]} />
<Header back={{ label: "Back to the index", href: "/" }} />
```

- It is `paper` with a 2 pixel `ink` line under it, 64 pixels tall, and 58 on a phone.
- With nothing given, it has the site’s own views and links, and they open pulse.fractionl.ai. Give `views` and `links` of your own as a list. Each one needs an address, `href`, or something to do, `onAct`.
- `current` is the label of the view that is open. It is bold, with a thick bar on the line under it.
- Under 1024 pixels the views stand in `PhoneBar`, so a page with this header needs that piece too, with the same `views`. The links move into the menu, which this piece opens and closes by itself. With more than three views, the bar has the first two and the last, and the menu has the others.
- A page outside the index, such as a legal page, has only the way back. Give it `back`.
