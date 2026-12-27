# Field

A box to write in, with its name above it and what went wrong below it.

```html
<form class="mm-contact-form">
  <label for="contact-name">Name</label>
  <input id="contact-name">
  <button class="mm-button" type="submit">Open in email</button>
</form>
```

- The name is always there. Never use grey words inside the box in its place.
- An optional box says so beside its name. Nothing else is marked.
- A mistake is said in amber words under the box: what is wrong and what to write.
- Say what will happen before the button is pressed: “Nothing is sent until you press Send.”
- The name above a box and the words of a mistake are 13px, in sentence case. The live site still needs the same change.
- A box is 46px tall. Its edge turns mint when it is being written in.

The mistake in the preview is written for this page. The contact page draws the form with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`.
