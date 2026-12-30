import { useOutletContext } from "react-router-dom"

export type ThreadsContext = {
  refreshThreads: () => Promise<void>
  // Creates a thread and opens it; the thread page then sends `question`.
  askInNewThread: (question: string) => Promise<void>
}

// Provided by ChatLayout to every chat route through <Outlet context>.
export function useThreads(): ThreadsContext {
  return useOutletContext<ThreadsContext>()
}
