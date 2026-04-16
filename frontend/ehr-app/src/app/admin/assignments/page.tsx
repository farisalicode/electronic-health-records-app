"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Plus, Search, UserPlus } from 'lucide-react'
import { toast } from "react-toastify"
import DashboardLayout from "@/components/dashboard-layout"

// Define types for our data
interface Doctor {
  userId: number
  name: string
  specialization: string
  consultation_fee: number
  experience_years: number
  license_number: string
  phone: string
}

interface Clinic {
  id: number
  name: string
  address: string
  phone: string
  facilityId: number
}

interface Assignment {
  id: number
  doctor: Doctor
  clinic: Clinic
  status: string
}

export default function DoctorClinicAssignments() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterClinic, setFilterClinic] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [clinics, setClinics] = useState<Clinic[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newAssignment, setNewAssignment] = useState({
    doctorId: "",
    clinicId: "",
    status: "ACTIVE",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)

  // Fetch data from the backend
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const [assignmentsRes, clinicsRes, doctorsRes] = await Promise.all([
          axios.get('http://localhost:8080/ehr-app/assignments'),
          axios.get('http://localhost:8080/ehr-app/clinics'),
          axios.get('http://localhost:8080/ehr-app/doctors'),
        ])

        setAssignments(assignmentsRes.data)
        setClinics(clinicsRes.data)
        setDoctors(doctorsRes.data)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Filter assignments based on search term and filters
  const filteredAssignments = assignments.filter((assignment) => {
    const doctorName = assignment.doctor.name.toLowerCase()
    const clinicName = assignment.clinic.name.toLowerCase()
    const searchMatch = doctorName.includes(searchTerm.toLowerCase()) || clinicName.includes(searchTerm.toLowerCase())

    const clinicMatch = filterClinic === "all" || assignment.clinic.id === Number.parseInt(filterClinic)
    const statusMatch = filterStatus === "all" || assignment.status.toLowerCase() === filterStatus.toLowerCase()

    return searchMatch && clinicMatch && statusMatch
  })

  // Handle select changes
  const handleSelectChange = (name: string, value: string) => {
    setNewAssignment({
      ...newAssignment,
      [name]: value,
    })
  }

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!newAssignment.doctorId) {
      newErrors.doctorId = "Please select a doctor"
    }

    if (!newAssignment.clinicId) {
      newErrors.clinicId = "Please select a clinic"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      // Find the selected doctor and clinic objects
      const selectedDoctor = doctors.find(d => d.userId.toString() === newAssignment.doctorId)
      const selectedClinic = clinics.find(c => c.id.toString() === newAssignment.clinicId)
      
      if (!selectedDoctor || !selectedClinic) {
        console.error("Selected doctor or clinic not found")
        return
      }

      const response = await axios.post('http://localhost:8080/ehr-app/admin/create/assignment', {
        doctorId: Number.parseInt(newAssignment.doctorId),
        clinicId: Number.parseInt(newAssignment.clinicId),
        status: newAssignment.status,
      })

      // Handle different response statuses
      if (response.status === 200 || response.status === 201) {
        toast.success(response.data.message);
      }

      // Refetch the complete assignments list
      // Not efficient, but ensures we have the latest data
      // In a real-world scenario, you might want to update the state directly with the new assignment instead of refetching
      // Right now, I don't have the assignment ID in the response, so refetching is the easiest way to get the updated list
      const { data: updatedAssignments } = await axios.get('http://localhost:8080/ehr-app/assignments');
      
      // Update state with fresh data
      setAssignments(updatedAssignments);

      // Reset form and close dialog
      setNewAssignment({
        doctorId: "",
        clinicId: "",
        status: "ACTIVE",
      })
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error("Error creating assignment:", error)
    }
  }

  // Handle assignment deletion
  const handleDeleteAssignment = async (id: number) => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      try {
        const assignmentToDelete = assignments.find(assignment => assignment.id === id);
        if (!assignmentToDelete) {
          console.error("Assignment not found");
          return;
        }

        const response = await axios.delete(`http://localhost:8080/ehr-app/admin/delete/assignment`, {
          data: {
            doctorId: assignmentToDelete.doctor.userId,
            clinicId: assignmentToDelete.clinic.id,
            status: assignmentToDelete.status,
          },
        });

        // Handle different response statuses
        if (response.status === 200) {
          toast.success(response.data.message);
        }
        else if (response.status === 204) {
          toast.error(response.data.message);
        }

        const { data: updatedAssignments } = await axios.get('http://localhost:8080/ehr-app/assignments');
      
        // Update state with fresh data
        setAssignments(updatedAssignments);
      } catch (error) {
        console.error("Error deleting assignment:", error)
      }
    }
  }

  // Handle assignment status toggle
  const handleToggleStatus = async (id: number) => {
    const assignment = assignments.find(a => a.id === id)
    if (!assignment) return

    try {
      const response = await axios.post('http://localhost:8080/ehr-app/admin/create/assignment', {
        doctorId: assignment.doctor.userId,
        clinicId: assignment.clinic.id,
        status: assignment.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
      })

      // Handle different response statuses
      if (response.status === 200) {
        toast.success(response.data.message)
      }
      else {
        toast.error("Failed to update assignment status")
      }

      // Refetch the complete assignments list
      const { data: updatedAssignments } = await axios.get('http://localhost:8080/ehr-app/assignments')

      // Update state with fresh data
      setAssignments(updatedAssignments)
    } catch (error) {
      console.error("Error toggling assignment status:", error)
    }
  }

  {/* Uncomment if you want to fetch clinics and doctors from the backend}
  // Get doctors without active assignments
  const doctorsWithoutAssignments = doctors.filter(
    doctor => !assignments.some(a => a.doctor.userId === doctor.userId && a.status === "ACTIVE")
  )

  // Get clinic capacity (number of active doctors per clinic)
  const getClinicCapacity = (clinicId: number) => {
    return assignments.filter(a => a.clinic.id === clinicId && a.status === "ACTIVE").length
  }
  */}

  return (
    <DashboardLayout userRole="admin" userName="Admin User">
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Doctor-Clinic Assignments</h2>
            <p className="text-muted-foreground">Manage which doctors work at which clinics</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Assignment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Create New Doctor-Clinic Assignment</DialogTitle>
                <DialogDescription>
                  Assign a doctor to work at a specific clinic with a defined schedule.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="doctorId">Doctor</Label>
                    <Select
                      value={newAssignment.doctorId}
                      onValueChange={(value) => handleSelectChange("doctorId", value)}
                    >
                      <SelectTrigger id="doctorId">
                        <SelectValue placeholder="Select a doctor" />
                      </SelectTrigger>
                      <SelectContent>
                        {doctors.map((doctor) => (
                          <SelectItem key={doctor.userId} value={doctor.userId.toString()}>
                            {doctor.name} - {doctor.specialization}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.doctorId && <p className="text-sm text-red-500">{errors.doctorId}</p>}
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="clinicId">Clinic</Label>
                    <Select
                      value={newAssignment.clinicId}
                      onValueChange={(value) => handleSelectChange("clinicId", value)}
                    >
                      <SelectTrigger id="clinicId">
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
                    {errors.clinicId && <p className="text-sm text-red-500">{errors.clinicId}</p>}
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={newAssignment.status} onValueChange={(value) => handleSelectChange("status", value)}>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                        <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create Assignment</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Manage Assignments</CardTitle>
            <CardDescription>View and manage doctor assignments to clinics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by doctor or clinic name..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={filterClinic} onValueChange={setFilterClinic}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by clinic" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Clinics</SelectItem>
                    {clinics.map((clinic) => (
                      <SelectItem key={clinic.id} value={clinic.id.toString()}>
                        {clinic.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                    <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Specialization</TableHead>
                    <TableHead>Clinic</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4">
                        Loading assignments...
                      </TableCell>
                    </TableRow>
                  ) : filteredAssignments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                        No assignments found. Create a new assignment to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAssignments.map((assignment) => (
                      <TableRow key={assignment.id}>
                        <TableCell className="font-medium">{assignment.doctor.name}</TableCell>
                        <TableCell>{assignment.doctor.specialization}</TableCell>
                        <TableCell>{assignment.clinic.name}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              assignment.status === "ACTIVE"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {assignment.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleToggleStatus(assignment.id)}>
                                {assignment.status === "ACTIVE" ? "Deactivate" : "Activate"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleDeleteAssignment(assignment.id)}>
                                Delete Assignment
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}