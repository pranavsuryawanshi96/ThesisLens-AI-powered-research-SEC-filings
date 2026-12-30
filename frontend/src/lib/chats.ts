import { api } from "@/lib/api"
import type { ChatMessage } from "@/lib/citations"

export type Thread = {
  id: string
  title: string | null
  createdAt: string
  updatedAt: string
}

export function listThreads(): Promise<Thread[]> {
  return api.get<Thread[]>("/chat/threads")
}

export function createThread(): Promise<Thread> {
  return api.post<Thread>("/chat/threads")
}

// Stored messages are AI SDK UIMessages, citation parts included, so they seed useChat as-is.
export function listMessages(threadId: string, signal?: AbortSignal): Promise<ChatMessage[]> {
  return api.get<ChatMessage[]>(`/chat/threads/${threadId}/messages`, { signal })
}
