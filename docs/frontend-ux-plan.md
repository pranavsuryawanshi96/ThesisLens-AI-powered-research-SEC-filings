# Frontend UX plan — chat app polish & design system

Goal: a black-and-white shadcn UI that looks deliberate and "just works" — collapsible sidebar, conversation history, user menu, a clear chat loop with citations, and honest waiting states — built from a small set of reused components instead of one-off markup.

Constraints: shadcn primitives (added via `pnpm dlx shadcn@latest add`), Tailwind tokens from `src/index.css`, no new state libraries (see [frontend/AGENTS.md](../frontend/AGENTS.md)).

**Decisions (2026-12-29):**
- **Chat primitives: [prompt-kit](https://prompt-kit.com)** (shadcn registry, copied into `src/components/ui/`): `chat-container`, `message`, `prompt-input`, `scroll-button`, `prompt-suggestion`, `loader`. Its `markdown`/`code-block` (shiki, marked) were removed — answers render through our own `chat/answer-markdown.tsx`, which turns `[n]` into citation markers.
- **Theme: light-only, strict monochrome** — neutral greys, near-black text, white surfaces. No dark mode toggle, no `next-themes`. `destructive` red is the only colour, and only for errors.

---

## 1. What good chat apps do (research summary)

| Area | Expected pattern |
| --- | --- |
| Shell | Collapsible sidebar (offcanvas on mobile, toggle + `Ctrl/Cmd+B` on desktop), slim header with sidebar trigger and the current chat title. |
| History | Grouped by recency (Today / Yesterday / Previous 7 days / Older), auto-titled, renamable, deletable, searchable once the list grows. Users assume history is lost if it isn't visible. |
| Account | Sticky sidebar footer: avatar + email, dropdown with theme and sign out. |
| New chat | Opens a blank composer immediately; the thread is created on first send so empty "New chat" rows don't pile up. |
| Waiting | Named tool steps ("Searching filings…", "Reading passage…") instead of a bare spinner; something visible within ~1s; always a Stop button. |
| Answer | Readable prose column (~48rem), inline numbered citation markers, a sources row, and an action row (copy, retry). |
| Citations | Numbered inline marker → hover card preview (click fallback for touch) → full passage panel. Hover-only fails on touch. |
| Scrolling | Follow the stream only while the user is at the bottom; if they scroll up to read, stop following and show a "scroll to bottom" button. |
| Errors | Inline alert with a recovery action (Retry), never a dead end. |
| Composer | Auto-growing textarea, Enter to send / Shift+Enter newline, icon send/stop button inside one bordered box, refocus after send, short disclaimer under it. |

---

## 2. What we have today

Already good — keep:

- Streaming chat via AI SDK, Stop, Retry on error ([chat-thread.tsx](../frontend/src/components/chat/chat-thread.tsx)).
- Named live progress steps + elapsed timer, collapsed run summary afterwards ([run-status.tsx](../frontend/src/components/chat/run-status.tsx), [run-summary.tsx](../frontend/src/components/chat/run-summary.tsx)).
- Inline citation markers, sources chips, source passage sheet with prev/next and highlighted quote ([source-panel.tsx](../frontend/src/components/chat/source-panel.tsx)).
- Grounding notices (insufficient evidence / out of scope), example questions, skeleton while history loads.
- Enter/Shift+Enter and IME handling in the composer.

## 3. Gap analysis

| # | Gap | Where | Fix |
| --- | --- | --- | --- |
| G1 | Sidebar is a fixed `w-64` `<aside>`: can't collapse, breaks on mobile. | [thread-sidebar.tsx](../frontend/src/components/chat/thread-sidebar.tsx), [chat-layout.tsx](../frontend/src/pages/chat/chat-layout.tsx) | shadcn `Sidebar` (`collapsible="offcanvas"`) + `SidebarProvider` + `SidebarTrigger`. |
| G2 | No header — no way to see which chat you're in or to toggle the sidebar. | layout | `AppHeader`: trigger, separator, thread title. |
| G3 | Footer is bare email + "Sign out" text button. | sidebar | `NavUser`: `Avatar` initials + email in a `DropdownMenu` (theme toggle, sign out). |
| G4 | History is one flat list; no grouping, rename, delete or search. | sidebar, [chats.ts](../frontend/src/lib/chats.ts) | Group by `updatedAt`; per-row `DropdownMenu` (Rename, Delete with `AlertDialog`); filter input. **Needs backend:** `PATCH /chat/threads/{id}` and `DELETE /chat/threads/{id}` (only list/create/messages/stream exist in [backend/app/api/chat.py](../backend/app/api/chat.py)). |
| G5 | "New chat" creates a DB thread on every click → empty "New chat" rows. | chat-layout, [chats-page.tsx](../frontend/src/pages/chat/chats-page.tsx) | `/chats` shows the composer + example questions directly; create the thread on first send, then navigate. |
| G6 | Landing page duplicates the empty state (chats-page text + ExampleQuestions inside a thread). | chats-page, [example-questions.tsx](../frontend/src/components/chat/example-questions.tsx) | One `ChatEmptyState` used in both places. |
| G7 | Auto-scroll forces to bottom on every delta, even while the user reads earlier answers. | [message-list.tsx](../frontend/src/components/chat/message-list.tsx) | `useStickToBottom` hook (~25 lines, IntersectionObserver on the end sentinel) + floating "scroll to bottom" button. |
| G8 | Composer is a bare textarea + text buttons; textarea doesn't grow with content. | [chat-input.tsx](../frontend/src/components/chat/chat-input.tsx) | `Composer`: bordered box, `field-sizing-content` textarea, icon `ArrowUp`/`Square` button, refocus after send, disclaimer "Answers come only from the 10-K filings. Verify sources." |
| G9 | No actions on answers. | [assistant-message.tsx](../frontend/src/components/chat/assistant-message.tsx) | `MessageActions`: Copy (with toast), Retry on the last answer. |
| G10 | Citation previews use `Tooltip` — not meant for rich content, invisible on touch. Marker and chip duplicate the same tooltip wiring. | [citation-marker.tsx](../frontend/src/components/chat/citation-marker.tsx), [citation-chip.tsx](../frontend/src/components/chat/citation-chip.tsx) | One `CitationPreview` (`HoverCard`) wrapping both; click still opens the panel. |
| G11 | Hand-rolled boxes for error banner, grounding notices; amber colour breaks black-and-white. | chat-thread, [grounding-notice.tsx](../frontend/src/components/chat/grounding-notice.tsx) | shadcn `Alert` (default / destructive) everywhere. |
| G12 | Empty/error screens are ad-hoc text (thread not found, no threads, landing). | thread-page, sidebar, chats-page | shadcn `Empty` component for all of them. |
| G13 | The same focus-ring/hover class strings are copy-pasted across chips, markers and example cards. | several | Use `Button`/`Badge` variants instead of raw `<button className=…>`. |
| G14 | No toasts for background actions (copy, rename, delete failures). | — | shadcn `Sonner`. |
| G15 | Amber/emerald accents in run steps and notices break monochrome. | run-steps, grounding-notice | Neutral icons; `Alert` default variant. (Dark mode dropped by decision.) |

---

## 4. Design system

### 4.1 Primitives to add (shadcn)

shadcn: `sidebar` (brings `separator`, `sheet`, `skeleton`, `tooltip`, `input`, `use-mobile`), `dropdown-menu`, `avatar`, `alert`, `alert-dialog`, `badge`, `hover-card`, `empty`, `sonner`, `kbd`.

prompt-kit: `chat-container` (uses `use-stick-to-bottom`), `message`, `prompt-input`, `scroll-button`, `prompt-suggestion`, `loader`.

### 4.2 Rules

- Pages compose app components; app components compose `components/ui/*`. No raw `<button>`/styled `<div>` where a primitive exists.
- Colours only via tokens (`foreground`, `muted-foreground`, `border`, `primary`, `destructive`). No `amber-*`, `blue-*`.
- Spacing scale: `gap-1.5` inside controls, `gap-3` inside a message, `gap-6` between messages. Content width `max-w-3xl` for both messages and composer.
- Icons: lucide, `size-4` (UI) / `size-3.5` (inline meta).
- Copy tone: short, sentence case, ellipsis `…` for in-progress.

### 4.3 Reusable app components

```text
src/components/
├── ui/                        # shadcn + prompt-kit primitives (generated; don't restyle per use)
├── layout/
│   ├── app-sidebar.tsx        # Sidebar shell: brand, New chat, ThreadList, NavUser
│   ├── app-header.tsx         # SidebarTrigger + current chat title
│   ├── nav-user.tsx           # Avatar + DropdownMenu (sign out)
│   └── thread-list.tsx        # grouped by recency + search; rename/delete menu comes in step 4
├── chat/
│   ├── chat-empty-state.tsx   # StateMessage + PromptSuggestion examples (new chat + empty thread)
│   ├── composer.tsx           # PromptInput: autosize, Enter to send, Send/Stop icon button
│   ├── message-list.tsx       # ChatContainer (stick-to-bottom) + ScrollButton
│   ├── message-item.tsx       # user bubble (MessageContent) | AssistantMessage
│   ├── assistant-message.tsx  # answer, sources, MessageActions (Copy, Ask again)
│   ├── citation-preview.tsx   # HoverCard shared by marker + chip
│   ├── citation-marker.tsx / citation-chip.tsx (Badge)
│   ├── run-status.tsx         # TextShimmerLoader with the current step + timer
│   ├── run-summary.tsx / run-steps.tsx / answer-markdown.tsx / source-panel.tsx
│   └── grounding-notice.tsx   # Alert
└── feedback/
    ├── state-message.tsx      # Empty wrapper: icon, title, description, actions
    └── inline-error.tsx       # Alert destructive + Retry
```

Citation components stay in `chat/` rather than a separate folder: they're only used there.

---

## 5. Implementation plan

Each step is shippable on its own; verify with `pnpm tsc --noEmit`, `pnpm lint` and a browser pass.

**Step 1 — Foundations** ✅
- [x] Add primitives from 4.1 (shadcn + prompt-kit; removed prompt-kit `markdown`/`code-block`, `shiki`, `marked`, `remark-breaks`, `next-themes`).
- [x] `<Toaster />` in `App.tsx`; `shimmer` keyframes in `index.css`.
- [x] `feedback/state-message.tsx`, `feedback/inline-error.tsx`.

**Step 2 — App shell (G1, G2)** ✅
- [x] `layout/app-sidebar.tsx` with `SidebarHeader` (brand + New chat), `SidebarContent`, `SidebarFooter`, `SidebarRail`.
- [x] `chat-layout.tsx` → `SidebarProvider` + `AppSidebar` + `SidebarInset` + `AppHeader`.
- [x] Header shows current thread title ("New chat" on landing).

**Step 3 — Account menu (G3, G15)** ✅
- [x] `nav-user.tsx` (initials avatar, email, Sign out).
- [x] Monochrome pass: run-step icons, grounding notices.

**Step 4 — Conversation history (G4, G5)**
- [ ] Backend: `PATCH /chat/threads/{id}` `{title}` and `DELETE /chat/threads/{id}` (owner-only, 403 otherwise; cascade messages + citations) + tests. **Waiting for approval — deletes data.**
- [x] `layout/thread-list.tsx`: group by recency, search input, skeleton, empty state.
- [ ] Per-row actions menu: rename inline, delete via `AlertDialog`, toast on failure; deleting the open chat navigates to `/chats`.
- [x] Lazy thread creation: `/chats` renders the composer; first send → `createThread()` → navigate with the question in router state → `ChatThread` sends it once.

**Step 5 — Conversation view (G6–G9, G11, G12)** ✅
- [x] `chat-empty-state.tsx` replaces the chats-page text and `ExampleQuestions`.
- [x] Messages on prompt-kit `Message`; `MessageActions` with Copy (answer + sources) and Ask again on the latest answer.
- [x] prompt-kit `ChatContainer` (stick-to-bottom) + `ScrollButton`.
- [x] `composer.tsx` (prompt-kit `PromptInput`) replaces `chat-input.tsx`.
- [x] Error banner and grounding notices → `Alert`; thread-not-found → `StateMessage`.

**Step 6 — Citations (G10, G13)** ✅
- [x] `chat/citation-preview.tsx` (HoverCard: filing details + quote; click opens the panel).
- [x] Marker and chip use it; chip is a `Badge`-styled button.

**Step 7 — Pass & polish**
- [x] `Ctrl/Cmd+B` toggles the sidebar (built into shadcn `Sidebar`); `Esc` closes the source panel (Sheet).
- [ ] Browser pass: desktop + mobile width (sidebar offcanvas, sheet full-width, composer visible).
- [x] Removed `chat-input.tsx`, `example-questions.tsx`, `thread-sidebar.tsx`.
- [ ] Update [todo.md](todo.md).

## 6. Out of scope (for now)

Message editing/branching, file uploads, model picker, sharing chats, resizable side-by-side source panel (the Sheet is fine at this stage), dark mode.

---

## Sources

- [AI Chat UI Best Practices for 2026 — thefrontkit](https://thefrontkit.com/blogs/ai-chat-ui-best-practices)
- [AI chat interface UI design and the states users never see — Setproduct](https://www.setproduct.com/blog/ai-chat-interface-ui-design)
- [Generative AI chat pattern — Cloudscape Design System](https://cloudscape.design/patterns/genai/generative-AI-chat/)
- [How to build a chatbot UI — Lovable](https://lovable.dev/guides/how-to-build-a-chatbot-ui)
- [Not All Transparency Is Equal: source presentation in conversational search — arXiv](https://arxiv.org/html/2512.12207)
- [Presentation of references in LLM conversational systems — arXiv](https://arxiv.org/pdf/2604.15326)
- [LLM Kit Citation — Telerik KendoReact](https://www.telerik.com/kendo-react-ui/components/conversationalui/llm-kit/citation)
- [Sidebar — shadcn/ui](https://ui.shadcn.com/docs/components/radix/sidebar)
- [AI Elements — shadcn/ui](https://ui.shadcn.com/docs/ai-elements)
