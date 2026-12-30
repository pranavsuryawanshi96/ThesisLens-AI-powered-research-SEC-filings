import type { ReactNode } from "react"

import { CitationDetails } from "@/components/chat/citation-details"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import type { Citation } from "@/lib/citations"

// Hover preview shared by the inline [n] marker and the sources chips. Clicking
// the trigger opens the full passage, so touch devices lose nothing.
export function CitationPreview({ citation, children }: { citation: Citation; children: ReactNode }) {
  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent className="grid w-80 gap-2 text-xs">
        <CitationDetails citation={citation} />
        <blockquote className="line-clamp-4 border-l-2 pl-2 text-muted-foreground">
          {citation.quote}
        </blockquote>
        <span className="text-muted-foreground">Click to open the source passage.</span>
      </HoverCardContent>
    </HoverCard>
  )
}
