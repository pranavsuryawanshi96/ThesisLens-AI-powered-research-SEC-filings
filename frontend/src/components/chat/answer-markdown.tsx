import { useMemo } from "react"
import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

import { CitationMarker } from "@/components/chat/citation-marker"
import type { Citation } from "@/lib/citations"

// "[1]" or "[1, 3]", as in backend/app/grounding/validator.py; not "[1](…)", already a link.
const MARKER = /\[(\d+(?:\s*,\s*\d+)*)\](?!\()/g
const CITE_HREF = /^#cite-(\d+)$/

// Markers become "#cite-n" links so the Markdown parser hands them to `a` below.
function linkMarkers(text: string): string {
  return text.replace(MARKER, (_, group: string) =>
    group
      .split(",")
      .map((n) => `[${n.trim()}](#cite-${n.trim()})`)
      .join(""),
  )
}

type Props = {
  text: string
  citations: Citation[]
  onSelect: (citation: Citation) => void
}

export function AnswerMarkdown({ text, citations, onSelect }: Props) {
  const components = useMemo<Components>(() => {
    const byIndex = new Map(citations.map((c) => [c.index, c]))
    return {
      a: ({ href, children }) => {
        const cite = href?.match(CITE_HREF)
        if (cite) {
          const citation = byIndex.get(Number(cite[1]))
          return citation ? (
            <CitationMarker citation={citation} onSelect={onSelect} />
          ) : (
            <span className="text-muted-foreground">[{children}]</span>
          )
        }
        return (
          <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            {children}
          </a>
        )
      },
      table: ({ children }) => (
        <div className="my-3 overflow-x-auto rounded-md border">
          <table className="w-full border-collapse text-xs">{children}</table>
        </div>
      ),
    }
  }, [citations, onSelect])

  return (
    <div className="text-sm leading-relaxed [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:text-base [&_h1]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:font-semibold [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_td]:border-t [&_td]:px-2 [&_td]:py-1.5 [&_th]:bg-muted/50 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-medium [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {linkMarkers(text)}
      </Markdown>
    </div>
  )
}
