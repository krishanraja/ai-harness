# WayCard

A pale card for something a reader gains. The front says what they can do. The back tells what happened when someone did it.

- Front: a morning-light picture, the part of the brain it uses, a short instruction, and its place in the nine.
- Back: the story in two or three lines, and at the foot what kind of story it is: “Result on the record” for work we did, or “Example” for an illustration.
- There are nine, and their pictures are the nine `morning` files in Imagery. The lower half of each picture is calm so words can sit on it.
- The small lines on each card are 13px, in sentence case. The live site still needs the same change.
- Only use the stories that are on the live site. Never write a result that did not happen.
- On the site the card also leans towards the pointer and catches the light. That movement is the website’s own and is not in this piece.
- Its corners are 18px (`--vs-tilt-card-radius`). The dark `TrapCard` is the one with 6px corners.
- It sits on the green sheet, over a `Rail`.

The site draws this with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`. It turns on hover and on keyboard focus. The lean and the light need the site’s script.
