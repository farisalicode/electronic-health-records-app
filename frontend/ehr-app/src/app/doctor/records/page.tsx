"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { format, parseISO, isPast, isWithinInterval, addMinutes } from "date-fns"
import DashboardLayout from "@/components/dashboard-layout"
import { useUser } from "@/context/UserContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, FileText, Calendar, Plus, Printer, FileEdit, Loader2, Clock } from "lucide-react"
import { DialogHeader, DialogFooter, Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "react-toastify"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface DetailedAppointmentRecord {
  id: number
  appointmentId: number
  doctorNotes: string
  diagnosis: string
  prescriptions: string
  labRequests: string
  createdAt: string
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  appointmentTime: string
  status: string
}

interface Patient {
  id: number
  name: string
}

interface Appointment {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  clinicId: number
  clinicName: string
  appointmentTime: string
  status: string
}

interface AppointmentRecord {
  id?: number;
  appointmentId: number;
  doctorNotes: string;
  diagnosis: string;
  prescriptions: string;
  labRequests: string;
}

export default function DoctorRecordsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { userInfo } = useUser()
  
  // State
  const [records, setRecords] = useState<DetailedAppointmentRecord[]>([])
  const [filteredRecords, setFilteredRecords] = useState<DetailedAppointmentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState<string>("")
  const [recordDialog, setRecordDialog] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<DetailedAppointmentRecord | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [completedAppointments, setCompletedAppointments] = useState<Appointment[]>([])
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>("")
  const [recordSaving, setRecordSaving] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  
  // Form data
  const [appointmentRecord, setAppointmentRecord] = useState<AppointmentRecord>({
    appointmentId: 0,
    doctorNotes: "",
    diagnosis: "",
    prescriptions: "",
    labRequests: ""
  })

  // Initialize with patient ID from URL if present
  useEffect(() => {
    const patientId = searchParams.get("patient")
    if (patientId) {
      setSelectedPatientId(patientId)
    }
  }, [searchParams])

  // Fetch records when doctor is loaded
  useEffect(() => {
    const fetchRecords = async () => {
      if (!userInfo?.id) return
      
      try {
        setLoading(true)
        const response = await axios.get(`http://localhost:8080/ehr-app/appointment-record/detailed/doctor/${userInfo.id}`)
        const fetchedRecords = response.data || []
        setRecords(fetchedRecords)
        setFilteredRecords(fetchedRecords)
        
        // Extract unique patients from records
        const uniquePatients = Array.from(
          new Set(fetchedRecords.map((record: DetailedAppointmentRecord) => record.patientId))
        ).map(patientId => {
          const record = fetchedRecords.find((r: DetailedAppointmentRecord) => r.patientId === patientId)
          return {
            id: patientId as number,
            name: record?.patientName || "Unknown"
          }
        })
        
        setPatients(uniquePatients)
        
      } catch (error) {
        console.error("Error fetching records:", error)
        toast.error("Failed to load medical records")
      } finally {
        setLoading(false)
      }
    }

    fetchRecords()
  }, [userInfo?.id])

  // Fetch completed appointments for a specific patient
  const fetchCompletedAppointments = async (patientId: string) => {
    if (!userInfo?.id || !patientId) return
    
    try {
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo.id}`)
      const appointments = response.data || []
      
      // Filter completed appointments for the selected patient
      const completed = appointments.filter((app: Appointment) => 
        app.status === "COMPLETED" && app.patientId.toString() === patientId
      )
      
      setCompletedAppointments(completed)
      
      // If there are completed appointments, select the most recent one by default
      if (completed.length > 0) {
        completed.sort((a: Appointment, b: Appointment) => 
          new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()
        )
        setSelectedAppointmentId(completed[0].id.toString())
        
        // Update form data with the selected appointment
        setAppointmentRecord(prev => ({
          ...prev,
          appointmentId: completed[0].id
        }))
      }
      
    } catch (error) {
      console.error("Error fetching completed appointments:", error)
      toast.error("Failed to load appointments")
    }
  }

  // Apply filters when search query or patient filter changes
  useEffect(() => {
    let filtered = records
    
    // Apply patient filter if selected
    if (selectedPatientId) {
      filtered = filtered.filter(record => 
        record.patientId.toString() === selectedPatientId
      )
    }
    
    // Apply search query if present
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(record => 
        record.patientName.toLowerCase().includes(query) || 
        record.diagnosis.toLowerCase().includes(query) || 
        record.prescriptions.toLowerCase().includes(query) ||
        record.doctorNotes.toLowerCase().includes(query) ||
        record.labRequests.toLowerCase().includes(query)
      )
    }
    
    setFilteredRecords(filtered)
  }, [searchQuery, selectedPatientId, records])

  // Handle patient filter change
  const handlePatientChange = (patientId: string) => {
    setSelectedPatientId(patientId === "all" ? "" : patientId)
    
    if (patientId && patientId !== "all") {
      fetchCompletedAppointments(patientId)
    } else {
      setCompletedAppointments([])
      setSelectedAppointmentId("")
    }
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'MMM dd, yyyy h:mm a')
    } catch (e) {
      return dateString || 'N/A'
    }
  }

  // Open edit record dialog
  const handleEditRecord = (record: DetailedAppointmentRecord) => {
    setEditMode(true)
    setSelectedRecord(record)
    setAppointmentRecord({
      id: record.id,
      appointmentId: record.appointmentId,
      doctorNotes: record.doctorNotes || "",
      diagnosis: record.diagnosis || "",
      prescriptions: record.prescriptions || "",
      labRequests: record.labRequests || ""
    })
    
    // Set selected patient ID
    setSelectedPatientId(record.patientId.toString())
    
    // Fetch completed appointments for this patient
    fetchCompletedAppointments(record.patientId.toString())
    setRecordDialog(true)
  }

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  // Check if appointment is ready for editing (time has started or already past)
  const canEditAppointmentRecord = (record: DetailedAppointmentRecord): boolean => {
    try {
      const startTime = parseISO(record.appointmentTime)
      return isPast(startTime) || isWithinInterval(currentTime, {
        start: startTime,
        end: addMinutes(startTime, 30) // Assuming 30-minute appointments
      })
    } catch (e) {
      return false
    }
  }

  // Save record without completing
  const handleSaveRecord = async () => {
    if (!selectedRecord?.id || !appointmentRecord.appointmentId || !appointmentRecord.diagnosis) {
      toast.error("Please fill in all required fields")
      return
    }

    setRecordSaving(true)
    try {
      // Only send the fields that need to be updated
      const updateData = {
        id: selectedRecord.id,
        appointmentId: selectedRecord.appointmentId,
        doctorNotes: appointmentRecord.doctorNotes,
        diagnosis: appointmentRecord.diagnosis,
        prescriptions: appointmentRecord.prescriptions,
        labRequests: appointmentRecord.labRequests
      }

      await axios.put(
        `http://localhost:8080/ehr-app/appointment-record/${selectedRecord.id}`,
        updateData
      )
      
      toast.success("Record saved successfully")
      
      // Refresh records
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment-record/detailed/doctor/${userInfo?.id}`)
      const fetchedRecords = response.data || []
      setRecords(fetchedRecords)
      setFilteredRecords(fetchedRecords)
      
      setRecordDialog(false)
    } catch (error) {
      console.error("Error saving record:", error)
      toast.error("Failed to save record")
    } finally {
      setRecordSaving(false)
    }
  }

  // Save and complete record
  const handleSaveAndComplete = async () => {
    if (!selectedRecord?.id || !appointmentRecord.appointmentId || !appointmentRecord.diagnosis) {
      toast.error("Please fill in all required fields")
      return
    }

    setRecordSaving(true)
    try {
      // Only send the fields that need to be updated
      const updateData = {
        id: selectedRecord.id,
        appointmentId: selectedRecord.appointmentId,
        doctorNotes: appointmentRecord.doctorNotes,
        diagnosis: appointmentRecord.diagnosis,
        prescriptions: appointmentRecord.prescriptions,
        labRequests: appointmentRecord.labRequests
      }

      // First save the record
      await axios.put(
        `http://localhost:8080/ehr-app/appointment-record/${selectedRecord.id}`,
        updateData
      )
      
      // Then update appointment status to COMPLETED
      await axios.put(
        `http://localhost:8080/ehr-app/appointment/${selectedRecord.appointmentId}/status`,
        { status: "COMPLETED" }
      )
      
      toast.success("Record saved and completed successfully")
      
      // Refresh records
      const response = await axios.get(`http://localhost:8080/ehr-app/appointment-record/detailed/doctor/${userInfo?.id}`)
      const fetchedRecords = response.data || []
      setRecords(fetchedRecords)
      setFilteredRecords(fetchedRecords)
      
      setRecordDialog(false)
    } catch (error) {
      console.error("Error saving and completing record:", error)
      toast.error("Failed to save and complete record")
    } finally {
      setRecordSaving(false)
    }
  }

  // Print record
  const handlePrintRecord = (record: DetailedAppointmentRecord) => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    
    const formattedDate = formatDate(record.createdAt)
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Medical Record - ${record.patientName}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; padding: 20px; }
            h1 { color: #333; }
            .header { border-bottom: 1px solid #ccc; padding-bottom: 10px; margin-bottom: 20px; }
            .section { margin-bottom: 20px; }
            .label { font-weight: bold; margin-right: 10px; min-width: 120px; display: inline-block; }
            .record-id { font-size: 0.8em; color: #666; }
            .footer { margin-top: 40px; border-top: 1px solid #ccc; padding-top: 10px; text-align: center; font-size: 0.8em; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Medical Record</h1>
            <p class="record-id">Record ID: ${record.id}</p>
          </div>
          
          <div class="section">
            <div><span class="label">Patient:</span> ${record.patientName}</div>
            <div><span class="label">Doctor:</span> ${record.doctorName}</div>
            <div><span class="label">Date:</span> ${formattedDate}</div>
          </div>
          
          <div class="section">
            <h2>Diagnosis</h2>
            <p>${record.diagnosis}</p>
          </div>
          
          ${record.prescriptions ? `
          <div class="section">
            <h2>Prescription</h2>
            <p>${record.prescriptions.replace(/\n/g, '<br>')}</p>
          </div>
          ` : ''}
          
          ${record.labRequests ? `
          <div class="section">
            <h2>Lab Requests</h2>
            <p>${record.labRequests.replace(/\n/g, '<br>')}</p>
          </div>
          ` : ''}
          
          ${record.doctorNotes ? `
          <div class="section">
            <h2>Notes</h2>
            <p>${record.doctorNotes.replace(/\n/g, '<br>')}</p>
          </div>
          ` : ''}
          
          <div class="footer">
            <p>This is an official medical record from the Electronic Health Records system.</p>
          </div>
        </body>
      </html>
    `)
    
    printWindow.document.close()
    printWindow.focus()
    
    // Print after a short delay to ensure styles are loaded
    setTimeout(() => {
      printWindow.print()
    }, 300)
  }

  return (
    <DashboardLayout userRole="doctor" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Medical Records</h2>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              onClick={() => router.push('/doctor/patients')}
            >
              View All Patients
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card className="md:col-span-1 shadow-sm">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Narrow down records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="patient-filter">Patient</Label>
                <Select 
                  value={selectedPatientId} 
                  onValueChange={handlePatientChange}
                >
                  <SelectTrigger id="patient-filter" className="w-full">
                    <SelectValue placeholder="All patients" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All patients</SelectItem>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id.toString()}>
                        {patient.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="search">Search Records</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search in records..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="pt-4">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    setSearchQuery("")
                    setSelectedPatientId("")
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-3 shadow-sm">
            <CardHeader>
              <CardTitle>Medical Records</CardTitle>
              <CardDescription>
                {selectedPatientId 
                  ? `Records for ${patients.find(p => p.id.toString() === selectedPatientId)?.name}` 
                  : "All patient records"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-2">Loading records...</span>
                </div>
              ) : filteredRecords.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Diagnosis</TableHead>
                      <TableHead>Prescription</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDate(record.createdAt)}
                        </TableCell>
                        <TableCell>{record.patientName}</TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {record.diagnosis}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {record.prescriptions}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditRecord(record)}
                                >
                                  <FileEdit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Edit medical record</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handlePrintRecord(record)}
                                >
                                  <Printer className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Print medical record</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-10 text-center text-muted-foreground">
                  {searchQuery || selectedPatientId 
                    ? 'No matching records found' 
                    : 'No medical records created yet'}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Record Dialog */}
        <Dialog open={recordDialog} onOpenChange={setRecordDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {selectedRecord?.status === "COMPLETED" 
                  ? "Appointment Record" 
                  : "Medical Record"}
              </DialogTitle>
              <DialogDescription asChild>
                <div className="mt-1">
                  {selectedRecord && (
                    <>
                      <span className="block">Patient: {selectedRecord.patientName}</span>
                      <span className="block">Date: {formatDate(selectedRecord.appointmentTime)}</span>
                      {selectedRecord?.status !== "COMPLETED" && !canEditAppointmentRecord(selectedRecord) && (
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
            
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="diagnosis" className="text-sm font-medium">Diagnosis</Label>
                <Textarea 
                  id="diagnosis"
                  disabled={(selectedRecord?.status === "COMPLETED" || (selectedRecord && !canEditAppointmentRecord(selectedRecord))) ?? false}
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
                  disabled={(selectedRecord?.status === "COMPLETED" || (selectedRecord && !canEditAppointmentRecord(selectedRecord))) ?? false}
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
                  disabled={(selectedRecord?.status === "COMPLETED" || (selectedRecord && !canEditAppointmentRecord(selectedRecord))) ?? false}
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
                  disabled={(selectedRecord?.status === "COMPLETED" || (selectedRecord && !canEditAppointmentRecord(selectedRecord))) ?? false}
                  value={appointmentRecord.doctorNotes} 
                  onChange={(e) => setAppointmentRecord({...appointmentRecord, doctorNotes: e.target.value})}
                  placeholder="Enter notes"
                  className="mt-1"
                />
              </div>
            </div>
            
            <DialogFooter>
              {selectedRecord?.status !== "COMPLETED" && selectedRecord && canEditAppointmentRecord(selectedRecord) && (
                <div className="flex flex-col space-y-2 sm:space-y-0 sm:space-x-2 sm:flex-row sm:justify-end w-full">
                  <Button 
                    variant="outline" 
                    onClick={handleSaveRecord}
                    disabled={recordSaving}
                  >
                    {recordSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save
                  </Button>
                  <Button 
                    variant="default" 
                    onClick={handleSaveAndComplete}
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
      </div>
    </DashboardLayout>
  )
} 