import { MessageSquareOffIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"

import { ChatThread } from "@/components/chat/chat-thread"
import { StateMessage } from "@/components/feedback/state-message"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { listMessages } from "@/lib/chats"
import type { ChatMessage } from "@/lib/citations"
import { describeError, errorStatus, isAbortError } from "@/lib/errors"

type History =
  | { threadId: string; messages: ChatMessage[] }
  | { threadId: string; error: string }

function describeHistoryError(error: unknown): string {
  const status = errorStatus(error)
  // 403 (another user's thread), 404 and 422 (malformed id) all mean the same to the user.
  if (status === 403 || status === 404 || status === 422) {
    return "This conversation doesn't exist or isn't yours."
  }
  return describeError(error)
}

export function ThreadPage() {
  const { threadId } = useParams<"threadId">()
  // Set by the new-chat screen when it creates this thread.
  const question = (useLocation().state as { question?: string } | null)?.question
  const [history, setHistory] = useState<History | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listMessages(threadId!, controller.signal)
      .then((messages) => setHistory({ threadId: threadId!, messages }))
      .catch((err: unknown) => {
        if (isAbortError(err)) return
        setHistory({ threadId: threadId!, error: describeHistoryError(err) })
      })
    return () => controller.abort()
  }, [threadId])

  // Tagging the result with its thread means switching threads shows the skeleton
  // until the new history arrives, without resetting state inside the effect.
  if (!history || history.threadId !== threadId) {
    return (
      <div className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-6">
        <Skeleton className="h-10 w-2/3 justify-self-end rounded-2xl" />
        <Skeleton className="h-24" />
      </div>
    )
  }

  if ("error" in history) {
    return (
      <StateMessage icon={MessageSquareOffIcon} title="Can't open this conversation" description={history.error}>
        <Button variant="outline" size="sm" asChild>
          <Link to="/chats">Start a new chat</Link>
        </Button>
      </StateMessage>
    )
  }

  // `key` gives each thread a fresh useChat instance seeded with its own history.
  return (
    <ChatThread
      key={threadId}
      threadId={threadId!}
      initialMessages={history.messages}
      initialQuestion={question}
    />
  )
}
