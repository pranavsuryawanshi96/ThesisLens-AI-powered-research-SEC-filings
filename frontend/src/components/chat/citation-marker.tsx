import { CitationPreview } from "@/components/chat/citation-preview"
import type { Citation } from "@/lib/citations"

type Props = {
  citation: Citation
  onSelect: (citation: Citation) => void
}

// The inline [n] in an answer; opens the cited passage.
export function CitationMarker({ citation, onSelect }: Props) {
  return (
    <CitationPreview citation={citation}>
      <button
        type="button"
        onClick={() => onSelect(citation)}
        aria-label={`Source ${citation.index}: ${citation.ticker} ${citation.filingType} FY${citation.fiscalYear}`}
        className="mx-0.5 inline-flex h-4.5 min-w-4.5 -translate-y-0.5 items-center justify-center rounded bg-muted px-1 align-baseline text-[0.7rem] font-medium text-foreground tabular-nums hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {citation.index}
      </button>
    </CitationPreview>
  )
}
