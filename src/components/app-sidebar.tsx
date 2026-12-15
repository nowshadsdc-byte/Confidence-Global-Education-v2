"use client"

import * as React from "react"
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Settings2,
  Users,
  type LucideIcon,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

/** Sidebar items with `permission` are only shown to users who may read that collection. */
type NavItem = { title: string; url: string; permission?: string }
type NavSection = {
  title: string
  url: string
  icon: LucideIcon
  isActive?: boolean
  items: NavItem[]
}

// Demo navigation — links will be wired up section by section.
const data: { teams: { name: string; logo: React.ElementType; plan: string }[]; navMain: NavSection[] } = {
  teams: [
    {
      name: "Confidence Global Education",
      logo: GraduationCap,
      plan: "Staff",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard/staff-dashboard",
      icon: LayoutDashboard,
      isActive: true,
      items: [{ title: "Overview", url: "/dashboard/staff-dashboard/overview" }],
    },
    {
      title: "Students",
      url: "#",
      icon: Users,
      items: [
        { title: "Clients", url: "#" },
        { title: "Leads", url: "/dashboard/staff-dashboard/leads", permission: "form-submissions" },
        { title: "Documents", url: "#" },
        { title: "Add student", url: "#" },
      ],
    },
    {
      title: "Programs",
      url: "#",
      icon: BookOpen,
      items: [
        { title: "Destinations", url: "/dashboard/staff-dashboard/destinations", permission: "destinations" },
        { title: "Universities", url: "/dashboard/staff-dashboard/universities", permission: "universities" },
        { title: "Programs", url: "/dashboard/staff-dashboard/programs", permission: "programs" },
        { title: "Services", url: "/dashboard/staff-dashboard/services", permission: "services" },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [{ title: "Admin panel", url: "/admin", permission: "admin-panel" }],
    },
  ],
}

export function AppSidebar({
  user,
  canRead = [],
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: { name: string; email: string; avatarURL?: string | null }
  /** Collection slugs the user may read, plus "admin-panel" for Super Admin / Administrator. */
  canRead?: string[]
}) {
  const navMain = data.navMain
    .map((section) => ({
      ...section,
      items: section.items.filter((i) => !i.permission || canRead.includes(i.permission)),
    }))
    // Hide a section whose items were all permission-gated away.
    .filter(
      (section, i) =>
        section.items.length > 0 || !data.navMain[i]!.items.some((item) => item.permission),
    )

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
