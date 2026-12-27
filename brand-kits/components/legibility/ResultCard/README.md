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
- Put it across the full width under the form. Never put a second card inside it.
