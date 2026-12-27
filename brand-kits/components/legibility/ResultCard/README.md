# ResultCard

What one check found: the address, the finding, then the evidence.

```jsx
<ResultCard host="legibility.io" checked="2026-12-27 10:28 UTC"
  headline="We found structured data on this homepage."
  guidance="This check covers one homepage before scripts run."
  evidence="2 JSON-LD blocks" verdict="Markup found" method="jsonld" />
```

- Show a real check only. The one here was made on 27 December 2026.
- Copy the headline, the evidence and the verdict exactly as the check returned them.
- The barcode is the address that was checked. It hides itself where it would be too narrow to scan, and the address stays in words.
- Pass `next` for what to do when the read was stopped.
- Say “this homepage”. A result never speaks for a whole shop.
- Put it under the form, on a line of its own. It is two thirds of the page wide in a large window, and the full width on a phone. Never put a second card inside it.
- JSON-LD is a block of facts about the page, written in its code for machines. `method` is the check’s own short name for how it read them, here `jsonld`.
