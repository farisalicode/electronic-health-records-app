"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link";
import { Hospital } from "lucide-react"
import axios from "axios";
import { useUser } from "@/context/UserContext"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()
  const { setUserInfo } = useUser()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Simple validation
    if (!email || !password) {
      setError("Please enter both email and password")
      return
    }

    try {
      const response = await axios.post("http://localhost:8080/ehr-app/auth/login", {
        email,
        password,
      });

      // Check if the response is successful
      if (response.status !== 200) {
        setError("Login failed. Please try again.")
        return;
      }

      const data = response.data;
      
      // Save user info to context (which also saves to localStorage)
      setUserInfo(data);
    
      // Handle response based on user role
      if (data.role === "DOCTOR") {
        router.push("/doctor");
      } else if (data.role === "PATIENT") {
        router.push("/patient");
      } else if (data.role === "ADMIN") {
        router.push("/admin")
      }

    } catch (error) {
      // Handle errors
      setError("Invalid credentials. Please try again.");
      console.error("Login error:", error);
    }
    
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-blue-100 p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg">
        <div className="flex flex-col items-center space-y-2 mb-6">
          <Hospital className="h-12 w-12 text-primary" />
          <h1 className="text-2xl font-bold text-center">HealthConnect EHR</h1>
          <p className="text-gray-500 text-center">Sign in to access your EHR portal</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium">Email</label>
            <input
              id="email"
              type="text" 
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium">Password</label>
            <input
              id="password"
              type="password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          {error && <p className="text-sm text-red-500">{error}</p>}
          
          <button 
            type="submit" 
            className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600"
          >
            Sign In
          </button>
        </form>
        
        <div className="mt-4 text-center">
          <Link 
            href="/registeration/patient" 
            className="inline-block w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600"
          >
            Register as Patient
          </Link>
        </div>
        
      </div>
    </div>
  );
}