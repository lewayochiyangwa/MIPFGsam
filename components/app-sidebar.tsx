"use client"

import * as React from "react"
import { useSelector } from "react-redux"
import {
  IconCamera,
  IconChartBar,
  IconClock,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileTime,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconLogin,
  IconLogout,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
  IconX,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

const data = {
  user: {
    name: "OOWWIIEE",
    email: "admin@oowiiee.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
   /* {
      title: "Reports",
      url: "#",
      icon: IconReport,
    },
*/

    {
      title: "Analytics",
      url: "#",
      icon: IconChartBar,
    },
   /* {
      title: "GSAM AI ASSISTANT",
      url: "#",
      icon: IconChartBar,
    },*/


  ],
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Work Date:",
      url: "#",
      icon: IconClock,
    },
    {
      title: "Log Out",
      url: "#",
      icon: IconLogout,
    },
  ],
  documents: [
    /*{
       name: "Settings",
       url: "#",
       icon: IconSettings,
     },
     {
       name: "Reports",
       url: "#",
       icon: IconReport,
     },
     {
       name: "Word Assistant",
       url: "#",
       icon: IconFileWord,
     },*/
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { toggleSidebar, state } = useSidebar()

  const workdateState = useSelector((state: any) => state.workdateparams)
  const workdate = workdateState?.workdate || " "

  const userState = useSelector((state: any) => state.userparams)
  const user = userState.data || {}

  const licenseState = useSelector((state: any) => state.licenseparams)
  const license = licenseState.data || {}

  console.log("User state in sidebar:", user)
  console.log("License state in sidebar:", license)

  // Create dynamic navSecondary with the workdate
  const dynamicData = {
    ...data,
    navSecondary: [
      {
        title: "Settings",
        url: "#",
        icon: IconSettings,
      },

      {
        title: `Work Date: ${workdate}`,
        url: "#",
        icon: IconClock,
      },
      {
        title: `License Remaining Days: ${license.days_remaining}`,
        url: "#",
        icon: IconHelp,
        color: license.days_remaining <= 7 ? "red" : "inherit",
      },
      {
        title: "Log Out",
        url: "#",
        icon: IconLogout,
      },
    ],
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center justify-between">
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">GSAM.</span>
              </a>


            </SidebarMenuButton>
            {state === "expanded" && (
              <button
                onClick={() => toggleSidebar()}
                className="p-1 hover:bg-sidebar-accent rounded-md transition-colors"
                title="Close sidebar"
              >
                <IconX className="size-5" />
              </button>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        {<NavDocuments items={data.documents} />}
        <NavSecondary items={dynamicData.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
