import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DashboardStats } from "@/components/dashboard/stats"
import { FavoriteStrains } from "@/components/dashboard/favorite-strains"
import { CashflowChart } from "@/components/dashboard/cashflow-chart"
import { ClientRequests } from "@/components/dashboard/client-requests"
import { SectionCards } from "@/components/section-cards"
import { ReduxProvider } from "@/components/redux-provider"
import { DashboardContent } from "./dashboard-content"
import { Provider, useSelector } from "react-redux"
import { PersistGate } from "redux-persist/integration/react"

export default function Page() {
  return (
    <ReduxProvider>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div>
                {/*<SectionCards />
                <FavoriteStrains />
                <CashflowChart />
                <ClientRequests />
                <SiteHeader />**/}
                <DashboardContent />
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </ReduxProvider>
  )
}
