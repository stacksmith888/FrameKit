# AI assistant demo

A demo of a fictional analytics product's assistant, Copperleaf Assist: a dashboard next to a
chat where the questions pop in and the answers stream word by word, then the same from a
terminal, then an end card. 1920×1080, 30 seconds.

No AI runs: the conversation and the terminal session are scripted in `props.json`, and the
dashboard numbers are sample data (labeled in the video). Keep demos like this honest: show
answers your product really gives.

**Components:** `DashboardMockup` (with `LineChart` and `BarChart` panels), `ChatConversation`,
`TerminalTyper`, `KineticHeadline`, `TitleCard`, `Enter`.

## Change it

| Prop        | What it does                                                                      |
| ----------- | --------------------------------------------------------------------------------- |
| `product`   | Name, assistant name and URL.                                                     |
| `hook`      | The opening line.                                                                 |
| `dashboard` | `title` (the data label in the corner), metric tiles, the line and bar panels.    |
| `messages`  | The chat: `user` turns pop in, `assistant` turns stream.                          |
| `terminal`  | The heading and the commands with their output lines (`✓` lines show as success). |
| `outro`     | The end card's line.                                                              |

## Render

```bash
pnpm examples:render ai-assistant-demo
```

## Open in Studio

`pnpm dev:studio`, then **Examples / product-demos / ai-assistant-demo-landscape**. The `example`
export in `index.tsx` is only for the FrameKit gallery. The
AI product demo template (`/templates/ai-product-demo` on the docs site) does a similar video with props only.
