"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import LoginPage from "./login/page"
import Page from "./dashboard/page"
import { ReduxProvider } from "@/components/redux-provider"

export default function Home() {
  const router = useRouter()
  
  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem("token")
    if (token) {
    //  router.push("/dashboard")
    window.location.hash = '/dashboard'
    }
  }, [router])

  return  <LoginPage />
}
