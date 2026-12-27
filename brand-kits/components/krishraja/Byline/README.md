# Byline

The line of type that opens every page but the homepage: his name, a slash and what the page is about.

```jsx
<SlashPortrait src={photograph} alt="Krish Raja speaking into a microphone">
  <Byline page="Speaking" />
  <Headline size="profile-title" text="AI keynote speaker for leaders." />
</SlashPortrait>
```

- It stands where another site would put a logo. The site has no logo at the top of any page, so a new page has none either.
- It is 17px at weight 600, and the name is at 800. The name leads to the homepage.
- `page` is one or two words: “Speaking”, “Executive profile”.
- The homepage has no byline. It opens straight on its headline.
