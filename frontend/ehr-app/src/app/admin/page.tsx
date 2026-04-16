"use client"

import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, UserPlus, Building, UserCheck, Settings, CreditCard, ClipboardList } from "lucide-react"
import Link from "next/link"
import { useUser } from "@/context/UserContext"

export default function AdminDashboard() {
  const router = useRouter()
  const { userInfo } = useUser()

  // Mock data for admin dashboard
  const recentUsers = [
    { id: 1, name: "Dr. Robert Chen", role: "Doctor", department: "Cardiology", status: "Active" },
    { id: 2, name: "Emily Davis", role: "Patient", registeredDate: "Mar 20, 2025", status: "Active" },
    { id: 3, name: "Dr. Sarah Johnson", role: "Doctor", department: "Pediatrics", status: "Pending" },
    { id: 4, name: "Michael Brown", role: "Patient", registeredDate: "Mar 18, 2025", status: "Active" },
  ]

  const recentClinics = [
    { id: 1, name: "Main Street Clinic", location: "Downtown", doctors: 8, status: "Active" },
    { id: 2, name: "Westside Medical Center", location: "West End", doctors: 12, status: "Active" },
    { id: 3, name: "Eastview Health", location: "East Side", doctors: 5, status: "Active" },
  ]

  const paymentStatuses = [
    { id: 1, patient: "John Smith", doctor: "Dr. Jane Wilson", amount: "$150", status: "Paid", date: "Mar 22, 2025" },
    {
      id: 2,
      patient: "Emily Davis",
      doctor: "Dr. Robert Chen",
      amount: "$200",
      status: "Pending",
      date: "Mar 24, 2025",
    },
    {
      id: 3,
      patient: "Michael Brown",
      doctor: "Dr. Sarah Johnson",
      amount: "$175",
      status: "Failed",
      date: "Mar 21, 2025",
    },
  ]

  return (
    <DashboardLayout userRole="admin" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
          <div className="flex items-center space-x-2">
            <Button>
              <Settings className="mr-2 h-4 w-4" />
              System Settings
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 relative z-10 bg-background">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="doctors">Doctors</TabsTrigger>
            <TabsTrigger value="clinics">Clinics</TabsTrigger>
            <TabsTrigger value="patients">Patients</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,284</div>
                  <p className="text-xs text-muted-foreground">+12 this week</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Doctors</CardTitle>
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">42</div>
                  <p className="text-xs text-muted-foreground">Across 8 departments</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Clinics</CardTitle>
                  <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-xs text-muted-foreground">In 5 locations</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Payment Status</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$4,250</div>
                  <p className="text-xs text-muted-foreground">$850 pending</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="col-span-1 lg:col-span-1">
                <CardHeader>
                  <CardTitle>Recent User Activity</CardTitle>
                  <CardDescription>New and updated user accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentUsers.map((user) => (
                      <div key={user.id} className="flex items-center justify-between border-b pb-2">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {user.role}{" "}
                            {user.department
                              ? `- ${user.department}`
                              : user.registeredDate
                                ? `- Registered: ${user.registeredDate}`
                                : ""}
                          </p>
                        </div>
                        <div>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              user.status === "Active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {user.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="col-span-1 lg:col-span-1">
                <CardHeader>
                  <CardTitle>Clinic Status</CardTitle>
                  <CardDescription>Active clinics in the system</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentClinics.map((clinic) => (
                      <div key={clinic.id} className="flex items-center justify-between border-b pb-2">
                        <div>
                          <p className="font-medium">{clinic.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {clinic.location} - {clinic.doctors} doctors
                          </p>
                        </div>
                        <div>
                          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                            {clinic.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="col-span-1 lg:col-span-1">
                <CardHeader>
                  <CardTitle>Recent Payments</CardTitle>
                  <CardDescription>Payment status for appointments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {paymentStatuses.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between border-b pb-2">
                        <div>
                          <p className="font-medium">{payment.patient}</p>
                          <p className="text-sm text-muted-foreground">
                            {payment.doctor} - {payment.date}
                          </p>
                        </div>
                        <div>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              payment.status === "Paid"
                                ? "bg-green-100 text-green-800"
                                : payment.status === "Pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            {payment.status} - {payment.amount}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="doctors" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Doctor Management</CardTitle>
                  <CardDescription>Add and manage doctors in the system</CardDescription>
                </div>
                <Link href="/registeration/doctor" className="flex items-center space-x-2">
                  <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add New Doctor
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <p>
                  Doctor management interface would appear here, allowing you to add doctors to the system so they can
                  start receiving patient appointments.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clinics" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Clinic Management</CardTitle>
                  <CardDescription>Add and manage clinics in the system</CardDescription>
                </div>
                <Link href="/registeration/clinic" className="flex items-center space-x-2">
                  <Button>
                    <Building className="mr-2 h-4 w-4" />
                    Add New Clinic
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <p>
                  Clinic management interface would appear here, allowing you to add clinic details so patients can book
                  appointments in the correct location.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patients" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Patient Management</CardTitle>
                <CardDescription>View and manage patient accounts</CardDescription>
              </CardHeader>
              <CardContent>
                <p>
                  Patient management interface would appear here, allowing you to view and manage all registered
                  patients.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assignments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Doctor-Clinic Assignments</CardTitle>
                <CardDescription>Assign doctors to specific clinics</CardDescription>
              </CardHeader>
              <CardContent>
                <p>
                  Assignment interface would appear here, allowing you to assign doctors to specific clinics so patients
                  can book appointments with the right doctor at the right location.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admins" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Admin Management</CardTitle>
                  <CardDescription>Register and manage other admins</CardDescription>
                </div>
                <Link href="/registeration/admin" className="flex items-center space-x-2">
                  <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Register New Admin
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <p>
                  Admin management interface would appear here, allowing you to register other admins so the system can
                  be managed by multiple people.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment Tracking</CardTitle>
                <CardDescription>Track payment statuses for appointments</CardDescription>
              </CardHeader>
              <CardContent>
                <p>
                  Payment tracking interface would appear here, allowing you to track payment statuses for appointments
                  to ensure proper billing and revenue tracking.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>System Reports</CardTitle>
                  <CardDescription>Generate and view system reports</CardDescription>
                </div>
                <Button>
                  <ClipboardList className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
              </CardHeader>
              <CardContent>
                <p>
                  Reporting interface would appear here, allowing you to generate reports on doctor performance and
                  patient appointments so you can manage operations effectively.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}