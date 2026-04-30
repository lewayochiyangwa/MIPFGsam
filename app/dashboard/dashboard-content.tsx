"use client"

import { useSelector } from "react-redux"
import App2 from "@/components/App2"
import AIAssistantPage from "./ai-assistant"
import Licensex from "@/components/license/Licensex"

import InteractiveDashboards from "@/components/dashboard/InteractiveDashboards"

export function DashboardContent() {
  const selectedNavItem = useSelector((state: any) => state.navigation.selectedItem)

  console.log("Current selected nav item:", selectedNavItem)

  return (
    <>
      {/*selectedNavItem === "" ? <App2 /> : <div></div>*/}
      {selectedNavItem === "Gsam" ? <App2 /> : <div></div>}
      {selectedNavItem === "Analytics" ? <InteractiveDashboards /> : <div></div>}
      {selectedNavItem === "GSAM AI ASSISTANT" ? <AIAssistantPage /> : <div></div>}
      {selectedNavItem === "License" ? <Licensex /> : <div></div>}
      {/*selectedNavItem==="Analytics"? <InteractiveDashboards />:<div></div>*/}
    </>
  )
}
