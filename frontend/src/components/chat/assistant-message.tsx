import { CheckIcon, CopyIcon, RotateCcwIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { AnswerMarkdown } from "@/components/chat/answer-markdown"
import { CitationChip } from "@/components/chat/citation-chip"
import { GroundingNotice } from "@/components/chat/grounding-notice"
import { RunSummary } from "@/components/chat/run-summary"
import { Button } from "@/components/ui/button"
import { Message, MessageAction, MessageActions } from "@/components/ui/message"
import type { Run } from "@/hooks/use-runs"
import {
  type ChatMessage,
  type Citation,
  citationLabel,
  citationsOf,
  groundingOf,
  messageText,
} from "@/lib/citations"

type Props = {
  message: ChatMessage
  // Only for turns run in this session; stored history has no status steps.
  run: Run | undefined
  onSelectCitation: (citation: Citation) => void
  // Set only on the latest answer when no turn is running.
  onRetry?: () => void
}

// Answer text plus its numbered sources, so a pasted answer stays verifiable.
function copyText(text: string, citations: Citation[]): string {
  if (citations.length === 0) return text
  const sources = citations.map((c) => `[${c.index}] ${citationLabel(c)} — ${c.sourceUrl}`)
  return `${text}\n\nSources:\n${sources.join("\n")}`
}

export function AssistantMessage({ message, run, onSelectCitation, onRetry }: Props) {
  const [copied, setCopied] = useState(false)
  const text = messageText(message)
  const citations = citationsOf(message)

  async function copy() {
    try {
      await navigator.clipboard.writeText(copyText(text, citations))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Couldn't copy to the clipboard.")
    }
  }

  return (
    <Message className="group flex-col gap-3">
      {run && <RunSummary run={run} />}
      <GroundingNotice status={groundingOf(message)} />
      {text && <AnswerMarkdown text={text} citations={citations} onSelect={onSelectCitation} />}
      {citations.length > 0 && (
        <section aria-label="Sources" className="grid gap-1.5">
          <h3 className="text-xs font-medium text-muted-foreground">Sources</h3>
          <div className="flex flex-wrap gap-1.5">
            {citations.map((citation) => (
              <CitationChip key={citation.index} citation={citation} onSelect={onSelectCitation} />
            ))}
          </div>
        </section>
      )}
      {text && (
        <MessageActions className="-ml-1.5 gap-0">
          <MessageAction tooltip={copied ? "Copied" : "Copy answer and sources"}>
            <Button variant="ghost" size="icon" className="size-7" onClick={copy} aria-label="Copy">
              {copied ? <CheckIcon /> : <CopyIcon />}
            </Button>
          </MessageAction>
          {onRetry && (
            <MessageAction tooltip="Ask again">
              <Button variant="ghost" size="icon" className="size-7" onClick={onRetry} aria-label="Retry">
                <RotateCcwIcon />
              </Button>
            </MessageAction>
          )}
        </MessageActions>
      )}
    </Message>
  )
}
