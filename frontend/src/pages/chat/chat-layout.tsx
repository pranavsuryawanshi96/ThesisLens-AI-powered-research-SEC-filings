import { useCallback, useEffect, useMemo, useState } from "react"
import { Outlet, useMatch, useNavigate } from "react-router-dom"

import { AppHeader } from "@/components/layout/app-header"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { ThreadsContext } from "@/hooks/use-threads"
import { createThread, listThreads, type Thread } from "@/lib/chats"
import { describeError } from "@/lib/errors"

export function ChatLayout() {
  const navigate = useNavigate()
  // The layout sits above the :threadId route, so useParams can't see it.
  const activeId = useMatch("/chats/:threadId")?.params.threadId
  const [threads, setThreads] = useState<Thread[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refreshThreads = useCallback(async () => {
    try {
      setThreads(await listThreads())
      setError(null)
    } catch (err) {
      setError(describeError(err))
    }
  }, [])

  // A thread is only created once there's a question for it, so "New chat"
  // never leaves empty rows behind. The thread page sends the question.
  const askInNewThread = useCallback(
    async (question: string) => {
      const thread = await createThread()
      setThreads((current) => [thread, ...(current ?? [])])
      navigate(`/chats/${thread.id}`, { state: { question } })
    },
    [navigate],
  )

  useEffect(() => {
    listThreads()
      .then(setThreads)
      .catch((err: unknown) => setError(describeError(err)))
  }, [])

  const context = useMemo<ThreadsContext>(
    () => ({ refreshThreads, askInNewThread }),
    [refreshThreads, askInNewThread],
  )

  const active = threads?.find((t) => t.id === activeId)
  const title = activeId ? (active?.title ?? "New chat") : "New chat"

  return (
    <SidebarProvider>
      <AppSidebar threads={threads} error={error} activeId={activeId} />
      <SidebarInset className="h-svh overflow-hidden">
        <AppHeader title={title} />
        <Outlet context={context} />
      </SidebarInset>
    </SidebarProvider>
  )
}
