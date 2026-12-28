# SkipLink

The first thing a keyboard reaches on every page: a way past the masthead to the words.

```jsx
<SkipLink href="#main" />
```

- It is out of sight until it has focus. The preview shows it as it looks then.
- Give the page’s main part `id="main"` and `tabIndex={-1}`.
