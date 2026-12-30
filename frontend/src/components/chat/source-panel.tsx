import { ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon } from "lucide-react"
import type { KeyboardEvent } from "react"

import { CitationDetails } from "@/components/chat/citation-details"
import { HighlightedExcerpt } from "@/components/chat/highlighted-excerpt"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { Citation } from "@/lib/citations"

type Props = {
  // The selected citation and its siblings from the same answer, for prev/next.
  citation: Citation | null
  citations: Citation[]
  onSelect: (citation: Citation) => void
  onClose: () => void
}

export function SourcePanel({ citation, citations, onSelect, onClose }: Props) {
  const position = citation ? citations.findIndex((c) => c.index === citation.index) : -1
  const previous = position > 0 ? citations[position - 1] : null
  const next = position >= 0 && position < citations.length - 1 ? citations[position + 1] : null

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft" && previous) onSelect(previous)
    if (event.key === "ArrowRight" && next) onSelect(next)
  }

  return (
    <Sheet open={citation !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        onKeyDown={handleKeyDown}
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {citation && (
          <>
            <SheetHeader className="border-b pr-12">
              <SheetTitle>Source {citation.index}</SheetTitle>
              <SheetDescription asChild>
                <div>
                  <CitationDetails citation={citation} />
                </div>
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <HighlightedExcerpt
                key={citation.chunkId + citation.index}
                excerpt={citation.excerpt}
                quote={citation.quote}
              />
            </div>
            <SheetFooter className="flex-row items-center border-t">
              <Button
                variant="outline"
                size="sm"
                disabled={!previous}
                onClick={() => previous && onSelect(previous)}
              >
                <ChevronLeftIcon />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!next}
                onClick={() => next && onSelect(next)}
              >
                Next
                <ChevronRightIcon />
              </Button>
              <Button variant="ghost" size="sm" className="ml-auto" asChild>
                <a href={citation.sourceUrl} target="_blank" rel="noreferrer">
                  Open filing on SEC.gov
                  <ExternalLinkIcon />
                </a>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
