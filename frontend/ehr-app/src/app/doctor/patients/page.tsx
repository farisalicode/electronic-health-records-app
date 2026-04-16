"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { format, parseISO } from "date-fns"
import DashboardLayout from "@/components/dashboard-layout"
import { useUser } from "@/context/UserContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, FileText, Calendar, Phone, Mail, User, Loader2 } from "lucide-react"
import { DialogHeader, DialogFooter, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "react-toastify"
import { Textarea } from "@/components/ui/textarea"

interface Patient {
  id: number
  name: string
  email: string
  phone: string
  dob: string
  gender: string
  address: string
  medicalHistory?: string
  lastVisit?: string
}

interface MedicalRecord {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  appointmentId: number
  diagnosis: string
  prescription: string
  notes: string
  createdAt: string
}

export default function DoctorPatientsPage() {
  const router = useRouter()
  const { userInfo } = useUser()
  const [patients, setPatients] = useState<Patient[]>([])
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [patientRecords, setPatientRecords] = useState<MedicalRecord[]>([])
  const [loadingRecords, setLoadingRecords] = useState(false)
  const [newRecordDialog, setNewRecordDialog] = useState(false)
  const [newRecord, setNewRecord] = useState({
    diagnosis: "",
    prescription: "",
    notes: "",
  })

  // Fetch patients associated with the doctor
  useEffect(() => {
    const fetchPatients = async () => {
      if (!userInfo?.id) return
      
      try {
        setLoading(true)
        // First, get all appointments for the doctor
        const appointmentsResponse = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo.id}`)
        const appointments = appointmentsResponse.data || []
        
        // Extract unique patient IDs
        const patientIds = Array.from(new Set(appointments.map((app: any) => app.patientId)))
        
        if (patientIds.length === 0) {
          setLoading(false)
          return
        }
        
        // Fetch details for each patient
        const patientDetails: Patient[] = []
        for (const patientId of patientIds) {
          try {
            const patientResponse = await axios.get(`http://localhost:8080/ehr-app/patient/${patientId}`)
            if (patientResponse.data) {
              patientDetails.push(patientResponse.data)
            }
          } catch (error) {
            console.error(`Error fetching patient ${patientId}:`, error)
          }
        }
        
        setPatients(patientDetails)
        setFilteredPatients(patientDetails)
      } catch (error) {
        console.error("Error fetching patients:", error)
        toast.error("Failed to load patients")
      } finally {
        setLoading(false)
      }
    }

    fetchPatients()
  }, [userInfo?.id])

  // Handle search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPatients(patients)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = patients.filter(patient => 
        patient.name.toLowerCase().includes(query) || 
        patient.email.toLowerCase().includes(query) ||
        patient.phone.includes(query)
      )
      setFilteredPatients(filtered)
    }
  }, [searchQuery, patients])

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'MMM dd, yyyy')
    } catch (e) {
      return dateString || 'N/A'
    }
  }

  // View patient details and medical records
  const handleViewPatient = async (patient: Patient) => {
    setSelectedPatient(patient)
    setLoadingRecords(true)
    
    try {
      const recordsResponse = await axios.get(`http://localhost:8080/ehr-app/records/patient/${patient.id}`)
      // Filter records where the doctor is the logged-in user
      const filteredRecords = recordsResponse.data.filter((record: MedicalRecord) => 
        record.doctorId === userInfo?.userId
      )
      setPatientRecords(filteredRecords)
    } catch (error) {
      console.error("Error fetching patient records:", error)
      toast.error("Failed to load patient records")
      setPatientRecords([])
    } finally {
      setLoadingRecords(false)
    }
  }

  // Create new medical record
  const handleCreateRecord = async () => {
    if (!selectedPatient || !userInfo?.id) return
    
    try {
      // Find the latest appointment ID
      const appointmentsResponse = await axios.get(`http://localhost:8080/ehr-app/appointment/doctor/${userInfo.id}`)
      const appointments = appointmentsResponse.data || []
      const patientAppointments = appointments.filter((app: any) => 
        app.patientId === selectedPatient.id && app.status === "COMPLETED"
      )
      
      if (patientAppointments.length === 0) {
        toast.error("No completed appointments found for this patient")
        return
      }
      
      // Sort by date (newest first) and take the latest
      patientAppointments.sort((a: any, b: any) => 
        new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()
      )
      
      const latestAppointment = patientAppointments[0]
      
      const recordData = {
        patientId: selectedPatient.id,
        doctorId: userInfo.id,
        appointmentId: latestAppointment.id,
        diagnosis: newRecord.diagnosis,
        prescription: newRecord.prescription,
        notes: newRecord.notes
      }
      
      await axios.post('http://localhost:8080/ehr-app/records/create', recordData)
      
      toast.success("Medical record created successfully")
      
      // Reset form and refresh records
      setNewRecord({
        diagnosis: "",
        prescription: "",
        notes: ""
      })
      setNewRecordDialog(false)
      
      // Refresh patient records
      const recordsResponse = await axios.get(`http://localhost:8080/ehr-app/records/patient/${selectedPatient.id}`)
      const filteredRecords = recordsResponse.data.filter((record: MedicalRecord) => 
        record.doctorId === userInfo?.userId
      )
      setPatientRecords(filteredRecords)
      
    } catch (error) {
      console.error("Error creating medical record:", error)
      toast.error("Failed to create medical record")
    }
  }

  return (
    <DashboardLayout userRole="doctor" userName={userInfo?.name || ""}>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Patients Management</h2>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Patients</TabsTrigger>
            <TabsTrigger value="recent">Recent</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Patient List</CardTitle>
                <CardDescription>View and manage patients you have treated</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2">Loading patients...</span>
                  </div>
                ) : filteredPatients.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>DOB</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPatients.map((patient) => (
                        <TableRow key={patient.id}>
                          <TableCell className="font-medium">{patient.name}</TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-xs flex items-center"><Mail className="h-3 w-3 mr-1" /> {patient.email}</span>
                              <span className="text-xs flex items-center"><Phone className="h-3 w-3 mr-1" /> {patient.phone}</span>
                            </div>
                          </TableCell>
                          <TableCell>{formatDate(patient.dob)}</TableCell>
                          <TableCell>{patient.gender}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewPatient(patient)}
                            >
                              <FileText className="mr-1 h-4 w-4" />
                              View Records
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="py-10 text-center text-muted-foreground">
                    {searchQuery.trim() !== '' ? 'No matching patients found' : 'You have no patients yet'}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recent" className="space-y-4">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Recent Patients</CardTitle>
                <CardDescription>Your most recently treated patients</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : filteredPatients.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredPatients.slice(0, 6).map((patient) => (
                      <Card key={patient.id} className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => handleViewPatient(patient)}>
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-4">
                            <div className="rounded-full bg-primary/10 p-2">
                              <User className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium">{patient.name}</h3>
                              <p className="text-xs text-muted-foreground">{patient.gender} • {formatDate(patient.dob)}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center text-muted-foreground">
                    No patients found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Patient Details Dialog */}
        {selectedPatient && (
          <Dialog open={!!selectedPatient} onOpenChange={(open) => !open && setSelectedPatient(null)}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedPatient.name}</DialogTitle>
                <DialogDescription>
                  Patient details and medical records
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium mb-2">Patient Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex">
                      <span className="font-medium w-24">Gender:</span>
                      <span>{selectedPatient.gender}</span>
                    </div>
                    <div className="flex">
                      <span className="font-medium w-24">Date of Birth:</span>
                      <span>{formatDate(selectedPatient.dob)}</span>
                    </div>
                    <div className="flex">
                      <span className="font-medium w-24">Email:</span>
                      <span>{selectedPatient.email}</span>
                    </div>
                    <div className="flex">
                      <span className="font-medium w-24">Phone:</span>
                      <span>{selectedPatient.phone}</span>
                    </div>
                    <div className="flex">
                      <span className="font-medium w-24">Address:</span>
                      <span>{selectedPatient.address}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Medical Records</h3>
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => router.push(`/doctor/appointments?patient=${selectedPatient.id}`)}
                    >
                      <Calendar className="mr-1 h-3 w-3" />
                      Appointments
                    </Button>
                  </div>
                  
                  {loadingRecords ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Loading records...
                    </div>
                  ) : patientRecords.length > 0 ? (
                    <div className="space-y-3">
                      {patientRecords.map((record) => (
                        <div key={record.id} className="border rounded-md p-3">
                          <div className="flex justify-between items-start">
                            <h4 className="font-medium text-sm">
                              {record.diagnosis}
                            </h4>
                            <Badge variant="outline">
                              {formatDate(record.createdAt)}
                            </Badge>
                          </div>
                          {record.prescription && (
                            <div className="mt-2">
                              <span className="text-xs font-medium">Prescription:</span>
                              <p className="text-xs mt-1">{record.prescription}</p>
                            </div>
                          )}
                          {record.notes && (
                            <div className="mt-2">
                              <span className="text-xs font-medium">Notes:</span>
                              <p className="text-xs mt-1">{record.notes}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      <p>No medical records found</p>
                      <p className="mt-1 text-xs">Medical records are created during appointments</p>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => router.push(`/doctor/appointments?patient=${selectedPatient.id}`)}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  View Appointments
                </Button>
                <Button onClick={() => setSelectedPatient(null)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* New Medical Record Dialog - Removed since medical records should only be created from appointments */}
      </div>
    </DashboardLayout>
  )
} 