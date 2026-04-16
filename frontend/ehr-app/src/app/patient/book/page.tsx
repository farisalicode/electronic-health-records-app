"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { format, parseISO, isWithinInterval, addMinutes } from "date-fns"
import axios from "axios"
import DashboardLayout from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useUser } from "@/context/UserContext"

// Types
interface Doctor {
  userId: number
  name: string
}

interface Clinic {
  id: number
  name: string
  address: string
}

interface Availability {
  id: number
  doctorId: number
  doctorName?: string
  clinicId: number
  clinicName?: string
  startTime: string
  endTime: string
}

export default function BookAppointment() {
  const router = useRouter()
  const { userInfo } = useUser()
  
  // Form state
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [clinics, setClinics] = useState<Clinic[]>([])
  const [availabilities, setAvailabilities] = useState<Availability[]>([])
  const [selectedDoctor, setSelectedDoctor] = useState<string>("")
  const [selectedClinic, setSelectedClinic] = useState<string>("")
  const [selectedAvailability, setSelectedAvailability] = useState<Availability | null>(null)
  const [appointmentTime, setAppointmentTime] = useState<string>("")
  const [duration, setDuration] = useState<string>("30")
  
  // UI state
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Fetch doctors and clinics on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const doctorsResponse = await axios.get("http://localhost:8080/ehr-app/doctors")
        setDoctors(doctorsResponse.data)

        const clinicsResponse = await axios.get("http://localhost:8080/ehr-app/clinics")
        setClinics(clinicsResponse.data)
      } catch (error) {
        console.error("Error fetching initial data:", error)
        alert("Failed to load doctors and clinics. Please try again.")
      }
    }

    fetchData()
  }, [])

  // Fetch availabilities when doctor or clinic are selected
  useEffect(() => {
    const fetchAvailabilities = async () => {
      if (!selectedDoctor && !selectedClinic) return

      setIsLoading(true)
      try {
        let endpoint = "http://localhost:8080/ehr-app/availability"
        
        if (selectedDoctor && selectedClinic) {
          endpoint += `/${selectedDoctor}/${selectedClinic}`
        } else if (selectedDoctor) {
          endpoint += `/doctor/${selectedDoctor}`
        } else if (selectedClinic) {
          endpoint += `/clinic/${selectedClinic}`
        }
        
        const response = await axios.get(endpoint)
        setAvailabilities(response.data)
      } catch (error) {
        console.error("Error fetching availabilities:", error)
        alert("Failed to load availabilities. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchAvailabilities()
  }, [selectedDoctor, selectedClinic])

  // Validate form based on current step
  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (step === 1) {
      if (!selectedDoctor && !selectedClinic) {
        newErrors.selection = "Please select at least a doctor or a clinic"
      }
    } else if (step === 2) {
      if (!selectedAvailability) {
        newErrors.availability = "Please select an availability slot"
      }
      
      if (!appointmentTime) {
        newErrors.time = "Please select an appointment time"
      } else if (selectedAvailability) {
        // Check if the selected time falls within the selected availability window
        const availStart = parseISO(selectedAvailability.startTime)
        const availEnd = parseISO(selectedAvailability.endTime)
        
        const appointmentDate = format(availStart, "yyyy-MM-dd")
        const selectedDateTime = parseISO(`${appointmentDate}T${appointmentTime}:00`)
        const durationMinutes = parseInt(duration)
        const appointmentEndTime = addMinutes(selectedDateTime, durationMinutes)
        
        const isTimeWithinAvailability = 
          isWithinInterval(selectedDateTime, { start: availStart, end: availEnd }) &&
          isWithinInterval(appointmentEndTime, { start: availStart, end: availEnd })
        
        if (!isTimeWithinAvailability) {
          newErrors.time = "The selected time and duration must be within the selected availability window"
        }
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Move to next step
  const handleNext = () => {
    if (validateForm()) {
      setStep(step + 1)
    }
  }

  // Go back to previous step
  const handleBack = () => {
    setStep(step - 1)
  }

  // Handle selecting an availability
  const handleSelectAvailability = (availability: Availability) => {
    setSelectedAvailability(availability)
    
    // Set default appointment time to the start time of the availability
    try {
      const date = parseISO(availability.startTime)
      setAppointmentTime(format(date, "HH:mm"))
    } catch {
      setAppointmentTime("")
    }
  }

  // Handle appointment booking submission
  const handleSubmit = async () => {
    if (!validateForm() || !selectedAvailability) return
    
    setIsLoading(true)
    try {
      const availabilityDate = format(parseISO(selectedAvailability.startTime), "yyyy-MM-dd")
      const appointmentStartTime = `${availabilityDate}T${appointmentTime}:00`
      const durationMinutes = parseInt(duration)
      const appointmentEndTime = format(
        addMinutes(parseISO(appointmentStartTime), durationMinutes),
        "yyyy-MM-dd'T'HH:mm:ss"
      )

      const appointmentData = {
        patientId: userInfo?.id,
        doctorId: selectedAvailability.doctorId,
        clinicId: selectedAvailability.clinicId,
        appointmentTime: appointmentStartTime,
        endTime: appointmentEndTime,
        status: "PENDING"
      }

      const response = await axios.post("http://localhost:8080/ehr-app/appointment/create", appointmentData)
      
      alert("Your appointment has been created successfully. Wait for confirmation.")
      
      router.push("/patient/appointments")
    } catch (error) {
      console.error("Error booking appointment:", error)
      alert("Failed to book appointment. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Format availability times for display
  const formatAvailabilityTime = (isoTime: string) => {
    try {
      return format(parseISO(isoTime), "MMM d, yyyy h:mm a")
    } catch {
      return isoTime
    }
  }

  return (
    <DashboardLayout userRole="patient" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Book Appointment</h2>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Schedule a New Appointment</CardTitle>
            <CardDescription>
              {step === 1 && "Step 1: Select Doctor and/or Clinic"}
              {step === 2 && "Step 2: Choose Availability and Appointment Time"}
              {step === 3 && "Step 3: Confirm Appointment Details"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor">Select Doctor (Optional if clinic is selected)</Label>
                  <Select
                    value={selectedDoctor}
                    onValueChange={setSelectedDoctor}
                  >
                    <SelectTrigger id="doctor">
                      <SelectValue placeholder="Select a doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.userId} value={doctor.userId.toString()}>
                          {doctor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clinic">Select Clinic (Optional if doctor is selected)</Label>
                  <Select
                    value={selectedClinic}
                    onValueChange={setSelectedClinic}
                  >
                    <SelectTrigger id="clinic">
                      <SelectValue placeholder="Select a clinic" />
                    </SelectTrigger>
                    <SelectContent>
                      {clinics.map((clinic) => (
                        <SelectItem key={clinic.id} value={clinic.id.toString()}>
                          {clinic.name} - {clinic.address}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {errors.selection && <p className="text-sm text-red-500">{errors.selection}</p>}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-4">Loading availabilities...</div>
                ) : availabilities.length === 0 ? (
                  <div className="text-center py-4 text-red-500">
                    No availabilities found for the selected criteria.
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Select an Availability Slot</Label>
                      <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto">
                        {availabilities.map((availability) => (
                          <div 
                            key={availability.id} 
                            className={`border p-3 rounded-md cursor-pointer transition-colors ${
                              selectedAvailability?.id === availability.id 
                                ? "border-primary bg-primary/5" 
                                : "hover:bg-muted"
                            }`}
                            onClick={() => handleSelectAvailability(availability)}
                          >
                            <div className="flex flex-col">
                              <div className="flex justify-between">
                                <p className="font-medium">
                                  {formatAvailabilityTime(availability.startTime)} - {formatAvailabilityTime(availability.endTime)}
                                </p>
                              </div>
                              {availability.doctorName && (
                                <p className="text-sm">Doctor: {availability.doctorName}</p>
                              )}
                              {availability.clinicName && (
                                <p className="text-sm">Clinic: {availability.clinicName}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      {errors.availability && <p className="text-sm text-red-500">{errors.availability}</p>}
                    </div>

                    {selectedAvailability && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="appointmentTime">Select Appointment Start Time</Label>
                          <Input
                            id="appointmentTime"
                            type="time"
                            value={appointmentTime}
                            onChange={(e) => setAppointmentTime(e.target.value)}
                            className="w-full"
                          />
                          {errors.time && <p className="text-sm text-red-500">{errors.time}</p>}
                        </div>

                        <div className="space-y-2">
                          <Label>Appointment Duration</Label>
                          <div className="flex space-x-4">
                            <label className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="radio"
                                value="15"
                                checked={duration === "15"}
                                onChange={() => setDuration("15")}
                                className="h-4 w-4"
                              />
                              <span>15 minutes</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="radio"
                                value="30"
                                checked={duration === "30"}
                                onChange={() => setDuration("30")}
                                className="h-4 w-4"
                              />
                              <span>30 minutes</span>
                            </label>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {step === 3 && selectedAvailability && (
              <div className="space-y-4">
                <h3 className="font-medium text-lg">Appointment Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Doctor</p>
                    <p className="font-medium">
                      {selectedAvailability.doctorName || 
                       doctors.find(d => d.userId === selectedAvailability.doctorId)?.name || 
                       "Unknown"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Clinic</p>
                    <p className="font-medium">
                      {selectedAvailability.clinicName || 
                       clinics.find(c => c.id === selectedAvailability.clinicId)?.name || 
                       "Unknown"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">
                      {format(parseISO(selectedAvailability.startTime), "MMMM d, yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-medium">
                      {format(parseISO(`${format(parseISO(selectedAvailability.startTime), "yyyy-MM-dd")}T${appointmentTime}`), "h:mm a")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{duration} minutes</p>
                  </div>
                </div>
                
                <div className="pt-4">
                  <p className="text-sm text-muted-foreground">
                    By confirming this appointment, you agree to the cancellation policy. 
                    You may cancel up to 24 hours before your scheduled appointment without a fee.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            {step > 1 && (
              <Button variant="outline" onClick={handleBack} disabled={isLoading}>
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button onClick={handleNext} disabled={isLoading || (step === 2 && availabilities.length === 0)}>
                {isLoading ? "Loading..." : "Next"}
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? "Booking..." : "Confirm Appointment"}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </DashboardLayout>
  )
} 