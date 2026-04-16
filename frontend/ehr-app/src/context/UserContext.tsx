"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

// Define the shape of user info
type UserInfo = {
  id?: string;
  name: string;
  email?: string;
  role?: string;
  [key: string]: any; // For any additional properties
}

// Define what our context provides
type UserContextType = {
  userInfo: UserInfo | null;
  setUserInfo: (info: UserInfo | null) => void;
  isLoading: boolean;
  logout: () => void;
}

// Create the context
const UserContext = createContext<UserContextType | undefined>(undefined)

// Provider component
export function UserProvider({ children }: { children: ReactNode }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user info from localStorage on initial mount
  useEffect(() => {
    const storedUserInfo = localStorage.getItem("userInfo")
    if (storedUserInfo) {
      try {
        setUserInfo(JSON.parse(storedUserInfo))
      } catch (e) {
        console.error("Failed to parse user info from localStorage")
      }
    }
    setIsLoading(false)
  }, [])

  // Update localStorage when userInfo changes
  useEffect(() => {
    if (userInfo) {
      localStorage.setItem("userInfo", JSON.stringify(userInfo))
    } else {
      localStorage.removeItem("userInfo")
    }
  }, [userInfo])

  // Logout function
  const logout = () => {
    localStorage.removeItem("userInfo")
    setUserInfo(null)
    // You could add redirect logic here if needed
  }

  return (
    <UserContext.Provider value={{ userInfo, setUserInfo, isLoading, logout }}>
      {children}
    </UserContext.Provider>
  )
}

// Custom hook to use the context
export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
} 