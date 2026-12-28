# VoteChart

The ten voting inputs under their three pillars, all on the scale the reading uses.

```jsx
<VoteChart data={data} onShowMethodology={openMethodology} />
```

- The preview is the reading published on 27 December 2026.
- A diamond is a pillar, and the small bar beside its name is the share of the reading it carries. A dot is one input.
- The shaded column is the band and the upright line is the reading, so a reader sees at once which inputs stand above it and which below.
- An input held over from an earlier day is a hollow dot with its date beside it.
- Before the reading arrives, pass null. The chart keeps its ten named rows, empty, so nothing below it moves.
- The names of the inputs and the note under the chart come from the site. Do not shorten or reorder them.
