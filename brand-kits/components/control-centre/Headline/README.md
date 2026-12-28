# Headline


A headline measures its own words and takes the largest size at which they fit. It is never cut.

```jsx
<Headline as="h1" size="first" text="Offer Rachel Kemp three times for a call." />
<Headline text="Seven people to meet. Rachel Kemp is first." />
<Headline size="name" as="h3" text="Dr Amara Osei" />
```

| `size` | On a computer | On a phone | Lines |
|---|---|---|---|
| `first` | 80, 64, 56, 48, 40, 33, 28 | 39, 33, 28, 22 | 2, or 3 on a phone |
| `page` | 48, 40, 33, 28, 22 | 33, 28, 22 | 2, or 3 on a phone |
| `name` | 62, 48, 40, 33, 28 | 42, 33, 28, 22 | 1 |

- Give the words in `text`, as plain words. `lines` sets the most lines a size may take before the next one is tried.
- Write one whole sentence and end it with one full stop. A name has none.
- When it is two sentences, the second starts on a new line.
- At the smallest size a very long sentence runs over more lines. Make it shorter instead.
- Always SemiBold, always one colour. Never set part of it in cobalt.
