# TalkRow

One talk: its title in Piazzolla, and what the room leaves with in one sentence.

```jsx
<Section ground="sky" title="See me in action.">
  <Rows kind="talk">
    <TalkRow title="Create Your Business Agentic Org Chart" description="Map out the agents, roles, and handoffs…" href={maven} />
  </Rows>
</Section>
```

- Put talks in `Rows` with `kind="talk"`, on `sky` or `white`.
- Use the title as it is on the talk’s own page. Describe it by what the room leaves with, or by the question it answers.
- Add `date` only for a session that is announced and still ahead.
- A phone shows the titles alone, as the site does.
- Never add a price, a rating or a count of attendees to a row.
- The whole row is the link, and it opens the talk’s page in a new tab.
