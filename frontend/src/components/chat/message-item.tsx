import { AssistantMessage } from "@/components/chat/assistant-message"
import { Message, MessageContent } from "@/components/ui/message"
import type { Run } from "@/hooks/use-runs"
import { type ChatMessage, type Citation, messageText } from "@/lib/citations"

type Props = {
  message: ChatMessage
  run: Run | undefined
  onSelectCitation: (citation: Citation) => void
  onRetry?: () => void
}

export function MessageItem({ message, run, onSelectCitation, onRetry }: Props) {
  if (message.role === "user") {
    return (
      <Message className="justify-end">
        <MessageContent className="max-w-[80%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap">
          {messageText(message)}
        </MessageContent>
      </Message>
    )
  }
  // The stream opens the assistant message before any content; RunStatus covers that gap.
  if (message.parts.length === 0 && !run) return null
  return (
    <AssistantMessage
      message={message}
      run={run}
      onSelectCitation={onSelectCitation}
      onRetry={onRetry}
    />
  )
}
