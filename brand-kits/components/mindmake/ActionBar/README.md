# ActionBar

The way in, floating at the foot of the window once the page’s own button has gone out of sight.

```jsx
<ActionBar onStart={startTheBrief} fixed />
```

- One button and nothing else.
- It has no band behind it, and it casts a soft shadow (`--mm-shadow-float`) so it reads over any page. It hides while a phone scrolls down and comes back when it scrolls up.
- It steps aside whenever the page’s own button can be seen, so there are never two.
