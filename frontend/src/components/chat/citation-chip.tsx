import { FileTextIcon } from "lucide-react"

import { CitationPreview } from "@/components/chat/citation-preview"
import { Badge } from "@/components/ui/badge"
import { type Citation, citationLabel } from "@/lib/citations"

type Props = {
  citation: Citation
  onSelect: (citation: Citation) => void
}

// One entry in the sources list under an answer: "1 AAPL 10-K FY2024 · p. 32".
export function CitationChip({ citation, onSelect }: Props) {
  return (
    <CitationPreview citation={citation}>
      <Badge asChild variant="outline" className="h-6 max-w-full cursor-pointer gap-1.5 rounded-md font-normal hover:bg-muted">
        <button type="button" onClick={() => onSelect(citation)}>
          <span className="font-medium tabular-nums">{citation.index}</span>
          <FileTextIcon className="text-muted-foreground" />
          <span className="truncate">{citationLabel(citation)}</span>
        </button>
      </Badge>
    </CitationPreview>
  )
}
