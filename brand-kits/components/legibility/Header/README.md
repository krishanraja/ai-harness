# Header

The top of every page: the logo, the links and one account button.

```jsx
<Header links={[["Docs", "/docs"], ["Pricing", "/#pricing"]]} action="Sign in" onAct={signIn} />
```

- It is `white`, with no line under it at the top of a page, because the barcode stands right below.
- The mark is 44 pixels tall, and 34 on a phone, where the whole logo is 136 wide. That is the smallest it is ever set. The word is about half the height of the mark.
- The links are always underlined. They show once the header is 1024 pixels wide. Below that they move into the site’s menu.
- The account button is ink. Gold stays free for the page’s own main action.
- The menu button of the real site is not part of this piece.
