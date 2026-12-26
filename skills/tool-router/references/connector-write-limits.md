# Connector write limits

What three connectors could and could not write when last used, and the safe pattern for each. Source: the Make Your Mind Up growth push session's brand sync of 18 November 2026, sent to the skill curator. Connectors change; re-check a limit against the tool's own schema before planning around it, and update this file when a limit lifts. The tool schemas were re-checked on 26 December 2026 without performing a write, and eight statements were corrected; the store's rewriting of an SVG and its handling of a `.d.ts` file were not re-tested. Re-check by 26 January 2027.

This file records what each connector cannot do, and how to shape a change so Krish can decide on it. It grants no authority. Publishing, uploading, sending and deleting stay his decision under the operating contract (`authority.never-publish-post-send` and `authority.treat-any-purge-deletion`), taken on the prepared change, for that change only. Until he decides, the change stays prepared and unsent.

## Claude Design System artifacts

- The Design System format lists `components/index.d.ts` as an ordinary file, and `publish_files` has no `contentType` field: the file's extension decides how it is served. Whether the server accepts a `.d.ts` file has not been tested since 18 November 2026, so if it is refused, leave it out and say so.
- Shape a component's retirement as one move in one call: exact copies under `project/archived/`, and the old paths removed, which deletes them. In `publish_files` the old paths go in `remove` with mode `patch`; in Claude's built-in Artifact tool they are set to `null`. Put the paths to be deleted in front of Krish by name. A change that deletes first and copies later is the wrong shape.
- In the prepared order, assets come before the index, and the index carries the blob ids and stored sizes the store returned. The store can change a file's size (an SVG was rewritten on upload), so take the size from `size_bytes` in `list_assets` after the upload, not from the local file.
- Prepare the whole tree first, and re-read the live index before the change is put to Krish (`verification-loop`, files and documents).

## Google Drive

- The Drive connector can create, copy, move, share and trash files and change their metadata, but it cannot rewrite a file's contents. The separate Google Docs, Sheets and Slides connectors can edit a native Google Doc, Sheet or Slides file in place, so this limit applies to every other kind of file, such as Markdown, text, PDF and images.
- So an update to a text file takes the shape of a dated replacement beside it, with the old file's description set to "Superseded on <date> by <new name>". Read `canEdit` with `get_file_metadata` first: Drive may refuse any change to a file this connector did not make, and then the old file stays as it is and is named to Krish.
- A file whose path other machines depend on is never renamed or moved.
- `create_file` accepts a file reference instead of pasted content: set `base64Content` to `sha256:<64 lowercase hex>:<absolute path>` and set `contentMimeType`. Set `disableConversionToGoogleType` to true when the file must keep its own type, because plain text otherwise becomes a Google Doc.
- Where a file goes is the Drive placement rule in `tools-access` and the owning repository's Drive map.
- Who may write to Drive is the canon's Claude and Codex division. A Codex browser upload is not a route around this limit.

## Canva

- Brand kit edits are not possible through the connector, which can only list brand kits. Font changes are possible inside a design with `edit-design-v2` (`format_text` with `font_ref`, and `search_fonts`). Page deletion is possible with `remove_page` in `edit-design-v2` or `delete_pages` in `merge-designs`; a page deleted with `merge-designs` is gone for good, so make a copy with `copy-design` first and put the exact pages in front of Krish by number.
- For brand kit edits, write a stand-alone prompt Krish can give a Claude Cowork session on his computer if he chooses; when a session starts, tell him its exact name (canon). A brand template can be edited here as a draft with `create-brand-template-draft`, but `publish-brand-template` replaces the live template for everyone in the organisation, so it waits for his decision. The prompt's ground rules:
  - no publish, share, export, spend or delete;
  - a backup copy before each change;
  - wait for the owner's yes after each template before the next;
  - never put the owner's name, a retired claim or a sister brand on a design.

## What this file said before 26 December 2026

Each line below was this file's statement from 18 November 2026 until the re-check of 26 December 2026, when the live tool schema showed otherwise. They are kept so the earlier claim, and the day it stopped being the file's word, stay readable.

| Connector | Said until 26 December 2026 | Why it was replaced |
|---|---|---|
| Design System | A `.d.ts` file is not a served type, and a prepared change gives it `contentType` `text/plain`. | `publish_files` has no `contentType` field, and the format now lists `.d.ts` files as ordinary files. |
| Design System | A retired component's old paths are set to `null`, which deletes them. | True only in Claude's built-in Artifact tool. In `publish_files` they go in `remove`. |
| Design System | A stored file's size comes from the upload result. | `upload_asset` returns an id and a link only. `list_assets` returns `size_bytes`. |
| Google Drive | The connector can create files and change metadata, but cannot rewrite a file's contents. | Still true of the Drive connector. The Docs, Sheets and Slides connectors can edit a native Google file in place. |
| Google Drive | The old file's description is set to "Superseded on <date> by <new name>". | Drive may refuse a change to a file this connector did not make, so `canEdit` is read first. |
| Google Drive | `create_file` accepts `sha256:<hex>:<absolute path>` for text and binary files. | The reference goes in `base64Content` with `contentMimeType`, and plain text becomes a Google Doc unless conversion is switched off. |
| Canva | Brand kit edits, font changes and page deletions are not possible through the connector. | Font changes and page deletion are now offered. Brand kit edits are still not. |
| Canva | For all three, write a prompt for a session on his computer. | That route now applies to brand kit edits only. |

