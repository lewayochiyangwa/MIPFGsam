"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Icons } from "@/components/icons"
import { fetchClientParams } from "@/components/reduxtuto/params/ClientParamsSlice"
import { fetchUserParams } from "@/components/reduxtuto/params/UserParamsSlice"
import { store } from "@/components/reduxtuto/store"
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
import { fetchPermissionsParams } from "@/components/reduxtuto/params/PermissionsParamsSlice"
import { fetchLicenseParams } from "@/components/reduxtuto/license/LicenseParamsSlice"

// Updated interface based on the new API response
interface LoginResponse {
  status: string
  message: string
  data: {
    id: number
    loginName: string
    fullName: string
    userGroup: number
    limit: number | null
    passwordExpiryDate: string
    active: boolean
    securityAdministrator: boolean
    equities: boolean
    uniTrusts: boolean
    moneyMarket: boolean
    admin: boolean
    defaultModule: string
    sqlUserID: number
    creationDate: string
    deleted: boolean
    emailAddress: string
    branchID: number
    property: boolean
    superUser: boolean
    showSignature: boolean
    loginCount: boolean
    loggedIn: boolean
    maximumTotalPlacements: number | null
    branchName: string
    userGroupName: string
    orphan: boolean
    status: number
  } | null
}

// Add interface for client params response
interface ClientParamsResponse {
  status: string
  code: number
  message: string
  data: any
}

// Add interface for permissions params response
interface PermissionsParamsResponse {
  status: string
  code: number
  message: string
  data: any
}

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState("")
  const [isLicenseDialogOpen, setIsLicenseDialogOpen] = React.useState(false)
  const [licenseInput, setLicenseInput] = React.useState("")
  const [loginSuccess, setLoginSuccess] = React.useState(false)
  const [userToken, setUserToken] = React.useState("")

  // Function to fetch client params and dispatch to Redux
  const handleFetchClientParams = async (token: string) => {
    try {
      const response = await fetch(getApiUrl(API_CONFIG.PARAMS.CLIENT_PARAMS), {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const clientParams: ClientParamsResponse = await response.json()

      // ✅ Dispatch to Redux store using store.dispatch (same as CounterSearchGrid)
      console.log("📋 Dispatching client params to Redux:", clientParams.data)
      store.dispatch(fetchClientParams(clientParams.data))

      return clientParams
    } catch (error) {
      console.error("❌ Error fetching client params:", error)
      throw error
    }
  }

  const handleFetchFormPermissionParams = async ({ username, password }: { username: string; password: string }) => {
    try {
      const response = await fetch(getApiUrl(API_CONFIG.PARAMS.PERMISSIONS_PARAMS), {
        method: "POST", // Changed from GET to POST since you're sending a body
        headers: {
          // "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const permissionsParams: PermissionsParamsResponse = await response.json()

      // ✅ Dispatch to Redux store using store.dispatch (same as CounterSearchGrid)
      console.log("📋 Dispatching permissions params to Redux:", permissionsParams.data)
      store.dispatch(fetchPermissionsParams(permissionsParams.data))

      return permissionsParams
    } catch (error) {
      console.error("❌ Error fetching permissions params:", error)
      throw error
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError("")

    const formData = new FormData(event.currentTarget)
    const username = formData.get("username") as string
    const password = formData.get("password") as string

    try {
      // Call the new login endpoint
      const response = await fetch(getApiUrl(API_CONFIG.AUTH.LOGIN), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const loginData: LoginResponse = await response.json()

      if (loginData.status === "Error") {
        setError(loginData.message || "Invalid username or password")
        return
      }

      if (loginData.status === "Ok" && loginData.data) {
        // Create user object from the response data
        const userData = {
          id: loginData.data.id,
          loginName: loginData.data.loginName,
          fullName: loginData.data.fullName,
          emailAddress: loginData.data.emailAddress,
          userGroup: loginData.data.userGroup,
          userGroupName: loginData.data.userGroupName,
          branchName: loginData.data.branchName,
          admin: loginData.data.admin,
          securityAdministrator: loginData.data.securityAdministrator,
          equities: loginData.data.equities,
          uniTrusts: loginData.data.uniTrusts,
          moneyMarket: loginData.data.moneyMarket,
          token: `user-${loginData.data.id}-token-${Date.now()}`
        }

        // Store the token in a cookie
        document.cookie = `token=${userData.token}; path=/`
        // Store user data in localStorage
        localStorage.setItem("user", JSON.stringify(userData))

        // Fetch client params after successful login
        await handleFetchClientParams(userData.token)
        await handleFetchFormPermissionParams({ username, password })

        store.dispatch(fetchUserParams(userData))

        // Set login success and open license dialog
        setLoginSuccess(true)
        setUserToken(userData.token)



        //==================================
        try {
          const response = await fetch(
            getApiUrl(API_CONFIG.USER_SETUP.LICENSE_STATUS),
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
            }
          );

          const data = await response.json();
          if (!response.ok) {
            throw new Error(
              `Failed to fetch: ${response.status} ${response.statusText}`
            );
          } else {

            store.dispatch(fetchLicenseParams(data))

            /* if(data.expiry_date<=new Date().toISOString().split('T')[0]){
                 setIsLicenseDialogOpen(true)
             }*/

          }



          console.log("✅ Fetched License data:", data);
        } catch (err) {
          console.error("❌ Error fetching License data:", err);

        } finally {

        }

        //=================================



        router.push("/dashboard")

      } else {
        setError("Login failed. Please try again.")
      }
    } catch (err) {
      console.error("Login error:", err)
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
      <Card className="w-[350px] shadow-xl bg-white/95 backdrop-blur-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">Sign in</CardTitle>
          <CardDescription className="text-center">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="grid gap-4">
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg">
                {error}
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Enter your username"
                required
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                disabled={isLoading}
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="remember"
                className="rounded border-gray-300"
              />
              <label
                htmlFor="remember"
                className="text-sm text-muted-foreground"
              >
                Remember me
              </label>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full" disabled={isLoading}>
              {isLoading && (
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
              )}
              Sign In
            </Button>
            {/*<button
              type="button"
              onClick={() => setIsLicenseDialogOpen(true)}
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
            >
              License
            </button>*/}
          </CardFooter>
        </form>


      </Card>

      {/* License Dialog */}
      <Dialog open={isLicenseDialogOpen} onOpenChange={setIsLicenseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter License Key</DialogTitle>
            <DialogDescription>
              Please enter your license key to proceed
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="license">License Key</Label>
              <Input
                id="license"
                placeholder="Enter your license key"
                value={licenseInput}
                onChange={(e) => setLicenseInput(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsLicenseDialogOpen(false)
                setLicenseInput("")
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!licenseInput) {
                  alert("Please enter a license key")
                  return
                }

                try {
                  setIsLoading(true)
                  const response = await fetch(
                    "https://localhost:44356/api/UserSetUp/LicenseUpdate",
                    {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${userToken}`,
                      },
                      body: JSON.stringify({
                        license: licenseInput,
                      }),
                    }
                  )

                  if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`)
                  }

                  const result = await response.json()
                  console.log("✅ License updated successfully:", result)

                  // Close dialog and redirect to dashboard
                  setIsLicenseDialogOpen(false)
                  setLicenseInput("")
                  setLoginSuccess(false)
                  setUserToken("")
                  router.push("/dashboard")
                } catch (err) {
                  console.error("❌ Error updating license:", err)
                  alert("Failed to update license. Please try again.")
                } finally {
                  setIsLoading(false)
                }
              }}
              disabled={isLoading}
            >
              {isLoading && (
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
              )}
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}