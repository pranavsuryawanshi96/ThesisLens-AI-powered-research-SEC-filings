import { DefaultChatTransport } from "ai"

import { expireSession, getAccessToken } from "@/lib/api"
import { env } from "@/lib/env"
import type { ChatMessage } from "@/lib/citations"

// The stream can't go through the `api` client (it buffers the whole body), so the
// AI SDK transport does the fetch and we supply the same bearer token.
export const chatTransport = new DefaultChatTransport<ChatMessage>({
  api: `${env.apiBaseUrl}/chat/stream`,
  headers: async (): Promise<Record<string, string>> => {
    const token = await getAccessToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  },
  // Same expiry handling as the `api` client.
  fetch: async (input, init) => {
    const response = await fetch(input, init)
    if (response.status === 401) expireSession()
    return response
  },
  // The chat id is the thread id. Only the new user message is sent: the backend
  // treats stored history as the source of truth.
  prepareSendMessagesRequest: ({ id, messages }) => ({
    body: { threadId: id, messages: messages.slice(-1) },
  }),
})
