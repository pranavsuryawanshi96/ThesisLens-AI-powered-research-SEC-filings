import { type ReactNode, useEffect, useMemo, useRef } from "react"

import { findQuote } from "@/lib/citations"

type Props = {
  excerpt: string
  quote: string
}

// The full chunk text with the cited quote marked, scrolled so the quote is in view.
export function HighlightedExcerpt({ excerpt, quote }: Props) {
  const ranges = useMemo(() => findQuote(excerpt, quote), [excerpt, quote])
  const firstMark = useRef<HTMLElement>(null)

  useEffect(() => {
    firstMark.current?.scrollIntoView({ block: "center" })
  }, [ranges])

  const segments: ReactNode[] = []
  let cursor = 0
  ranges.forEach((range, i) => {
    segments.push(excerpt.slice(cursor, range.start))
    segments.push(
      <mark
        key={range.start}
        ref={i === 0 ? firstMark : undefined}
        className="rounded-sm bg-amber-200/80 px-0.5 text-foreground dark:bg-amber-500/40"
      >
        {excerpt.slice(range.start, range.end)}
      </mark>,
    )
    cursor = range.end
  })
  segments.push(excerpt.slice(cursor))

  return (
    <div className="grid gap-3">
      {ranges.length === 0 && (
        // Verified server-side, so this is a display mismatch, not a bad citation.
        <blockquote className="border-l-2 border-amber-500 pl-3 text-sm">“{quote}”</blockquote>
      )}
      <p className="font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
        {segments}
      </p>
    </div>
  )
}
