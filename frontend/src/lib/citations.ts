import type { UIMessage } from "ai"

// Shapes of the data parts streamed by backend/app/chat/orchestrator.py.
export type Citation = {
  index: number
  chunkId: string
  quote: string
  ticker: string
  companyName: string | null
  filingType: string
  filingDate: string
  fiscalYear: number
  page: number | null
  pageEnd: number | null
  section: string | null
  sourceUrl: string
  excerpt: string
}

export type GroundingStatus = "answered" | "insufficient_evidence" | "out_of_scope"

export type RunStage = "planning" | "searching" | "reviewing" | "reading" | "verifying" | "revising"

export type RunStatus = { stage: RunStage; message: string }

export type ChatMessage = UIMessage<
  unknown,
  { citation: Citation; grounding: { status: GroundingStatus }; status: RunStatus }
>

export function messageText(message: ChatMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")
}

export function citationsOf(message: ChatMessage): Citation[] {
  return message.parts
    .flatMap((part) => (part.type === "data-citation" ? [part.data] : []))
    .sort((a, b) => a.index - b.index)
}

export function groundingOf(message: ChatMessage): GroundingStatus | null {
  const part = message.parts.find((p) => p.type === "data-grounding")
  return part?.type === "data-grounding" ? part.data.status : null
}

export function pagesLabel(citation: Citation): string | null {
  const { page, pageEnd } = citation
  if (page === null) return null
  return pageEnd !== null && pageEnd !== page ? `pp. ${page}–${pageEnd}` : `p. ${page}`
}

// "AAPL 10-K FY2024 · p. 32"
export function citationLabel(citation: Citation): string {
  const filing = `${citation.ticker} ${citation.filingType} FY${citation.fiscalYear}`
  const pages = pagesLabel(citation)
  return pages ? `${filing} · ${pages}` : filing
}

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" })

export function filedOn(citation: Citation): string {
  return DATE_FORMAT.format(new Date(citation.filingDate))
}

// Must match normalize() in backend/app/grounding/validator.py: the highlight
// should land on exactly the text the backend verified.
const NORMALIZE: Record<string, string> = {
  "‘": "'", "’": "'", "“": '"', "”": '"',
  "–": "-", "—": "-", "−": "-",
  " ": " ", "|": " ",
}
const ELLIPSIS = /\.\.\.|…/

type Normalized = { text: string; offsets: number[] }

// Normalized text plus, for each of its characters, the index it came from in the original.
function normalize(original: string): Normalized {
  let text = ""
  const offsets: number[] = []
  for (let i = 0; i < original.length; i++) {
    const char = (NORMALIZE[original[i]] ?? original[i]).toLowerCase()
    if (/\s/.test(char)) {
      if (text && !text.endsWith(" ")) {
        text += " "
        offsets.push(i)
      }
      continue
    }
    for (const c of char) {
      text += c
      offsets.push(i)
    }
  }
  if (text.endsWith(" ")) {
    text = text.slice(0, -1)
    offsets.pop()
  }
  return { text, offsets }
}

export type Range = { start: number; end: number }

// Where each ellipsis-separated piece of the quote sits in the excerpt; empty if
// any piece is missing, so the caller falls back to showing the quote on its own.
export function findQuote(excerpt: string, quote: string): Range[] {
  const content = normalize(excerpt)
  const ranges: Range[] = []
  for (const raw of quote.split(ELLIPSIS)) {
    const piece = normalize(raw).text
    if (!piece) continue
    const at = content.text.indexOf(piece)
    if (at === -1) return []
    const end = at + piece.length
    ranges.push({ start: content.offsets[at], end: content.offsets[end - 1] + 1 })
  }
  // Like the validator, pieces needn't appear in order; sort and drop overlaps for rendering.
  ranges.sort((a, b) => a.start - b.start)
  return ranges.filter((range, i) => i === 0 || range.start >= ranges[i - 1].end)
}
