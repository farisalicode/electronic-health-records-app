"use client"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import axios from "axios"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, Users, Bell, Video, CalendarClock, Loader2, User, FileText, Plus } from "lucide-react"
import { useUser } from "@/context/UserContext"
import { format, parseISO, isToday, isWithinInterval } from "date-fns"
import { Badge } from "@/components/ui/badge"

// Interfaces
interface Appointment {
  id: number;
  doctorName: string;
  patientName: string;
  clinicName: string;
  appointmentTime: string;
  endTime: string;
  status: string;
}

export default function DoctorDashboard() {
  const router = useRouter()
  const { userInfo } = useUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([])
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([])
  const [currentAppointment, setCurrentAppointment] = useState<Appointment | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [availabilities, setAvailabilities] = useState<any[]>([])
  const [loadingAvailabilities, setLoadingAvailabilities] = useState(false)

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
        const allAppointments = response.data
        setAppointments(allAppointments)
        
        // Filter today's appointments
        const today = new Date()
        const todayApps = allAppointments.filter((app: Appointment) => {
          try {
            const appDate = parseISO(app.appointmentTime)
            return appDate.getDate() === today.getDate() && 
                   appDate.getMonth() === today.getMonth() &&
                   appDate.getFullYear() === today.getFullYear()
          } catch {
            return false
          }
        })
        setTodayAppointments(todayApps)
        
        // Filter pending appointments
        const pending = allAppointments.filter((app: Appointment) => app.status === "PENDING")
        setPendingAppointments(pending)
        
        // Find current or next appointment
        const now = new Date()
        
        // First check if there's an active appointment
        const activeApps = allAppointments.filter((app: Appointment) => {
          try {
            return isAppointmentActive(app) && app.status === "CONFIRMED"
          } catch {
            return false
          }
        })
        
        if (activeApps.length > 0) {
          setCurrentAppointment(activeApps[0])
        } else {
          // Find the next upcoming appointment
          const upcomingApps = allAppointments
            .filter((app: Appointment) => app.status === "CONFIRMED" && parseISO(app.appointmentTime) > now)
            .sort((a: Appointment, b: Appointment) => 
              parseISO(a.appointmentTime).getTime() - parseISO(b.appointmentTime).getTime()
            )
          
          if (upcomingApps.length > 0) {
            setCurrentAppointment(upcomingApps[0])
          }
        }
      } catch (error) {
        console.error("Error fetching appointments:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [userInfo?.id])

  // Fetch doctor availabilities
  useEffect(() => {
    const fetchAvailabilities = async () => {
      if (!userInfo?.id) return
      
      try {
        setLoadingAvailabilities(true)
        const response = await axios.get(`http://localhost:8080/ehr-app/availability/doctor/${userInfo.id}`)
        setAvailabilities(response.data || [])
      } catch (error) {
        console.error("Error fetching availabilities:", error)
      } finally {
        setLoadingAvailabilities(false)
      }
    }

    fetchAvailabilities()
  }, [userInfo?.id])

  // Check if appointment is currently active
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

  // Format functions
  const formatDate = (dateString: string): string => {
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

  const formatTime = (dateString: string): string => {
    try {
      const date = parseISO(dateString)
      return format(date, "h:mm a")
    } catch (e) {
      return ""
    }
  }

  // Format day and time for availability display
  const formatAvailabilityDay = (dateString: string): string => {
    try {
      const date = parseISO(dateString)
      return format(date, "EEEE, MMMM d, yyyy")
    } catch (e) {
      return dateString
    }
  }

  // Handle appointment confirmation
  const confirmAppointment = async (appointmentId: number) => {
    try {
      await axios.put(
        `http://localhost:8080/ehr-app/appointment/${appointmentId}/status`,
        { status: "CONFIRMED" }
      )
      
      // Refresh appointments
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo?.id}`)
      const allAppointments = response.data
      setAppointments(allAppointments)
      
      // Update pending appointments
      const pending = allAppointments.filter((app: Appointment) => app.status === "PENDING")
      setPendingAppointments(pending)
      
      // Update today's appointments
      const today = new Date()
      const todayApps = allAppointments.filter((app: Appointment) => {
        try {
          const appDate = parseISO(app.appointmentTime)
          return appDate.getDate() === today.getDate() && 
                 appDate.getMonth() === today.getMonth() &&
                 appDate.getFullYear() === today.getFullYear()
        } catch {
          return false
        }
      })
      setTodayAppointments(todayApps)
      
      // Update current or next appointment
      const now = new Date()
      const activeApps = allAppointments.filter((app: Appointment) => {
        try {
          return isAppointmentActive(app) && app.status === "CONFIRMED"
        } catch {
          return false
        }
      })
      
      if (activeApps.length > 0) {
        setCurrentAppointment(activeApps[0])
      } else {
        const upcomingApps = allAppointments
          .filter((app: Appointment) => app.status === "CONFIRMED" && parseISO(app.appointmentTime) > now)
          .sort((a: Appointment, b: Appointment) => 
            parseISO(a.appointmentTime).getTime() - parseISO(b.appointmentTime).getTime()
          )
        
        if (upcomingApps.length > 0) {
          setCurrentAppointment(upcomingApps[0])
        } else {
          setCurrentAppointment(null)
        }
      }
    } catch (error) {
      console.error("Error confirming appointment:", error)
      alert("Failed to confirm appointment. Please try again.")
    }
  }

  // Handle appointment rejection
  const rejectAppointment = async (appointmentId: number) => {
    try {
      await axios.put(
        `http://localhost:8080/ehr-app/appointment/${appointmentId}/status`,
        { status: "REJECTED" }
      )
      
      // Refresh appointments
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo?.id}`)
      setAppointments(response.data)
      
      // Update pending appointments
      const pending = response.data.filter((app: Appointment) => app.status === "PENDING")
      setPendingAppointments(pending)
      
    } catch (error) {
      console.error("Error rejecting appointment:", error)
      alert("Failed to reject appointment. Please try again.")
    }
  }

  return (
    <DashboardLayout userRole="doctor" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Doctor Dashboard</h2>
          <div className="flex items-center space-x-2">
            <Button variant="outline" className="mr-2" onClick={() => router.push('/doctor/availability')}>
              <CalendarClock className="mr-2 h-4 w-4" />
              Set Availability
            </Button>
            <Button onClick={() => router.push('/doctor/appointments')}>
              <Calendar className="mr-2 h-4 w-4" />
              Appointments
              {pendingAppointments.length > 0 && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-foreground text-primary text-[10px]">
                  {pendingAppointments.length}
                </span>
              )}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 relative z-10 bg-background">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="patients">Patients</TabsTrigger>
            <TabsTrigger value="records">Medical Records</TabsTrigger>
            <TabsTrigger value="availability">Availability</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2">Loading dashboard...</span>
              </div>
            ) : (
              <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Card className="md:col-span-1 lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                      <div className="text-2xl font-bold">{todayAppointments.length}</div>
                      <p className="text-xs text-muted-foreground">
                        {pendingAppointments.length > 0 && `${pendingAppointments.length} pending confirmation`}
                      </p>
                </CardContent>
              </Card>

                  <Card className="md:col-span-1 lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Next Appointment</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                      {currentAppointment ? (
                        <>
                          <div className="text-2xl font-bold">
                            {formatDate(currentAppointment.appointmentTime)}
                          </div>
                          <p className="text-xs text-muted-foreground flex items-center">
                            <User className="h-3 w-3 mr-1" /> 
                            {currentAppointment.patientName}
                            {" - "}{currentAppointment.clinicName}
                          </p>
                          {isAppointmentActive(currentAppointment) && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="mt-2 h-7 px-2 text-xs"
                              onClick={() => router.push('/doctor/appointments?tab=active')}
                            >
                              <Video className="mr-1 h-3 w-3" />
                              Join Now
                            </Button>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="text-2xl font-bold">No upcoming</div>
                          <p className="text-xs text-muted-foreground">Set your availability</p>
                        </>
                      )}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                  <CardTitle>Today's Appointments</CardTitle>
                        <CardDescription>You have {todayAppointments.length} appointments scheduled for today</CardDescription>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => router.push('/doctor/appointments?tab=today')}>
                        View All
                      </Button>
                </CardHeader>
                <CardContent>
                      {todayAppointments.length > 0 ? (
                  <div className="space-y-4">
                          {todayAppointments.slice(0, 4).map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between border-b pb-2">
                        <div>
                                <p className="font-medium">{appointment.patientName}</p>
                                <p className="text-sm text-muted-foreground">{formatTime(appointment.appointmentTime)}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                                <Badge 
                                  className={
                                    appointment.status === "CONFIRMED" ? "bg-green-100 text-green-800" :
                                    appointment.status === "PENDING" ? "bg-yellow-100 text-yellow-800" :
                                    "bg-blue-100 text-blue-800"
                                  }
                          >
                            {appointment.status}
                                </Badge>
                                {appointment.status === "PENDING" && (
                            <div className="flex space-x-1">
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="h-6 px-2 text-xs"
                                      onClick={() => confirmAppointment(appointment.id)}
                                    >
                                Confirm
                              </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="h-6 px-2 text-xs"
                                      onClick={() => rejectAppointment(appointment.id)}
                                    >
                                      Reject
                              </Button>
                            </div>
                          )}
                                {appointment.status === "CONFIRMED" && isAppointmentActive(appointment) && (
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="h-6 px-2 text-xs"
                                    onClick={() => router.push('/doctor/appointments?tab=active')}
                                  >
                              <Video className="mr-1 h-3 w-3" />
                              Join
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                          {todayAppointments.length > 4 && (
                            <Button 
                              variant="ghost" 
                              className="w-full mt-2"
                              onClick={() => router.push('/doctor/appointments?tab=today')}
                            >
                              View all {todayAppointments.length} appointments
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="py-6 text-center text-muted-foreground">
                          No appointments scheduled for today
                  </div>
                      )}
                </CardContent>
              </Card>

              <Card className="col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle>Pending Requests</CardTitle>
                        <CardDescription>You have {pendingAppointments.length} pending appointment requests</CardDescription>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => router.push('/doctor/appointments?tab=pending')}
                      >
                        View All
                      </Button>
                </CardHeader>
                <CardContent>
                      {pendingAppointments.length > 0 ? (
                  <div className="space-y-4">
                          {pendingAppointments.slice(0, 3).map((appointment) => (
                            <div key={appointment.id} className="flex items-start space-x-4 border-b pb-4">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                                  <p className="text-sm font-medium">{appointment.patientName}</p>
                                  <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                          </div>
                                <p className="text-sm text-muted-foreground">
                                  {formatDate(appointment.appointmentTime)} at {formatTime(appointment.appointmentTime)}
                                </p>
                                <p className="text-xs text-muted-foreground">{appointment.clinicName}</p>
                                <div className="mt-2 flex space-x-2">
                                  <Button 
                                    size="sm" 
                                    className="h-7 px-3 text-xs"
                                    onClick={() => confirmAppointment(appointment.id)}
                                  >
                                    Confirm
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="h-7 px-3 text-xs"
                                    onClick={() => rejectAppointment(appointment.id)}
                                  >
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                          {pendingAppointments.length > 3 && (
                            <Button 
                              variant="ghost" 
                              className="w-full mt-2"
                              onClick={() => router.push('/doctor/appointments?tab=pending')}
                            >
                              View all {pendingAppointments.length} pending requests
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="py-6 text-center text-muted-foreground">
                          No pending appointment requests
                      </div>
                      )}
                </CardContent>
              </Card>
            </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="appointments" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Appointment Management</CardTitle>
                  <CardDescription>Manage your schedule and appointments</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => router.push('/doctor/availability')}>
                  <CalendarClock className="mr-2 h-4 w-4" />
                  Set Availability
                  </Button>
                  <Button onClick={() => router.push('/doctor/appointments')}>
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div onClick={() => router.push('/doctor/appointments?tab=today')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <Calendar className="mr-2 h-5 w-5" />
                      Today's Appointments
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {loading ? "Loading..." : `${todayAppointments.length} appointments scheduled for today`}
                    </p>
                  </div>
                  
                  <div onClick={() => router.push('/doctor/appointments?tab=pending')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <Clock className="mr-2 h-5 w-5" />
                      Pending Requests
                      {!loading && pendingAppointments.length > 0 && (
                        <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                          {pendingAppointments.length}
                        </span>
                      )}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {loading ? "Loading..." : `${pendingAppointments.length} pending appointment requests`}
                    </p>
                  </div>
                  
                  <div onClick={() => router.push('/doctor/appointments?tab=active')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <Video className="mr-2 h-5 w-5" />
                      Active Appointments
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {loading ? "Loading..." : "Join your active video consultations"}
                    </p>
                  </div>
                  
                  <div onClick={() => router.push('/doctor/appointments?tab=completed')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <Users className="mr-2 h-5 w-5" />
                      Completed Appointments
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {loading ? "Loading..." : "View records for completed appointments"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patients" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Patient Management</CardTitle>
                  <CardDescription>View and manage your patient records</CardDescription>
                </div>
                <Button onClick={() => router.push('/doctor/patients')}>
                  View All Patients
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div onClick={() => router.push('/doctor/patients')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <User className="mr-2 h-5 w-5" />
                      Patient List
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      View a complete list of your patients and their records
                    </p>
                  </div>
                  
                  <div onClick={() => router.push('/doctor/records')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <FileText className="mr-2 h-5 w-5" />
                      Medical Records
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      Manage medical records for your patients
                    </p>
                  </div>
                  
                  <div onClick={() => router.push('/doctor/appointments?tab=completed')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <Calendar className="mr-2 h-5 w-5" />
                      Appointment History
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      View your completed appointments and their outcomes
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="records" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                <CardTitle>Medical Records</CardTitle>
                <CardDescription>Access and update patient medical records</CardDescription>
                </div>
                <Button onClick={() => router.push('/doctor/records')}>
                  Manage Records
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <div onClick={() => router.push('/doctor/records')} className="rounded-lg border p-4 cursor-pointer hover:bg-accent transition-colors">
                    <h3 className="font-medium text-lg mb-1 flex items-center">
                      <FileText className="mr-2 h-5 w-5" />
                      All Records
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      View and manage all medical records you've created
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="availability" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Availability Management</CardTitle>
                  <CardDescription>Set your availability for appointments</CardDescription>
                </div>
                <Button onClick={() => router.push('/doctor/availability')}>
                  Manage Availability
                </Button>
              </CardHeader>
              <CardContent>
                {loadingAvailabilities ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2">Loading availabilities...</span>
                  </div>
                ) : availabilities.length > 0 ? (
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium">Your current availability schedule:</h3>
                    <div className="grid gap-2">
                      {availabilities
                        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                        .map((availability) => {
                          const day = formatAvailabilityDay(availability.startTime)
                          const startTime = formatTime(availability.startTime)
                          const endTime = formatTime(availability.endTime)
                          
                          return (
                            <div 
                              key={availability.id} 
                              className="flex justify-between border rounded-md p-3 hover:bg-accent transition-colors"
                            >
                              <div className="flex items-center">
                                <Calendar className="h-4 w-4 mr-2 text-primary" />
                                <span className="font-medium">{day}</span>
                              </div>
                              <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                                <span>{startTime} - {endTime}</span>
                                <Badge variant="outline" className="ml-2">{availability.clinicName}</Badge>
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="py-6 text-center space-y-2">
                    <p className="text-muted-foreground">
                      You haven't set any availabilities yet. Set your availability schedule so patients can book appointments.
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={() => router.push('/doctor/availability')}
                      className="mt-2"
                    >
                      <CalendarClock className="mr-2 h-4 w-4" />
                      Set Availability
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}