import { MessagesSquareIcon } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  useSidebar,
} from "@/components/ui/sidebar"
import type { Thread } from "@/lib/chats"

const DAY = 24 * 60 * 60 * 1000

// Same buckets analysts know from other chat apps.
function groupLabel(updatedAt: string, startOfToday: number): string {
  const at = new Date(updatedAt).getTime()
  if (at >= startOfToday) return "Today"
  if (at >= startOfToday - DAY) return "Yesterday"
  if (at >= startOfToday - 7 * DAY) return "Previous 7 days"
  if (at >= startOfToday - 30 * DAY) return "Previous 30 days"
  return "Older"
}

// Threads arrive newest first, so groups come out in order.
function groupThreads(threads: Thread[]): [string, Thread[]][] {
  const startOfToday = new Date().setHours(0, 0, 0, 0)
  const groups = new Map<string, Thread[]>()
  for (const thread of threads) {
    const label = groupLabel(thread.updatedAt, startOfToday)
    groups.set(label, [...(groups.get(label) ?? []), thread])
  }
  return [...groups]
}

function threadTitle(thread: Thread): string {
  return thread.title ?? "New chat"
}

type Props = {
  threads: Thread[] | null
  error: string | null
  activeId: string | undefined
}

export function ThreadList({ threads, error, activeId }: Props) {
  const [filter, setFilter] = useState("")
  const { isMobile, setOpenMobile } = useSidebar()

  if (error) {
    return <p className="px-4 py-2 text-sm text-destructive">{error}</p>
  }

  if (threads === null) {
    return (
      <SidebarGroup>
        <SidebarMenu>
          {Array.from({ length: 5 }, (_, i) => (
            <SidebarMenuItem key={i}>
              <SidebarMenuSkeleton />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    )
  }

  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-muted-foreground">
        <MessagesSquareIcon className="size-5" />
        No conversations yet.
      </div>
    )
  }

  const query = filter.trim().toLowerCase()
  const visible = query ? threads.filter((t) => threadTitle(t).toLowerCase().includes(query)) : threads

  return (
    <>
      <SidebarGroup className="pb-0">
        <SidebarInput
          aria-label="Search conversations"
          placeholder="Search conversations…"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
      </SidebarGroup>
      {visible.length === 0 && (
        <p className="px-4 py-2 text-sm text-muted-foreground">No matching conversations.</p>
      )}
      {groupThreads(visible).map(([label, group]) => (
        <SidebarGroup key={label}>
          <SidebarGroupLabel>{label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {group.map((thread) => (
                <SidebarMenuItem key={thread.id}>
                  <SidebarMenuButton asChild isActive={thread.id === activeId}>
                    <Link
                      to={`/chats/${thread.id}`}
                      onClick={() => isMobile && setOpenMobile(false)}
                    >
                      <span className="truncate">{threadTitle(thread)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  )
}
