# SaaS launch

A launch video for a fictional notes app, Notely: a hook line, then the app in a browser window
where the cursor clicks the search field, types a query and opens the matching note, then the
features with check marks, and the logo with a call to action. 1920×1080 and 1080×1080,
32.5 seconds.

The app inside the browser is drawn in code (`NotelyApp.tsx`), not a screenshot, so it stays
sharp at any size and changes with the props: the notes, the search and the note it opens all
come from `props.json`. Typing and the result line up with the cursor's clicks: the click times
come from `cursorTimeline` in `@framekit/kit/core`.

**Components:** `BrowserFrame`, `AnimatedCursor`, `TypingInput`, `StaggerList`, `LogoReveal`,
`KineticHeadline`, `Enter`.

## Change it

| Prop                   | What it does                                                                |
| ---------------------- | --------------------------------------------------------------------------- |
| `brand`                | Name, URL (in the address bar and the button) and tagline under the logo.   |
| `hook`, `hookEmphasis` | The opening line and the words colored in it.                               |
| `notes`                | The notes in the sidebar: title, snippet, tag and the text shown when open. |
| `searchQuery`          | What gets typed; it must match a note (the schema checks).                  |
| `features`             | The checked list (2 to 5).                                                  |
| `cta`                  | The button text.                                                            |
| `accent`, `theme`      | Brand color and FrameKit preset.                                            |

To show your real product instead, pass a screenshot: `<BrowserFrame screenshot="..." />`, and
move the cursor's waypoints (`CURSOR` in `index.tsx`) onto your UI.

## Render

```bash
pnpm examples:render saas-launch              # 16:9
pnpm examples:render saas-launch --all-sizes  # and 1:1
```

## Open in Studio

`pnpm dev:studio`, then **Examples / product-demos / saas-launch-landscape** (or `-square`). The
`example` export in `index.tsx` is only for the FrameKit gallery. The
Product launch template (`/templates/product-launch` on the docs site) does a similar video with props only.
