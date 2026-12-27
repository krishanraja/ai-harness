# Headline

A sheet’s headline: Newsreader at a light weight, in two rows, with a hand-drawn mint stroke under the one phrase that carries the thought.

```html
<div class="mm-homepage-release">
  <section class="hs-section hs-traps">
    <h2 class="hs-title">
      <span class="hs-row">What AI without a brain</span>
      <span class="hs-row">will do to <span class="hs-ul">your judgement</span>.</span>
    </h2>
  </section>
</div>
```

- On the live site the stroke is still bright mint on cream, at 1.05 to 1, where it cannot be seen. Do not copy that.
- Break the row where a person would breathe. No word sits alone on a line.
- One stroke to a headline, under one to three words. It is mint on dark sheets (`--hs-mint`) and dark mint on light ones (`--hs-mint-d`), because the bright mint cannot be seen on cream.
- Never put a small label above it to introduce it.
- The size is the `sheet-title` style: 54.9px on a computer and 34px on a phone. The line that opens the homepage is `hero`.
- Two rows, or three on a cover.

The site draws this with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`.
