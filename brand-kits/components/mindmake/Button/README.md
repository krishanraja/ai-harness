# Button

The action: filled mint for the one main choice in a view, a hairline for everything else.

```jsx
<Button arrow>Start building your AI brain</Button>
<Button variant="quiet">Save a copy</Button>
<Button size="small">Send</Button>
```

- The words name the whole choice, in sentence case. “Open in email”, never “Submit”.
- One filled button to a view. The one exception is a question where we must not lean on the answer, such as cookies: there both answers are the same button. See `Notice`.
- Pointed at, it lightens and takes a soft mint ring. Pressed, it darkens and drops one pixel. On paper the live site’s pressed green leaves its words at 3.2 to 1, so this system uses a lighter one, at 4.8 to 1. The live site still needs the same change. By keyboard, it takes a 2px ring three pixels away: bright mint on ink, dark mint on paper and cream, where bright mint cannot be seen.
- 46px tall, or 40px when small. Corners are 2px.
- Archivo bold is for buttons and small controls. The one exception is the headline on the link preview cards.
