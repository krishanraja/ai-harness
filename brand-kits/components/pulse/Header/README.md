# Header

The top of every page: Fractionl, a line, the band mark and Pulse, then the views and the links.

```jsx
<Header current="Index" views={[{ label: "Index", href: "/" }, { label: "My role", href: "/my-role" }, { label: "Ask", href: "#ask" }]} />
<Header back={{ label: "Back to the index", href: "/" }} />
```

- It is `paper` with a 2 pixel `ink` line under it, 64 pixels tall, and 58 on a phone.
- With nothing given, it has the site’s own views and links. Give `views` and `links` of your own as a list of a label and an address.
- `current` is the label of the view that is open. It is bold, with a thick bar on the line under it.
- Under 1024 pixels the views stand in `PhoneBar` and the links move into the menu, which this piece opens and closes by itself.
- A page outside the index, such as a legal page, has only the way back. Give it `back`.
