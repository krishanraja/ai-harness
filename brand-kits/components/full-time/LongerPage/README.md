# LongerPage

How to lay out a page that is not the app, such as an article or a landing page. Only the app has to fit on one screen. This one may scroll.

```jsx
<article className="ft-article">
  <Headline size="article" as="h1">One real match. Six AI Pundits.</Headline>
  <p>Pick one of six AI Pundits and play a complete show about one real match.</p>
  <Button label="Pick your AI Pundit" href="https://fulltime.fm" />
  <Headline size="section">How a show is made</Headline>
  <p>Match data is checked before anything is written.</p>
</article>
```

`ft-article` and the two headline sizes bring these sizes and spaces, so there is no style to write.

| Part | Size |
|---|---|
| The page headline, `article` | 48 pixels, down to 34 on a phone |
| A section heading, `section` | 28 pixels at every width |
| Above a section, `section-space` | 40 pixels, and 12 under the heading |
| Reading text | the `reading` style, on a line height of 1.5 |
| Between two paragraphs, `text-space` | 12 pixels |
| A line of reading | no wider than 640 pixels |
| The main action | one cream `Button` on the page |

- Keep the ground `ground` from top to bottom. Put a match in a `SplitBoard` that runs from edge to edge, outside the article.
- Put no small label above a heading, and no card round a section. A gap or one thin line is enough.
