"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUser } from "@/context/UserContext"
import { format, parseISO, isWithinInterval, isPast } from "date-fns"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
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
  CalendarClock,
  FileText,
  User,
  FileEdit,
  Printer,
  Phone,
  Filter,
  X
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "react-toastify"
import { openVideoCallWindow } from "@/utils/windowUtils"

// Interfaces
interface Appointment {
  id: number;
  doctorName: string;
  patientName: string;
  clinicName: string;
  appointmentTime: string;
  endTime: string;
  status: string;
  patientId: number;
  doctorId: number;
  clinicId: number;
}

interface AppointmentRecord {
  id?: number;
  appointmentId: number;
  doctorNotes: string;
  diagnosis: string;
  prescriptions: string;
  labRequests: string;
}

export default function DoctorAppointmentsPage() {
  const router = useRouter()
  const { userInfo } = useUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [selectedTab, setSelectedTab] = useState("all")
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [appointmentRecord, setAppointmentRecord] = useState<AppointmentRecord>({
    appointmentId: 0,
    doctorNotes: "",
    diagnosis: "",
    prescriptions: "",
    labRequests: ""
  })
  const [recordLoading, setRecordLoading] = useState(false)
  const [recordSaving, setRecordSaving] = useState(false)
  const [showRecordDialog, setShowRecordDialog] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)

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
        const response = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo.id}`)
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
      setEditMode(false)
    } catch (error) {
      console.error("Error fetching appointment record:", error)
      // If record doesn't exist yet, initialize an empty one
      setAppointmentRecord({
        appointmentId: appointmentId,
        doctorNotes: "",
        diagnosis: "",
        prescriptions: "",
        labRequests: ""
      })
      setEditMode(true)
    } finally {
      setRecordLoading(false)
    }
  }

  // Save appointment record
  const saveAppointmentRecord = async () => {
    if (!selectedAppointment) return
    
    setRecordSaving(true)
    try {
      const method = appointmentRecord.id ? 'put' : 'post'
      const endpoint = appointmentRecord.id 
        ? `http://localhost:8080/ehr-app/appointment-record/${appointmentRecord.id}`
        : `http://localhost:8080/ehr-app/appointment-record/create`
      
      await axios[method](endpoint, appointmentRecord)
      
      // Always update the appointment status to COMPLETED when Save and Complete is clicked
      if (selectedAppointment.status !== "COMPLETED") {
        await updateAppointmentStatus(selectedAppointment.id, "COMPLETED")
      }
      
      setEditMode(false)
      
      // Refresh appointments list
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo?.id}`)
      setAppointments(response.data)
      
      // Close the dialog after saving and completing
      setShowRecordDialog(false)
      
    } catch (error) {
      console.error("Error saving appointment record:", error)
      alert("Failed to save appointment record. Please try again.")
    } finally {
      setRecordSaving(false)
    }
  }

  // Handle appointment status update
  const updateAppointmentStatus = async (appointmentId: number, status: string) => {
    setActionLoading(true)
    try {
      await axios.put(
        `http://localhost:8080/ehr-app/appointment/${appointmentId}/status`,
        { status: status }
      )
      
      // Update the appointment in the local state
      setAppointments(appointments.map(app => 
        app.id === appointmentId
          ? { ...app, status: status } 
          : app
      ))
      
      setShowConfirmDialog(false)
      setShowCancelDialog(false)
    } catch (error) {
      console.error(`Error updating appointment status to ${status}:`, error)
      alert(`Failed to update appointment status to ${status}. Please try again.`)
    } finally {
      setActionLoading(false)
    }
  }

  // View or edit appointment record
  const openAppointmentRecord = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    fetchAppointmentRecord(appointment.id)
    setShowRecordDialog(true)
  }

  // Confirm appointment
  const confirmAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setShowConfirmDialog(true)
  }

  // Reject appointment
  const cancelAppointment = (appointment: Appointment) => {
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

  // Check if appointment is ready for editing (time has started or already past)
  const canEditAppointmentRecord = (appointment: Appointment): boolean => {
    try {
      const startTime = parseISO(appointment.appointmentTime)
      return isPast(startTime) || isWithinInterval(currentTime, {
        start: startTime,
        end: parseISO(appointment.endTime)
      })
    } catch (e) {
      return false
    }
  }

  // Filter appointments based on selected tab
  const filteredAppointments = appointments.filter(appointment => {
    if (selectedTab === "all") return true
    if (selectedTab === "today") {
      try {
        const appointmentDate = parseISO(appointment.appointmentTime)
        const today = new Date()
        return appointmentDate.getDate() === today.getDate() && 
               appointmentDate.getMonth() === today.getMonth() &&
               appointmentDate.getFullYear() === today.getFullYear()
      } catch {
        return false
      }
    }
    if (selectedTab === "pending") return appointment.status === "PENDING"
    if (selectedTab === "upcoming") return ["CONFIRMED"].includes(appointment.status)
    if (selectedTab === "completed") return appointment.status === "COMPLETED"
    if (selectedTab === "active") return isAppointmentActive(appointment) && appointment.status === "CONFIRMED"
    return true
  })

  return (
    <DashboardLayout userRole="doctor" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Appointments</h2>
            <p className="text-muted-foreground">
              Manage your appointments and patient records
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/doctor/availability')}>
            <CalendarClock className="mr-2 h-4 w-4" />
            Manage Availability
          </Button>
        </div>

        <Tabs 
          defaultValue="all" 
          className="space-y-4"
          onValueChange={setSelectedTab}
          value={selectedTab}
        >
          <TabsList className="grid grid-cols-3 md:grid-cols-6 relative z-10 bg-background">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="pending" className="relative">
              Pending
              {appointments.filter(a => a.status === "PENDING").length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  {appointments.filter(a => a.status === "PENDING").length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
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
                  {selectedTab === "today" && "Today's Appointments"}
                  {selectedTab === "pending" && "Pending Appointment Requests"}
                  {selectedTab === "upcoming" && "Upcoming Appointments"}
                  {selectedTab === "completed" && "Completed Appointments"}
                  {selectedTab === "active" && "Active Appointments"}
                </CardTitle>
                <CardDescription>
                  {selectedTab === "all" && "View and manage all your appointments"}
                  {selectedTab === "today" && "Appointments scheduled for today"}
                  {selectedTab === "pending" && "Appointment requests waiting for your confirmation"}
                  {selectedTab === "upcoming" && "Your confirmed upcoming appointments"}
                  {selectedTab === "completed" && "Past appointments that have been completed"}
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
                              <p className="font-semibold text-lg">
                                <User className="inline mr-2 h-4 w-4" />
                                {appointment.patientName}
                              </p>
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
                            
                            <div className="flex gap-2 mt-2">
                              {/* Pending appointments - Confirm/Reject */}
                              {appointment.status === "PENDING" && (
                                <>
                                  <Button 
                                    size="sm" 
                                    onClick={() => confirmAppointment(appointment)}
                                  >
                                    <CheckCircle2 className="mr-1 h-4 w-4" />
                                    Confirm
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => cancelAppointment(appointment)}
                                  >
                                    <XCircle className="mr-1 h-4 w-4" />
                                    Reject
                                  </Button>
                                </>
                              )}
                              
                              {/* Active confirmed appointments - Join */}
                              {isAppointmentActive(appointment) && appointment.status === "CONFIRMED" && (
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openVideoCallWindow(appointment.id.toString())
                                  }}
                                  className="ml-2"
                                >
                                  <Video className="mr-1 h-4 w-4" />
                                  Join Video
                                </Button>
                              )}
                              
                              {/* Add record for confirmed appointments */}
                              {appointment.status === "CONFIRMED" && (
                                <Button 
                                  size="sm" 
                                  variant={isAppointmentActive(appointment) ? "default" : "outline"}
                                  onClick={() => openAppointmentRecord(appointment)}
                                >
                                  <FileText className="mr-1 h-4 w-4" />
                                  {isAppointmentActive(appointment) ? "Add Record" : "View/Edit Record"}
                                </Button>
                              )}
                              
                              {/* View record for completed appointments */}
                              {appointment.status === "COMPLETED" && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => openAppointmentRecord(appointment)}
                                >
                                  <FileText className="mr-1 h-4 w-4" />
                                  View Record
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
                      {selectedTab === "all" && "You don't have any appointments at the moment."}
                      {selectedTab === "today" && "You don't have any appointments scheduled for today."}
                      {selectedTab === "pending" && "You don't have any pending appointment requests."}
                      {selectedTab === "upcoming" && "You don't have any upcoming appointments."}
                      {selectedTab === "completed" && "You don't have any completed appointments."}
                      {selectedTab === "active" && "You don't have any active appointments right now."}
                    </p>
                    <Button 
                      className="mt-4"
                      variant="outline"
                      onClick={() => router.push('/doctor/availability')}
                    >
                      <CalendarClock className="mr-2 h-4 w-4" />
                      Manage Availability
                    </Button>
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
            <DialogTitle>
              {selectedAppointment?.status === "COMPLETED" 
                ? "Appointment Record" 
                : "Medical Record"}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="mt-1">
                {selectedAppointment && (
                  <>
                    <span className="block">Patient: {selectedAppointment.patientName}</span>
                    <span className="block">Date: {formatDate(selectedAppointment.appointmentTime)} at {formatTime(selectedAppointment.appointmentTime)}</span>
                    <span className="block">Clinic: {selectedAppointment.clinicName}</span>
                    {selectedAppointment?.status !== "COMPLETED" && !canEditAppointmentRecord(selectedAppointment) && (
                      <div className="mt-2 text-amber-500 font-medium">
                        <Clock className="inline-block mr-1 h-4 w-4" />
                        You can edit this record only when the appointment time starts.
                      </div>
                    )}
                  </>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          
          {recordLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-2">Loading record...</span>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="diagnosis" className="text-sm font-medium">Diagnosis</Label>
                <Textarea 
                  id="diagnosis"
                  disabled={(selectedAppointment?.status === "COMPLETED" || (selectedAppointment && !canEditAppointmentRecord(selectedAppointment))) ?? false}
                  value={appointmentRecord.diagnosis} 
                  onChange={(e) => setAppointmentRecord({...appointmentRecord, diagnosis: e.target.value})}
                  placeholder="Enter diagnosis"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="prescriptions" className="text-sm font-medium">Prescriptions</Label>
                <Textarea 
                  id="prescriptions"
                  disabled={(selectedAppointment?.status === "COMPLETED" || (selectedAppointment && !canEditAppointmentRecord(selectedAppointment))) ?? false}
                  value={appointmentRecord.prescriptions} 
                  onChange={(e) => setAppointmentRecord({...appointmentRecord, prescriptions: e.target.value})}
                  placeholder="Enter prescriptions"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="labRequests" className="text-sm font-medium">Lab Requests</Label>
                <Textarea 
                  id="labRequests"
                  disabled={(selectedAppointment?.status === "COMPLETED" || (selectedAppointment && !canEditAppointmentRecord(selectedAppointment))) ?? false}
                  value={appointmentRecord.labRequests} 
                  onChange={(e) => setAppointmentRecord({...appointmentRecord, labRequests: e.target.value})}
                  placeholder="Enter lab requests"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="doctorNotes" className="text-sm font-medium">Doctor's Notes</Label>
                <Textarea 
                  id="doctorNotes"
                  disabled={(selectedAppointment?.status === "COMPLETED" || (selectedAppointment && !canEditAppointmentRecord(selectedAppointment))) ?? false}
                  value={appointmentRecord.doctorNotes} 
                  onChange={(e) => setAppointmentRecord({...appointmentRecord, doctorNotes: e.target.value})}
                  placeholder="Enter notes"
                  className="mt-1"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            {selectedAppointment?.status !== "COMPLETED" && selectedAppointment && canEditAppointmentRecord(selectedAppointment) && (
              <div className="flex flex-col space-y-2 sm:space-y-0 sm:space-x-2 sm:flex-row sm:justify-end w-full">
                <Button 
                  variant="outline" 
                  onClick={async () => {
                    if (!selectedAppointment) return;
                    
                    setRecordSaving(true);
                    try {
                      const method = appointmentRecord.id ? 'put' : 'post';
                      const endpoint = appointmentRecord.id 
                        ? `http://localhost:8080/ehr-app/appointment-record/${appointmentRecord.id}`
                        : `http://localhost:8080/ehr-app/appointment-record/create`;
                      
                      await axios[method](endpoint, appointmentRecord);
                      
                      toast.success("Medical record saved successfully");
                      
                      // Refresh the record
                      await fetchAppointmentRecord(selectedAppointment.id);
                      
                    } catch (error) {
                      console.error("Error saving appointment record:", error);
                      toast.error("Failed to save medical record. Please try again.");
                    } finally {
                      setRecordSaving(false);
                    }
                  }}
                  disabled={recordSaving}
                >
                  {recordSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save
                </Button>
                <Button 
                  variant="default" 
                  onClick={saveAppointmentRecord}
                  disabled={recordSaving}
                >
                  {recordSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save & Complete
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Appointment Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Appointment</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                Are you sure you want to confirm this appointment?
                {selectedAppointment && (
                  <div className="mt-2 p-3 bg-muted rounded-md">
                    <span className="block font-medium">Patient: {selectedAppointment.patientName}</span>
                    <span className="block">{formatDate(selectedAppointment.appointmentTime)} at {formatTime(selectedAppointment.appointmentTime)}</span>
                    <span className="block">Clinic: {selectedAppointment.clinicName}</span>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedAppointment && updateAppointmentStatus(selectedAppointment.id, "CONFIRMED")}
              disabled={actionLoading}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Appointment Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Appointment</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                Are you sure you want to reject this appointment request?
                {selectedAppointment && (
                  <div className="mt-2 p-3 bg-muted rounded-md">
                    <span className="block font-medium">Patient: {selectedAppointment.patientName}</span>
                    <span className="block">{formatDate(selectedAppointment.appointmentTime)} at {formatTime(selectedAppointment.appointmentTime)}</span>
                    <span className="block">Clinic: {selectedAppointment.clinicName}</span>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedAppointment && updateAppointmentStatus(selectedAppointment.id, "REJECTED")}
              disabled={actionLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reject Appointment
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