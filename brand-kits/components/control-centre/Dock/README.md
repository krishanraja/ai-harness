# Dock


```jsx
<Dock lead={{ id: "add", label: "Add to your Stream", onClick: openStream }} keys="Cmd J"
  tools={[{ id: "waiting", label: "2 waiting", strong: true, onClick: openWaiting }, { id: "find", label: "Find anyone", onClick: openFind }]} />
```

- It stands under the page, in a row 72 pixels tall with one thin line over it. It never floats over the page.
- `lead` is the one thing done most often, at 22 pixels. `keys` is its shortcut.
- `strong` sets a tool in extra bold when something waits there.
- Under 1,024 pixels wide it is not shown. Put its tools behind “More” on a phone.
- The Stream is the app’s name for the box where someone adds their own words.
