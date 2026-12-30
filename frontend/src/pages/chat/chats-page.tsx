import { useState } from "react"

import { ChatEmptyState } from "@/components/chat/chat-empty-state"
import { Composer } from "@/components/chat/composer"
import { InlineError } from "@/components/feedback/inline-error"
import { useThreads } from "@/hooks/use-threads"
import { describeError } from "@/lib/errors"

// The new-chat screen: nothing is stored until the first question is sent.
export function ChatsPage() {
  const { askInNewThread } = useThreads()
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function ask(question: string) {
    setCreating(true)
    setError(null)
    try {
      await askInNewThread(question)
    } catch (err) {
      setError(describeError(err))
      setCreating(false)
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto">
        <ChatEmptyState onPick={(q) => void ask(q)} disabled={creating} />
      </div>
      {error && (
        <div className="mx-auto w-full max-w-3xl px-4 pb-3">
          <InlineError message={error} />
        </div>
      )}
      <Composer busy={creating} onSend={(q) => void ask(q)} />
    </div>
  )
}
