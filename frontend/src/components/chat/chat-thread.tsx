import { useChat } from "@ai-sdk/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"

import { Composer } from "@/components/chat/composer"
import { MessageList } from "@/components/chat/message-list"
import { SourcePanel } from "@/components/chat/source-panel"
import { InlineError } from "@/components/feedback/inline-error"
import { useRuns } from "@/hooks/use-runs"
import { useThreads } from "@/hooks/use-threads"
import { chatTransport } from "@/lib/chat-transport"
import { type ChatMessage, type Citation, citationsOf, messageText } from "@/lib/citations"
import { describeError } from "@/lib/errors"

type Props = {
  threadId: string
  initialMessages: ChatMessage[]
  // Set when the thread was just created from the new-chat screen.
  initialQuestion?: string
}

type Selection = { messageId: string; index: number }

// Seeded with stored history; from then on the AI SDK owns the in-flight UI state.
export function ChatThread({ threadId, initialMessages, initialQuestion }: Props) {
  const navigate = useNavigate()
  const { refreshThreads } = useThreads()
  // The run callbacks are stable, so the ones useChat captures on first render stay valid.
  const { live, byMessage, start, addStep, finish } = useRuns()
  const [selection, setSelection] = useState<Selection | null>(null)
  const { messages, sendMessage, status, error, stop, regenerate } = useChat<ChatMessage>({
    id: threadId,
    messages: initialMessages,
    transport: chatTransport,
    onData: (part) => {
      if (part.type === "data-status" && part.id) addStep({ id: part.id, ...part.data })
    },
    onFinish: ({ message, isAbort, isDisconnect, isError }) => {
      finish(message.id)
      // A completed turn renames the thread and bumps it to the top of the sidebar.
      if (!isAbort && !isDisconnect && !isError) void refreshThreads()
    },
  })

  const busy = status === "submitted" || status === "streaming"
  const last = messages.at(-1)
  const answering = last?.role === "assistant" && messageText(last) !== ""

  const ask = useCallback(
    (text: string) => {
      start()
      void sendMessage({ text })
    },
    [start, sendMessage],
  )

  function retry() {
    start()
    void regenerate()
  }

  // Send the question that created this thread exactly once (StrictMode runs
  // effects twice), then drop it from history so a reload doesn't resend it.
  const sentInitial = useRef(false)
  useEffect(() => {
    if (!initialQuestion || sentInitial.current || initialMessages.length > 0) return
    sentInitial.current = true
    ask(initialQuestion)
    navigate(".", { replace: true, state: null })
  }, [initialQuestion, initialMessages.length, ask, navigate])

  const selectedMessage = selection ? messages.find((m) => m.id === selection.messageId) : undefined
  const siblings = selectedMessage ? citationsOf(selectedMessage) : []
  const selected = siblings.find((c) => c.index === selection?.index) ?? null

  const selectCitation = useCallback(
    (messageId: string, citation: Citation) => setSelection({ messageId, index: citation.index }),
    [],
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MessageList
        messages={messages}
        liveRun={busy && !answering ? live : null}
        runs={byMessage}
        busy={busy}
        onSelectCitation={selectCitation}
        onAsk={ask}
        onRetry={retry}
      />
      {error && !busy && (
        <div className="mx-auto w-full max-w-3xl px-4 pb-3">
          <InlineError message={describeError(error)} onRetry={retry} />
        </div>
      )}
      <Composer busy={busy} onSend={ask} onStop={stop} />
      <SourcePanel
        citation={selected}
        citations={siblings}
        onSelect={(citation) => selection && selectCitation(selection.messageId, citation)}
        onClose={() => setSelection(null)}
      />
    </div>
  )
}
