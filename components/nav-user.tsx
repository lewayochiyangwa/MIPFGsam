// "use client"

import { useRouter } from "next/navigation"
import {
  IconCreditCard,
  IconDotsVertical,
  IconLogout,
  IconNotification,
  IconUserCircle,
} from "@tabler/icons-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useCallback, useState } from "react"
import { FaBan, FaFileAlt, FaSave, FaTimes, FaEnvelope, FaKey, FaCog } from "react-icons/fa"
import Modal from "react-modal"
import OrderDetailsTexts2 from "./orders/OrderDetailsTexts2"
import { Button as ShadcnButton } from "@/components/ui/button"
import { useDispatch, useSelector } from "react-redux";
import React from "react"
import InLineOrderDetailsDropdown from "./orders/InLineOrderDetailsDropdown"

interface NavUserProps {
  user?: {
    id: string | number
    loginName: string
    emailAddress: string
  }
  avatar?: string
  email?: string
  loginName?: string
}

export function NavUser(props: NavUserProps) {
  const router = useRouter()
  const { isMobile } = useSidebar()

  // Separate modal states for each action
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false)

  // Password change state
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    password: "",
    confirmPassword: ""
  })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState({ type: "", text: "" })

  // Email change state
  const [emailData, setEmailData] = useState({
    newEmail: "",
    confirmEmail: ""
  })
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailMessage, setEmailMessage] = useState({ type: "", text: "" })

  // Module change state
  const [moduleLoading, setModuleLoading] = useState(false)
  const [moduleMessage, setModuleMessage] = useState({ type: "", text: "" })

  //=================Modules Drop Down Starts=================================
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const clientParamsState = useSelector((state: unknown) => {
    const s = state as any;
    return s?.clientparams;
  });

  const branchOptions = React.useMemo(() => {
    const branchRawData = clientParamsState?.data?.Modules || [];
    console.log("Mapping Branch Dropdown:", branchRawData);
    const formatted = branchRawData.map((item: any) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted Branch Options:", formatted);
    return formatted;
  }, [clientParamsState]);
  
  const handleBranchSelect = useCallback((branchId:any) => {
    setSelectedBranch(branchId);
    console.log("Selected Module:", branchId);
  }, []);
  //======================Modules Drop Down Ends======================

  const handleLogout = () => {
    // Clear authentication data
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;"
    localStorage.removeItem("user")
    
    router.push("/login")
  }

  function capitalizeFirstTLetters(str: any, t: number) {
    if (!str || typeof str !== 'string' || t <= 0) return '';
    
    return str.substring(0, t).toUpperCase();
  }

  // Modal handlers for each action
  const handleOpenEmailModal = () => {
    setEmailData({ newEmail: "", confirmEmail: "" })
    setEmailMessage({ type: "", text: "" })
    setIsEmailModalOpen(true)
  }
  
  const handleCloseEmailModal = () => {
    setIsEmailModalOpen(false)
    setEmailData({ newEmail: "", confirmEmail: "" })
    setEmailMessage({ type: "", text: "" })
  }

  const handleOpenPasswordModal = () => {
    setPasswordData({ oldPassword: "", password: "", confirmPassword: "" })
    setPasswordMessage({ type: "", text: "" })
    setIsPasswordModalOpen(true)
  }
  
  const handleClosePasswordModal = () => {
    setIsPasswordModalOpen(false)
    setPasswordData({ oldPassword: "", password: "", confirmPassword: "" })
    setPasswordMessage({ type: "", text: "" })
  }

  const handleOpenModuleModal = () => {
    setModuleMessage({ type: "", text: "" })
    setIsModuleModalOpen(true)
  }
  
  const handleCloseModuleModal = () => {
    setIsModuleModalOpen(false)
    setModuleMessage({ type: "", text: "" })
  }

  // Email change handlers
  const handleEmailChange = (field: string, value: string) => {
    setEmailData(prev => ({
      ...prev,
      [field]: value
    }))
    if (emailMessage.text) {
      setEmailMessage({ type: "", text: "" })
    }
  }

  const handleChangeEmail = async () => {
    // Validation
    if (!emailData.newEmail || !emailData.confirmEmail) {
      setEmailMessage({ type: "error", text: "Please fill in all fields" })
      return
    }

    if (emailData.newEmail !== emailData.confirmEmail) {
      setEmailMessage({ type: "error", text: "Email addresses do not match" })
      return
    }

    if (!/\S+@\S+\.\S+/.test(emailData.newEmail)) {
      setEmailMessage({ type: "error", text: "Please enter a valid email address" })
      return
    }

    setEmailLoading(true)
    setEmailMessage({ type: "", text: "" })

    try {
      const userData = JSON.parse(localStorage.getItem("user") || "{}")
      const userId = userData.id || props.user?.id || ""

      const payload = {
        email: emailData.newEmail,
        id: parseInt(userId)
      }

      console.log("Sending email change request:", payload)

      const response = await fetch("https://localhost:44356/api/UserSetUp/ChangeEmail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      console.log("Email change response:", result)

      if (result.status === "Ok") {
        setEmailMessage({ type: "success", text: "Email changed successfully!" })
        setEmailData({ newEmail: "", confirmEmail: "" })
        
        // Update local storage if needed
        if (userData.emailAddress) {
          userData.emailAddress = emailData.newEmail
          localStorage.setItem("user", JSON.stringify(userData))
        }
        
        // Close modal after success
        setTimeout(() => {
          handleCloseEmailModal()
        }, 2000)
      } else {
        setEmailMessage({ 
          type: "error", 
          text: result.message || "Failed to change email. Please try again." 
        })
      }
    } catch (error) {
      console.error("Error changing email:", error)
      setEmailMessage({ 
        type: "error", 
        text: "Network error. Please check your connection and try again." 
      })
    } finally {
      setEmailLoading(false)
    }
  }

  // Password change handlers
  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }))
    if (passwordMessage.text) {
      setPasswordMessage({ type: "", text: "" })
    }
  }

  const handleChangePassword = async () => {
    // Validation
    if (!passwordData.oldPassword || !passwordData.password || !passwordData.confirmPassword) {
      setPasswordMessage({ type: "error", text: "Please fill in all fields" })
      return
    }

    if (passwordData.password !== passwordData.confirmPassword) {
      setPasswordMessage({ type: "error", text: "New passwords do not match" })
      return
    }

    if (passwordData.password.length < 4) {
      setPasswordMessage({ type: "error", text: "Password must be at least 4 characters long" })
      return
    }

    setPasswordLoading(true)
    setPasswordMessage({ type: "", text: "" })

    try {
      const userData = JSON.parse(localStorage.getItem("user") || "{}")
      const username = userData.loginName || props.user?.loginName || ""

      const payload = {
        username: username,
        password: passwordData.password,
        oldPassword: passwordData.oldPassword,
        details: "Password changed via user profile"
      }

      console.log("Sending password change request:", payload)

      const response = await fetch("https://localhost:44356/api/UserSetUp/ChangePassword", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      console.log("Password change response:", result)

      if (result.status === "Ok") {
        setPasswordMessage({ type: "success", text: "Password changed successfully!" })
        setPasswordData({ oldPassword: "", password: "", confirmPassword: "" })
        
        // Close modal after success
        setTimeout(() => {
          handleClosePasswordModal()
        }, 2000)
      } else {
        setPasswordMessage({ 
          type: "error", 
          text: result.message || "Failed to change password. Please try again." 
        })
      }
    } catch (error) {
      console.error("Error changing password:", error)
      setPasswordMessage({ 
        type: "error", 
        text: "Network error. Please check your connection and try again." 
      })
    } finally {
      setPasswordLoading(false)
    }
  }

  // Module change handler
  const handleChangeModule = async () => {
    if (!selectedBranch) {
      setModuleMessage({ type: "error", text: "Please select a module" })
      return
    }

    setModuleLoading(true)
    setModuleMessage({ type: "", text: "" })

    try {
      const userData = JSON.parse(localStorage.getItem("user") || "{}")
      const userId = userData.id || props.user?.id || ""

      // Get module name from selected branch ID
      const selectedModule = branchOptions.find((module: any) => module.value === selectedBranch)
      const moduleName = selectedModule?.label || ""

      const payload = {
        module: selectedBranch,
        id: parseInt(userId)
      }

      console.log("Sending module change request:", payload)

      const response = await fetch("https://localhost:44356/api/UserSetUp/ChangeModule", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      console.log("Module change response:", result)

      if (result.status === "Ok") {
        setModuleMessage({ type: "success", text: "Default module changed successfully!" })
        
        // Close modal after success
        setTimeout(() => {
          handleCloseModuleModal()
        }, 2000)
      } else {
        setModuleMessage({ 
          type: "error", 
          text: result.message || "Failed to change default module. Please try again." 
        })
      }
    } catch (error) {
      console.error("Error changing module:", error)
      setModuleMessage({ 
        type: "error", 
        text: "Network error. Please check your connection and try again." 
      })
    } finally {
      setModuleLoading(false)
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg grayscale">
                <AvatarImage src={props.avatar} alt={props.user?.loginName} />
                <AvatarFallback className="rounded-lg">{capitalizeFirstTLetters(props.user?.loginName, 2)}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{props.user?.loginName}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {props.user?.emailAddress}
                </span>
              </div>
              <IconDotsVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={props.avatar} alt={props.loginName} />
                  <AvatarFallback className="rounded-lg">{capitalizeFirstTLetters(props.user?.loginName, 2)}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{props.user?.loginName}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {props.user?.emailAddress}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={handleOpenEmailModal}>
                <IconUserCircle />
                Change Email Address
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleOpenPasswordModal}>
                <IconCreditCard />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleOpenModuleModal}>
                <IconCreditCard />
                Change Default Module
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <IconLogout />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>

      {/* Change Email Modal */}
      <Modal
        isOpen={isEmailModalOpen}
        onRequestClose={handleCloseEmailModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaEnvelope /> Change Email Address
          </h2>
          <button className="modal-close-btn" onClick={handleCloseEmailModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Current Email</label>
              <input 
                type="email" 
                className="w-full p-2 border border-gray-300 rounded-md"
                value={props.user?.emailAddress || ""}
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">New Email Address</label>
              <input 
                type="email" 
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Enter new email address"
                value={emailData.newEmail}
                onChange={(e) => handleEmailChange("newEmail", e.target.value)}
                disabled={emailLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Confirm New Email</label>
              <input 
                type="email" 
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Confirm new email address"
                value={emailData.confirmEmail}
                onChange={(e) => handleEmailChange("confirmEmail", e.target.value)}
                disabled={emailLoading}
              />
            </div>

            {/* Email change message */}
            {emailMessage.text && (
              <div 
                className={`p-3 rounded-md text-sm ${
                  emailMessage.type === "success" 
                    ? "bg-green-100 text-green-800 border border-green-200" 
                    : "bg-red-100 text-red-800 border border-red-200"
                }`}
              >
                {emailMessage.text}
              </div>
            )}
          </div>

          <div className="modal-actions flex gap-2 justify-end mt-6">
            <ShadcnButton 
              variant="outline" 
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseEmailModal}
              disabled={emailLoading}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleChangeEmail}
              disabled={emailLoading}
            >
              {emailLoading ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Changing...
                </>
              ) : (
                <>
                  <FaSave className="w-4 h-4 mr-2" /> Update Email
                </>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onRequestClose={handleClosePasswordModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaKey /> Change Password
          </h2>
          <button className="modal-close-btn" onClick={handleClosePasswordModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Current Password</label>
              <input 
                type="password" 
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Enter current password"
                value={passwordData.oldPassword}
                onChange={(e) => handlePasswordChange("oldPassword", e.target.value)}
                disabled={passwordLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">New Password</label>
              <input 
                type="password" 
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Enter new password"
                value={passwordData.password}
                onChange={(e) => handlePasswordChange("password", e.target.value)}
                disabled={passwordLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Confirm New Password</label>
              <input 
                type="password" 
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Confirm new password"
                value={passwordData.confirmPassword}
                onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                disabled={passwordLoading}
              />
            </div>

            {/* Password change message */}
            {passwordMessage.text && (
              <div 
                className={`p-3 rounded-md text-sm ${
                  passwordMessage.type === "success" 
                    ? "bg-green-100 text-green-800 border border-green-200" 
                    : "bg-red-100 text-red-800 border border-red-200"
                }`}
              >
                {passwordMessage.text}
              </div>
            )}
          </div>

          <div className="modal-actions flex gap-2 justify-end mt-6">
            <ShadcnButton 
              variant="outline" 
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleClosePasswordModal}
              disabled={passwordLoading}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleChangePassword}
              disabled={passwordLoading}
            >
              {passwordLoading ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Changing...
                </>
              ) : (
                <>
                  <FaSave className="w-4 h-4 mr-2" /> Update Password
                </>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Change Default Module Modal */}
      <Modal
        isOpen={isModuleModalOpen}
        onRequestClose={handleCloseModuleModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaCog /> Change Default Module
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModuleModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="space-y-4">
            <div>
              <InLineOrderDetailsDropdown
                name="Module"
                value={selectedBranch}
                options={branchOptions}
                onSelect={handleBranchSelect}
                dataKey="module"
                disabled={moduleLoading}
              />
            </div>
            <p className="text-sm text-gray-600">
              This will be the module that opens automatically when you log in.
            </p>

            {/* Module change message */}
            {moduleMessage.text && (
              <div 
                className={`p-3 rounded-md text-sm ${
                  moduleMessage.type === "success" 
                    ? "bg-green-100 text-green-800 border border-green-200" 
                    : "bg-red-100 text-red-800 border border-red-200"
                }`}
              >
                {moduleMessage.text}
              </div>
            )}
          </div>

          <div className="modal-actions flex gap-2 justify-end mt-6">
            <ShadcnButton 
              variant="outline" 
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModuleModal}
              disabled={moduleLoading}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleChangeModule}
              disabled={moduleLoading}
            >
              {moduleLoading ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Changing...
                </>
              ) : (
                <>
                  <FaSave className="w-4 h-4 mr-2" /> Save Module
                </>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </SidebarMenu>
  )
}