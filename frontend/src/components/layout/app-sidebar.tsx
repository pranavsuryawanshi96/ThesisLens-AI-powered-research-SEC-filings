import { FileSearchIcon, SquarePenIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { NavUser } from "@/components/layout/nav-user"
import { ThreadList } from "@/components/layout/thread-list"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import type { Thread } from "@/lib/chats"

type Props = {
  threads: Thread[] | null
  error: string | null
  activeId: string | undefined
}

export function AppSidebar({ threads, error, activeId }: Props) {
  const { isMobile, setOpenMobile } = useSidebar()
  const closeOnMobile = () => isMobile && setOpenMobile(false)

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/chats" onClick={closeOnMobile}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <FileSearchIcon className="size-4" />
                </span>
                <span className="grid leading-tight">
                  <span className="font-semibold">ThesisLens</span>
                  <span className="text-xs text-muted-foreground">SEC filing assistant</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild variant="outline" className="mt-2 justify-center">
              <Link to="/chats" onClick={closeOnMobile}>
                <SquarePenIcon />
                New chat
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <ThreadList threads={threads} error={error} activeId={activeId} />
      </SidebarContent>

      <SidebarFooter className="border-t">
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
