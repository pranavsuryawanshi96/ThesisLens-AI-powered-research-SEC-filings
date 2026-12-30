import { ChatEmptyState } from "@/components/chat/chat-empty-state"
import { MessageItem } from "@/components/chat/message-item"
import { RunStatus } from "@/components/chat/run-status"
import { ChatContainerContent, ChatContainerRoot } from "@/components/ui/chat-container"
import { ScrollButton } from "@/components/ui/scroll-button"
import type { Run } from "@/hooks/use-runs"
import type { ChatMessage, Citation } from "@/lib/citations"

type Props = {
  messages: ChatMessage[]
  // The in-flight turn, until its answer starts streaming.
  liveRun: Run | null
  runs: Record<string, Run>
  busy: boolean
  onSelectCitation: (messageId: string, citation: Citation) => void
  onAsk: (question: string) => void
  onRetry: () => void
}

// Follows the stream only while the reader is at the bottom; scrolling up to
// read an earlier answer stops that and shows the jump-to-latest button.
export function MessageList({ messages, liveRun, runs, busy, onSelectCitation, onAsk, onRetry }: Props) {
  const lastId = messages.at(-1)?.id

  return (
    <ChatContainerRoot className="relative min-h-0 flex-1">
      <ChatContainerContent className="mx-auto max-w-3xl gap-6 px-4 py-6">
        {messages.length === 0 && !liveRun && <ChatEmptyState onPick={onAsk} disabled={busy} />}
        {messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            run={runs[message.id]}
            onSelectCitation={(citation) => onSelectCitation(message.id, citation)}
            onRetry={message.id === lastId && !busy ? onRetry : undefined}
          />
        ))}
        {liveRun && <RunStatus run={liveRun} />}
      </ChatContainerContent>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <ScrollButton className="pointer-events-auto shadow-sm" aria-label="Scroll to latest" />
      </div>
    </ChatContainerRoot>
  )
}
