"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Hospital,
  User,
  Calendar,
  FileText,
  Users,
  Settings,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Home,
  Pill,
  BarChart,
  UserPlus,
  Building,
  Video,
  CreditCard,
  Star,
  CalendarClock,
  ClipboardList,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useMobile } from "@/hooks/use-mobile"
import { useUser } from "@/context/UserContext"

interface DashboardLayoutProps {
  children: React.ReactNode
  userRole: "doctor" | "patient" | "admin"
  userName: string
}

export default function DashboardLayout({ children, userRole, userName }: DashboardLayoutProps) {
  const router = useRouter()
  const isMobile = useMobile()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { logout } = useUser()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const navItems = {
    doctor: [
      { name: "Dashboard", href: "/doctor", icon: Home },
      { name: "Patients", href: "/doctor/patients", icon: Users },
      { name: "Appointments", href: "/doctor/appointments", icon: Calendar },
      { name: "Set Availability", href: "/doctor/availability", icon: CalendarClock },
      { name: "Medical Records", href: "/doctor/records", icon: FileText },
      { name: "Consultation Fees", href: "/doctor/fees", icon: CreditCard },
      { name: "Notifications", href: "/doctor/notifications", icon: Bell },
    ],
    patient: [
      { name: "Dashboard", href: "/patient", icon: Home },
      { name: "Book Appointment", href: "/patient/book", icon: Calendar },
      { name: "Find Doctors & Clinics", href: "/patient/doctors", icon: Users },
      { name: "My Appointments", href: "/patient/appointments", icon: Calendar },
      { name: "Medical Records", href: "/patient/records", icon: FileText },
      { name: "Payments", href: "/patient/payments", icon: CreditCard },
      { name: "Doctor Reviews", href: "/patient/reviews", icon: Star },
    ],
    admin: [
      { name: "Dashboard", href: "/admin", icon: Home },
      { name: "Doctor Management", href: "/admin/doctors", icon: UserPlus },
      { name: "Clinic Management", href: "/admin/clinics", icon: Building },
      { name: "Patient Management", href: "/admin/patients", icon: Users },
      { name: "Admin Management", href: "/admin/admins", icon: UserPlus },
      { name: "Doctor-Clinic Assignments", href: "/admin/assignments", icon: ClipboardList },
      { name: "Payment Tracking", href: "/admin/payments", icon: CreditCard },
      { name: "Reports", href: "/admin/reports", icon: BarChart },
      { name: "System Settings", href: "/admin/settings", icon: Settings },
    ],
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center">
            {isMobile && (
              <Button variant="ghost" size="icon" className="mr-2" onClick={() => setSidebarOpen(!sidebarOpen)}>
                {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                <span className="sr-only">Toggle menu</span>
              </Button>
            )}
            <Link href={`/${userRole}`} className="flex items-center space-x-2">
              <Hospital className="h-6 w-6 text-primary" />
              <span className="font-bold">HealthConnect EHR</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Notifications</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span className="hidden md:inline-block">{userName}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-30 w-64 transform border-r bg-background pt-16 transition-transform duration-300 ease-in-out",
            isMobile ? (sidebarOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0",
          )}
        >
          <nav className="space-y-1 px-2 py-5">
            {navItems[userRole].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                <item.icon className="mr-3 h-5 w-5 text-muted-foreground" />
                {item.name}
              </Link>
            ))}
          </nav>
        </aside>
        <main className={cn("flex-1 transition-all duration-300 ease-in-out", isMobile ? "pl-0" : "pl-64")}>
          {children}
        </main>
      </div>
    </div>
  )
}