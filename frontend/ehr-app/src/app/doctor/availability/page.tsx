"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { format, isBefore, addDays, parseISO, isValid, parse } from "date-fns"
import { CalendarIcon, Clock, Check, Trash2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import DashboardLayout from "@/components/dashboard-layout"
import { toast } from "react-toastify"
import { useUser } from "@/context/UserContext"

interface Clinic {
  id: number
  name: string
  address: string
  phone: string
  facilityId: number
}

interface Availability {
  id: number
  doctorId: number
  doctorName: string
  clinicId: number
  clinicName: string
  startTime: string
  endTime: string
}

interface Assignment {
  id: number
  clinic: Clinic
  status: string
}

export default function SetAvailability() {
  const router = useRouter()
  const [userName, setUserName] = useState("")
  const [userId, setUserId] = useState<number | null>(null)
  const [clinics, setClinics] = useState<Clinic[]>([])
  const [availabilities, setAvailabilities] = useState<Availability[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { userInfo } = useUser()

  // Form state
  const [selectedClinic, setSelectedClinic] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [startTime, setStartTime] = useState<string>("")
  const [endTime, setEndTime] = useState<string>("")
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Get user info from context on component mount
  useEffect(() => {
    if (userInfo) {
      setUserName(userInfo.name || "")
      setUserId(userInfo.id ? Number(userInfo.id) : null)
    }
  }, [userInfo])

  // Fetch availabilities for the doctor
  const fetchAvailabilities = async () => {
    if (!userId) return

    try {
      const availabilitiesResponse = await axios.get(`http://localhost:8080/ehr-app/availability/doctor/${userId}`)
      const fetchedAvailabilities: Availability[] = Array.isArray(availabilitiesResponse.data) ? availabilitiesResponse.data : []
      setAvailabilities(fetchedAvailabilities)
    } catch (error) {
      console.error("Error fetching availabilities:", error)
      toast.error("Failed to fetch availabilities")
    }
  }

  // Fetch doctor's assigned clinics and existing availabilities
  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return

      setIsLoading(true)
      try {
        // Fetch active clinic assignments for this doctor
        const assignmentsResponse = await axios.get(`http://localhost:8080/ehr-app/assignments/doctor/${userId}?status=ACTIVE`)
        const activeAssignments: Assignment[] = Array.isArray(assignmentsResponse.data) ? assignmentsResponse.data : []

        // Extract clinics from assignments
        const assignedClinics = activeAssignments.map(assignment => assignment.clinic).filter(clinic => clinic !== null)
        setClinics(assignedClinics)

        // Fetch availabilities
        await fetchAvailabilities()
      } catch (error) {
        console.error("Error fetching data:", error)
        setError("Failed to load your clinic assignments and availabilities. Please try again.")
        toast.error("Failed to load data")
      } finally {
        setIsLoading(false)
      }
    }

    if (userId) {
      fetchData()
    }
  }, [userId])

  // Validate the form
  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!selectedClinic) {
      errors.clinic = "Please select a clinic"
    }

    if (!selectedDate) {
      errors.date = "Please select a date"
    } else {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (isBefore(selectedDate, today)) {
        errors.date = "Date must be in the future"
      }
    }

    if (!startTime) {
      errors.startTime = "Please select a start time"
    }

    if (!endTime) {
      errors.endTime = "Please select an end time"
    }

    if (startTime && endTime) {
      const [startHour, startMinute] = startTime.split(":").map(Number)
      const [endHour, endMinute] = endTime.split(":").map(Number)

      const startMinutes = startHour * 60 + startMinute
      const endMinutes = endHour * 60 + endMinute

      if (startMinutes >= endMinutes) {
        errors.endTime = "End time must be after start time"
      } else if (endMinutes - startMinutes < 30) {
        errors.endTime = "Minimum availability duration is 30 minutes"
      }
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setError(null)

    if (!validateForm() || !userId || !selectedDate) {
      return
    }

    try {
      // Combine date with time
      const dateStr = format(selectedDate, "yyyy-MM-dd")
      
      // Create ISO format strings without timezone conversion
      const startTimeStr = `${dateStr}T${startTime}:00`
      const endTimeStr = `${dateStr}T${endTime}:00`

      const newAvailability = {
        doctorId: userId,
        clinicId: Number(selectedClinic),
        startTime: startTimeStr,
        endTime: endTimeStr
      }

      await axios.post('http://localhost:8080/ehr-app/availability/add', newAvailability)

      // Refetch availabilities
      await fetchAvailabilities()

      toast.success("Availability has been successfully set!")

      // Reset form
      setSelectedClinic("")
      setSelectedDate(undefined)
      setStartTime("")
      setEndTime("")
    } catch (error) {
      console.error("Error setting availability:", error)
      setError("Failed to set availability. Please try again.")
      toast.error("Failed to set availability")
    }
  }

  // Handle availability deletion
  const handleDeleteAvailability = async (id: number) => {
    if (confirm("Are you sure you want to delete this availability?")) {
      try {
        await axios.delete(`http://localhost:8080/ehr-app/availability/${id}`)

        // Refetch availabilities
        await fetchAvailabilities()

        toast.success("Availability deleted successfully")
      } catch (error) {
        console.error("Error deleting availability:", error)
        toast.error("Failed to delete availability")
      }
    }
  }

  // Format date for display
  const formatDisplayDate = (isoString: string) => {
    const date = parseISO(isoString)
    return isValid(date) ? format(date, "MMMM d, yyyy") : isoString
  }

  // Format time for display
  const formatDisplayTime = (isoString: string) => {
    const date = parseISO(isoString)
    return isValid(date) ? format(date, "HH:mm") : isoString
  }

  return (
    <DashboardLayout userRole="doctor" userName={userName}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Set Availability</h2>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Set Availability Form */}
          <Card className="col-span-1 md:col-span-1">
            <CardHeader>
              <CardTitle>Set New Availability</CardTitle>
              <CardDescription>
                Select a clinic, date, and time range when you'll be available for appointments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clinic">Clinic</Label>
                  <Select 
                    value={selectedClinic} 
                    onValueChange={setSelectedClinic}
                    disabled={clinics.length === 0}
                  >
                    <SelectTrigger id="clinic" className="w-full">
                      <SelectValue placeholder={clinics.length === 0 ? "No assigned clinics" : "Select a clinic"} />
                    </SelectTrigger>
                    <SelectContent>
                      {clinics.map((clinic) => (
                        <SelectItem key={clinic.id} value={clinic.id.toString()}>
                          {clinic.name} - {clinic.address}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formErrors.clinic && <p className="text-sm text-red-500">{formErrors.clinic}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal" id="date">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : "Select a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        disabled={(date) => isBefore(date, addDays(new Date(), 0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {formErrors.date && <p className="text-sm text-red-500">{formErrors.date}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="startTime"
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="pl-10"
                        step="900" // 15 minute intervals
                      />
                    </div>
                    {formErrors.startTime && <p className="text-sm text-red-500">{formErrors.startTime}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endTime">End Time</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="endTime"
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="pl-10"
                        step="900" // 15 minute intervals
                      />
                    </div>
                    {formErrors.endTime && <p className="text-sm text-red-500">{formErrors.endTime}</p>}
                  </div>
                </div>
              </form>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleSubmit} 
                className="w-full"
                disabled={clinics.length === 0}
              >
                Set Availability
              </Button>
            </CardFooter>
          </Card>

          {/* Instructions Card */}
          <Card className="col-span-1 md:col-span-1">
            <CardHeader>
              <CardTitle>Instructions</CardTitle>
              <CardDescription>How to set your availability</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium">1. Select a Clinic</h3>
                <p className="text-sm text-muted-foreground">
                  Choose one of the clinics you're assigned to from the dropdown menu.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-medium">2. Choose a Date</h3>
                <p className="text-sm text-muted-foreground">
                  Select a future date when you'll be available for appointments.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-medium">3. Set Time Range</h3>
                <p className="text-sm text-muted-foreground">
                  Specify the start and end times for your availability window (minimum 30 minutes).
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Status Card */}
          <Card className="col-span-1 md:col-span-1">
            <CardHeader>
              <CardTitle>Status</CardTitle>
              <CardDescription>Your current availability status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <p>Loading your data...</p>
              ) : clinics.length === 0 ? (
                <Alert variant="default">
                  <AlertTitle>No Clinic Assignments</AlertTitle>
                  <AlertDescription>
                    You haven't been assigned to any clinics yet. Please contact your administrator.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm">
                    You're currently assigned to <strong>{clinics.length}</strong> clinic(s).
                  </p>
                  <p className="text-sm">
                    You have <strong>{availabilities.length}</strong> availability slots set.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Existing Availabilities Table */}
        <Card>
          <CardHeader>
            <CardTitle>Your Scheduled Availabilities</CardTitle>
            <CardDescription>
              These are the times you've set yourself as available for patient appointments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Loading your availabilities...</p>
            ) : availabilities.length === 0 ? (
              <p className="text-center py-4 text-muted-foreground">
                {clinics.length === 0 
                  ? "You need to be assigned to a clinic before setting availability" 
                  : "You haven't set any availabilities yet. Use the form above to set your first availability."}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Clinic</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Start Time</TableHead>
                    <TableHead>End Time</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {availabilities.map((availability) => {
                    const start = parseISO(availability.startTime)
                    const end = parseISO(availability.endTime)
                    const durationMinutes = (end.getTime() - start.getTime()) / (1000 * 60)
                    const durationHours = Math.floor(durationMinutes / 60)
                    const remainingMinutes = durationMinutes % 60
                    const durationText = `${durationHours > 0 ? `${durationHours}h ` : ''}${remainingMinutes}m`

                    return (
                      <TableRow key={availability.id}>
                        <TableCell className="font-medium">
                          {availability.clinicName || clinics.find(c => c.id === availability.clinicId)?.name || "Unknown Clinic"}
                        </TableCell>
                        <TableCell>{formatDisplayDate(availability.startTime)}</TableCell>
                        <TableCell>{formatDisplayTime(availability.startTime)}</TableCell>
                        <TableCell>{formatDisplayTime(availability.endTime)}</TableCell>
                        <TableCell>{durationText}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteAvailability(availability.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}