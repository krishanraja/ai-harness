# Header

The top of every page: the logo, the links and one account button.

```jsx
<Header links={[["Docs", "/docs"], ["Pricing", "/#pricing"]]} action="Sign in" onAct={signIn} />
```

- It is `white`, with no line under it at the top of a page, because the barcode stands right below.
- The mark is 44 pixels tall, and 34 on a phone, where the whole logo is 136 wide. That is the smallest it is ever set. The word is about half the height of the mark.
- Give each link its words and either an address or a function to run. `onAct` takes the same: an address, or a function. Every one of them works on a phone and on a computer.
- The links are always underlined. They show once the header is 1024 pixels wide. Below that they stand in a menu, which this piece opens and closes by itself.
- The account button stays in the bar on a phone.
- The account button is ink. Gold stays free for the page’s own main action.
