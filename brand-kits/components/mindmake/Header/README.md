# Header

The masthead: the logo, the way to the AI brain, and the toolkit. It is on every page and has no menu.

```jsx
<Header />
<Header action="start" onStart={open} />
```

- 66px tall, or 64px on a phone, near-black and slightly see-through, with a mint line under it.
- “Your AI brain” goes to the AI brain page. On that page itself it becomes “Start your brief”.
- The preview copies the live size of the word “Toolkit”, 11px in capitals. That is smaller than we now allow, so set new work at 13px or more, in sentence case.
- The footer carries every other page, so nothing here has to be opened to be found.
- The logo’s left edge sits on the same line as the headline under it: the page margin, `--journey-edge`, 63.36px on a screen 1440 wide and 20px on a phone.
- The button’s mint is `--mm-chrome-mint` and the words are `--mm-chrome-paper`. Only the masthead, the homepage’s opening and its door use them.
- Pass `fixed` to hold it to the top of the window, as the site does.
