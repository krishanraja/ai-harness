# Button

One button for the whole site: a square ink label, or a white one on ink.

```jsx
<Button label="Get in touch" onClick={ask} />
<Button label="Ask about a keynote" tone="white" href="mailto:krish@mindmake.co" />
```

- On a profile page both buttons say the same: “Ask about a keynote” on the speaker page, “Discuss a role or advisory brief” on the executive profile. The homepage names each step: “Subscribe to Make Your Mind Up”, “Book an immersion session”, “See the advisory practice”, “Subscribe” and “Get in touch”.
- Anything new about a talk says “Ask about a keynote”.
- Use three or four words that say what happens. Never “Submit”.
- Use `tone="white"` on `ink` and the ink one everywhere else.
- On the homepage it is `button-height` tall, or `button-height-phone` on a phone, and its words never wrap. This piece is that button.
- On a profile page it is at least that tall, and longer words may wrap on a phone.
- Pointed at, it goes to `ink-hover`, or to `sky` when it is white. Nothing moves.
- The keyboard ring is `ring` thick and stands 3px away: `ink` on light grounds, `sky` on `ink`. The site has 2px on the homepage and 3px on the profile pages. This kit uses 3px everywhere.
- For anything less than the main action use `Link`. Put it right after the button: it stands 24px away by itself.
