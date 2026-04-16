"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUser } from "@/context/UserContext"
import { format, parseISO, isWithinInterval } from "date-fns"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
  Video,
  AlertCircle,
  Loader2,
  User
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { openVideoCallWindow } from "@/utils/windowUtils"

// Interfaces
interface Appointment {
  id: number;
  doctorName: string;
  clinicName: string;
  appointmentTime: string;
  endTime: string;
  status: string;
  patientId: number;
  doctorId: number;
  clinicId: number;
}

interface AppointmentRecord {
  id: number;
  appointmentId: number;
  doctorNotes: string;
  diagnosis: string;
  prescriptions: string;
  labRequests: string;
}

export default function PatientAppointmentsPage() {
  const router = useRouter()
  const { userInfo } = useUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [selectedTab, setSelectedTab] = useState("all")
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [appointmentRecord, setAppointmentRecord] = useState<AppointmentRecord | null>(null)
  const [recordLoading, setRecordLoading] = useState(false)
  const [showRecordDialog, setShowRecordDialog] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  // Fetch appointments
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

  // Fetch appointment record
  const fetchAppointmentRecord = async (appointmentId: number) => {
    setRecordLoading(true)
    try {
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment-record/appointment/${appointmentId}`)
      setAppointmentRecord(response.data)
    } catch (error) {
      console.error("Error fetching appointment record:", error)
      setAppointmentRecord(null)
    } finally {
      setRecordLoading(false)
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

  // View appointment record
  const viewAppointmentRecord = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    fetchAppointmentRecord(appointment.id)
    setShowRecordDialog(true)
  }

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

  // Filter appointments based on selected tab
  const filteredAppointments = appointments.filter(appointment => {
    if (selectedTab === "all") return true
    if (selectedTab === "upcoming") return ["PENDING", "CONFIRMED"].includes(appointment.status)
    if (selectedTab === "past") return ["COMPLETED", "CANCELLED", "REJECTED"].includes(appointment.status)
    if (selectedTab === "active") return isAppointmentActive(appointment) && appointment.status === "CONFIRMED"
    return true
  })

  return (
    <DashboardLayout userRole="patient" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">My Appointments</h2>
            <p className="text-muted-foreground">
              View and manage all your appointments
            </p>
          </div>
          <Button onClick={() => router.push('/patient/book')}>Book New Appointment</Button>
        </div>

        <Tabs 
          defaultValue="all" 
          className="space-y-4"
          onValueChange={setSelectedTab}
          value={selectedTab}
        >
          <TabsList className="grid grid-cols-2 md:grid-cols-4 relative z-10 bg-background">
            <TabsTrigger value="all">All Appointments</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
            <TabsTrigger value="active">
              Active Now
              {appointments.filter(a => isAppointmentActive(a) && a.status === "CONFIRMED").length > 0 && (
                <span className="ml-2 flex h-2 w-2 bg-green-500 rounded-full animate-pulse" />
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedTab} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedTab === "all" && "All Appointments"}
                  {selectedTab === "upcoming" && "Upcoming Appointments"}
                  {selectedTab === "past" && "Past Appointments"}
                  {selectedTab === "active" && "Active Appointments"}
                </CardTitle>
                <CardDescription>
                  {selectedTab === "all" && "View all your appointments"}
                  {selectedTab === "upcoming" && "View your confirmed and pending appointments"}
                  {selectedTab === "past" && "View your completed, cancelled and rejected appointments"}
                  {selectedTab === "active" && "Currently active appointments you can join now"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2">Loading appointments...</span>
                  </div>
                ) : filteredAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {filteredAppointments.map((appointment) => (
                      <div 
                        key={appointment.id} 
                        className={`rounded-lg border p-4 ${
                          appointment.status === "REJECTED" 
                            ? "opacity-70 bg-muted" 
                            : ""
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex flex-col space-y-2">
                            <div className="flex items-center">
                              <p className="font-semibold text-lg">{appointment.doctorName}</p>
                              {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                                <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100 py-1">
                                  <Video className="mr-1 h-3 w-3" />
                                  Live Now
                                </Badge>
                              )}
                            </div>
                            <p className="text-muted-foreground">{appointment.clinicName}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(appointment.appointmentTime)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              <span>
                                {formatTime(appointment.appointmentTime)} - {formatTime(appointment.endTime)}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2 items-end">
                            <StatusBadge status={appointment.status} />
                            
                            <div className="flex space-x-2 mt-4 md:mt-0">
                              {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openVideoCallWindow(appointment.id.toString())
                                  }}
                                >
                                  <Video className="mr-1 h-4 w-4" />
                                  Join Video
                                </Button>
                              )}
                              
                              {/* Show View Record button for COMPLETED appointments */}
                              {appointment.status === "COMPLETED" && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => viewAppointmentRecord(appointment)}
                                >
                                  View Record
                                </Button>
                              )}
                              
                              {/* Show Cancel button for PENDING appointments */}
                              {(appointment.status === "PENDING") && (
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => confirmCancelAppointment(appointment)}
                                >
                                  Cancel
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <AlertCircle className="h-10 w-10 text-muted-foreground mb-2" />
                    <h3 className="font-medium text-lg">No appointments found</h3>
                    <p className="text-muted-foreground mt-1 max-w-md">
                      {selectedTab === "all" && "You don't have any appointments yet. Book your first appointment now!"}
                      {selectedTab === "upcoming" && "You don't have any upcoming appointments. Would you like to book one?"}
                      {selectedTab === "past" && "You don't have any past appointments."}
                      {selectedTab === "active" && "You don't have any active appointments right now."}
                    </p>
                    {(selectedTab === "all" || selectedTab === "upcoming") && (
                      <Button 
                        className="mt-4"
                        onClick={() => router.push('/patient/book')}
                      >
                        Book Appointment
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Appointment Record Dialog */}
      <Dialog open={showRecordDialog} onOpenChange={setShowRecordDialog}>
        <DialogContent className="max-w-md md:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Appointment Record</DialogTitle>
            <DialogDescription asChild>
              {selectedAppointment && (
                <div className="mt-1">
                  <span className="block">{formatDate(selectedAppointment.appointmentTime)} at {formatTime(selectedAppointment.appointmentTime)}</span>
                  <span className="block">Dr. {selectedAppointment.doctorName} - {selectedAppointment.clinicName}</span>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          
          {recordLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-2">Loading record...</span>
            </div>
          ) : appointmentRecord ? (
            <div className="space-y-4 py-2">
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">Diagnosis</h4>
                <div className="p-3 bg-muted rounded-md">{appointmentRecord.diagnosis || "No diagnosis recorded"}</div>
              </div>
              
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">Prescriptions</h4>
                <div className="p-3 bg-muted rounded-md whitespace-pre-line">{appointmentRecord.prescriptions || "No prescriptions recorded"}</div>
              </div>
              
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">Lab Requests</h4>
                <div className="p-3 bg-muted rounded-md whitespace-pre-line">{appointmentRecord.labRequests || "No lab requests recorded"}</div>
              </div>
              
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">Doctor's Notes</h4>
                <div className="p-3 bg-muted rounded-md whitespace-pre-line">{appointmentRecord.doctorNotes || "No notes recorded"}</div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center">
              <span>No medical record found for this appointment.</span>
            </div>
          )}
        </DialogContent>
      </Dialog>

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

// Component for appointment status badge
function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "CONFIRMED":
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Confirmed
        </Badge>
      )
    case "PENDING":
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
          Pending
        </Badge>
      )
    case "CANCELLED":
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
          <XCircle className="mr-1 h-3 w-3" />
          Cancelled
        </Badge>
      )
    case "REJECTED":
      return (
        <Badge className="bg-slate-100 text-slate-800 hover:bg-slate-100">
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>
      )
    case "COMPLETED":
      return (
        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Completed
        </Badge>
      )
    default:
      return (
        <Badge>
          {status}
        </Badge>
      )
  }
} 