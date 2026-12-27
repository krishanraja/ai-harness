# Footer

The foot of every page: which company Pulse belongs to, and the two legal pages.

```jsx
<Footer />
<Footer links={[{ label: "Terms", href: "/terms" }, { label: "Privacy", href: "/privacy" }]} />
```

- The sentence about the company is fixed. Every page of Pulse carries it.
- It stands on `paper`, at the width of the page, with nothing above it but space.
- On a phone it leaves room under itself for `PhoneBar`.
