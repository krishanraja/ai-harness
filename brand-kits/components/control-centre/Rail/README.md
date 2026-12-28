# Rail


```jsx
<div className="cc-app">
  <Rail current="pipeline"
    places={[{ id: "home", label: "Home", href: "/" }, { id: "pipeline", label: "Pipeline", href: "/pipeline" }]}
    products={[{ id: "a", label: "mind/make", href: "/a", state: "Behind", tone: "late" }]}
    more={[{ id: "more", label: "More places", onClick: openMore }]}
    foot={[{ id: "find", label: "Search and commands", onClick: openSearch }]} />
  <main className="cc-frame">…</main>
  <PhoneBar current="pipeline" items={five} />
</div>
```

- `Rail` is for a window 1,024 pixels wide or more: 208 pixels wide, and 268 from 1,280. Under that it is not shown.
- `PhoneBar` takes its place on a phone, with five words. Give both, and each appears where it belongs. `strong` sets one word in extra bold, as the app does for the middle one.
- The four main places are 24 pixels, and the open one is a solid cobalt block. Everything else is 14 to 16 pixels.
- A product’s state is a word: “Running”, “Behind” with `tone="late"`, “Waiting on you” with `tone="waiting"`. Never a coloured dot.
- Every place takes an `href`, an `onClick`, or both. `current` is the `id` of the open one, wherever it stands.
- `cc-app` sets the two side by side and gives them the height of the window.
