# Field

A labelled box in `mist` with one ink rule under it.

```jsx
<Panel title="Get in touch"><form>
  <Field label="Your email" name="email" type="email" autoComplete="email" required />
  <Field label="What do you have in mind?" name="message" lines={3} required />
</form></Panel>
```

- Put fields inside a `Panel`. On the site that box is the enquiry dialog. A field looks the same outside one.
- Always show the label above the field. Never use grey words inside a field as its label.
- Ask for as little as possible: a name, an email and one open question.
- The ground is `mist`, the words are `ink`, and the rule is `rule` thick. No border on the other three sides, and no round corners.
- Pass `lines` for a longer answer.
- Give `type` and `autoComplete`, so a phone shows the right keyboard and fills it in.
