# TabBar

The three places in Full Time, along the foot of a phone.

```jsx
<TabBar current="Today" tabs={[["Today", "/"], ["Teams", "/following"], ["Settings", "/settings"]]} />
```

- Give each place its name and either an address or a function to run. Both look the same.
- Words only, 16 pixels, with no icons. The page you are on is `ink`, heavier, and has a 3 pixel bar under the word.
- It sits on `ground-2`, a little darker than the page, with one thin line above it.
- From 768 pixels wide, the three words move up beside the logo.
- Never colour a tab lime.
