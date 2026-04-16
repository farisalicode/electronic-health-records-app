"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import axios from "axios"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Video, CreditCard, Loader2 } from "lucide-react"
import { useUser } from "@/context/UserContext"
import { format, parseISO, isToday, isWithinInterval } from "date-fns"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

// Define appointment interface
interface Appointment {
  id: number;
  doctorName: string;
  clinicName: string;
  appointmentTime: string;
  endTime: string;
  status: string;
}

export default function PatientDashboard() {
  const router = useRouter()
  const { userInfo } = useUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  // Fetch real appointments data
  useEffect(() => {
    const fetchAppointments = async () => {
      if (!userInfo?.id) return
      
      try {
        const response = await axios.get(`http://localhost:8080/ehr-app/appointment/patient/${userInfo.id}`)
        setAppointments(response.data)
      } catch (error) {
        console.error("Error fetching appointments:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [userInfo?.id])

  // Helper function to format appointment date
  const formatAppointmentDate = (dateString: string): string => {
    try {
      const date = parseISO(dateString)
      if (isToday(date)) {
        return "Today"
      }
      return format(date, "MMM d, yyyy")
    } catch (e) {
      return dateString
    }
  }

  // Helper function to format appointment time
  const formatAppointmentTime = (dateString: string): string => {
    try {
      const date = parseISO(dateString)
      return format(date, "h:mm a")
    } catch (e) {
      return ""
    }
  }

  // Check if appointment is currently active (time is between start and end)
  const isAppointmentActive = (appointment: Appointment): boolean => {
    try {
      const startTime = parseISO(appointment.appointmentTime)
      const endTime = parseISO(appointment.endTime)
      
      return isWithinInterval(currentTime, {
        start: startTime,
        end: endTime
      })
    } catch (e) {
      return false
    }
  }

  // Get the next appointment (earliest upcoming appointment)
  const nextAppointment = !loading && appointments.length > 0
    ? appointments
        .filter(appointment => appointment.status === "CONFIRMED" || appointment.status === "PENDING")
        .sort((a, b) => new Date(a.appointmentTime).getTime() - new Date(b.appointmentTime).getTime())[0]
    : null

  // Show cancel confirmation dialog
  const confirmCancelAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setShowCancelDialog(true)
  }

  // Helper function to format date
  const formatDate = (dateString: string): string => {
    try {
      const date = parseISO(dateString)
      return format(date, "MMMM d, yyyy")
    } catch (e) {
      return dateString
    }
  }

  // Helper function to format time
  const formatTime = (dateString: string): string => {
    try {
      const date = parseISO(dateString)
      return format(date, "h:mm a")
    } catch (e) {
      return ""
    }
  }

    // Handle appointment cancellation
    const handleCancelAppointment = async () => {
      if (!selectedAppointment) return
      
      setCancelLoading(true)
      try {
        await axios.put(
          `http://localhost:8080/ehr-app/appointment/${selectedAppointment.id}/status`,
          { status: "CANCELLED" }
        )
        
        // Update the appointment in the local state
        setAppointments(appointments.map(app => 
          app.id === selectedAppointment.id 
            ? { ...app, status: "CANCELLED" } 
            : app
        ))
        
        setShowCancelDialog(false)
      } catch (error) {
        console.error("Error canceling appointment:", error)
        alert("Failed to cancel appointment. Please try again.")
      } finally {
        setCancelLoading(false)
      }
    }

  return (
    <DashboardLayout userRole="patient" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Patient Dashboard</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => router.push('/patient/book')}>Book Appointment</Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 relative z-10 bg-background">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="records">Medical Records</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="video">Video Consultations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Next Appointment</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div>Loading...</div>
                  ) : nextAppointment ? (
                    <>
                      <div className="text-2xl font-bold">{formatAppointmentDate(nextAppointment.appointmentTime)}</div>
                      <p className="text-xs text-muted-foreground">
                        {formatAppointmentTime(nextAppointment.appointmentTime)} with {nextAppointment.doctorName}
                      </p>
                      {isAppointmentActive(nextAppointment) && nextAppointment.status === "CONFIRMED" && (
                        <Button size="sm" variant="outline" className="mt-2 h-7 px-2 text-xs">
                          <Video className="mr-1 h-3 w-3" />
                          Join Video Consultation
                        </Button>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">No Appointments</div>
                      <p className="text-xs text-muted-foreground">Book your first appointment</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Payment Status</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1 Pending</div>
                  <p className="text-xs text-muted-foreground">Payment due in 2 days</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-1">
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>Upcoming Appointments</CardTitle>
                  <CardDescription>Your scheduled appointments</CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div>Loading appointments...</div>
                  ) : appointments.length > 0 ? (
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between border-b pb-2">
                        <div>
                            <p className="font-medium">
                              {appointment.doctorName}
                              {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                                  <Video className="mr-1 h-3 w-3" />
                                  Live Now
                                </span>
                              )}
                            </p>
                          <p className="text-sm text-muted-foreground">
                              {formatAppointmentDate(appointment.appointmentTime)} at {formatAppointmentTime(appointment.appointmentTime)}
                          </p>
                            <p className="text-xs text-muted-foreground">{appointment.clinicName}</p>
                        </div>
                        <div className="flex flex-col items-end space-y-1">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                                appointment.status === "CONFIRMED"
                                ? "bg-green-100 text-green-800"
                                  : appointment.status === "PENDING"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : appointment.status === "CANCELLED"
                                  ? "bg-red-100 text-red-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {appointment.status}
                          </span>
                          <div className="flex space-x-1">
                              {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                              <Button size="sm" variant="outline" className="h-7 px-2 text-xs">
                                <Video className="mr-1 h-3 w-3" />
                                Join
                              </Button>
                            )}
                              {(appointment.status === "PENDING") && (
                            <Button size="sm" variant="destructive" className="h-7 px-2 text-xs" onClick={() => confirmCancelAppointment(appointment)}>
                              Cancel
                            </Button>
                              )}
                            </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  ) : (
                    <p>No appointments scheduled. Book your first appointment now!</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Appointment Management</CardTitle>
                  <CardDescription>View, schedule and manage your appointments</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => router.push('/patient/appointments')} variant="outline">
                    View All
                  </Button>
                  <Button onClick={() => router.push('/patient/book')}>Book New Appointment</Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div>Loading appointments...</div>
                ) : appointments.length > 0 ? (
                <div className="space-y-4">
                    {appointments.slice(0, 3).map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between border-b pb-4">
                      <div>
                          <p className="font-medium">
                            {appointment.doctorName}
                            {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                                <Video className="mr-1 h-3 w-3" />
                                Live Now
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatAppointmentDate(appointment.appointmentTime)} at {formatAppointmentTime(appointment.appointmentTime)}
                          </p>
                          <p className="text-xs text-muted-foreground">{appointment.clinicName}</p>
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              appointment.status === "CONFIRMED"
                                ? "bg-green-100 text-green-800"
                                : appointment.status === "PENDING"
                                ? "bg-yellow-100 text-yellow-800"
                                : appointment.status === "CANCELLED"
                                ? "bg-red-100 text-red-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {appointment.status}
                          </span>
                          <div className="flex space-x-1">
                            {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                              <Button size="sm" variant="outline" className="h-7 px-2 text-xs">
                                <Video className="mr-1 h-3 w-3" />
                                Join
                              </Button>
                            )}
                            {(appointment.status === "CONFIRMED" || appointment.status === "PENDING") && (
                              <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => router.push('/patient/appointments')}>
                                Manage
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {appointments.length > 3 && (
                      <div className="flex justify-center mt-4">
                        <Button variant="outline" onClick={() => router.push('/patient/appointments')}>
                          View All {appointments.length} Appointments
                        </Button>
                      </div>
                    )}
                    </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="mb-4">No appointments scheduled. Book your first appointment now!</p>
                    <Button onClick={() => router.push('/patient/book')}>Book Appointment</Button>
                </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="records" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Medical Records</CardTitle>
                <CardDescription>Access your health information</CardDescription>
              </CardHeader>
              <CardContent>
                <p>
                  Medical records and health history interface would appear here, allowing you to view your appointment
                  history and track your past consultations.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment Management</CardTitle>
                <CardDescription>Manage payments for your appointments</CardDescription>
              </CardHeader>
              <CardContent>
                <p>
                  Payment interface would appear here, allowing you to pay for appointments through a secure online
                  payment system and view payment history.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="video" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Video Consultations</CardTitle>
                <CardDescription>Join video appointments with your doctor</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div>Loading appointments...</div>
                ) : appointments.filter(a => isAppointmentActive(a) && a.status === "CONFIRMED").length > 0 ? (
                  <div className="space-y-4">
                    <h3 className="font-medium text-green-600 mb-4">Active Video Consultations</h3>
                    {appointments
                      .filter(a => isAppointmentActive(a) && a.status === "CONFIRMED")
                      .map((appointment) => (
                        <div key={appointment.id} className="flex items-center justify-between border-b pb-4">
                          <div>
                            <p className="font-medium">{appointment.doctorName}</p>
                            <p className="text-sm text-muted-foreground">
                              From {formatAppointmentTime(appointment.appointmentTime)} to {formatAppointmentTime(appointment.endTime)}
                            </p>
                            <p className="text-xs text-muted-foreground">{appointment.clinicName}</p>
                          </div>
                          <div>
                            <Button size="sm" className="px-4">
                              <Video className="mr-2 h-4 w-4" />
                              Join Now
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p>No active video consultations at the moment.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      {/* Cancel Appointment Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                Are you sure you want to cancel this appointment? This action cannot be undone.
                {selectedAppointment && (
                  <div className="mt-2 p-3 bg-muted rounded-md">
                    <span className="block font-medium">{selectedAppointment.doctorName}</span>
                    <span className="block">{formatDate(selectedAppointment.appointmentTime)} at {formatTime(selectedAppointment.appointmentTime)}</span>
                    <span className="block">{selectedAppointment.clinicName}</span>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, Keep Appointment</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelAppointment}
              disabled={cancelLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {cancelLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Yes, Cancel Appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  )
}