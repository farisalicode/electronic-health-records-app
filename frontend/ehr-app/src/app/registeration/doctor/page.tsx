"use client"

import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Hospital, ArrowLeft, UserPlus } from "lucide-react";
import axios from "axios";

type FormData = {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  specialization: string;
  consultationFee: string;
  phone: string;
  experienceYears: string;
  licenseNumber: string;
};

type Errors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
  name?: string;
  specialization?: string;
  consultationFee?: string;
  phone?: string;
  experienceYears?: string;
  licenseNumber?: string;
};

export default function AddDoctor() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    specialization: "",
    consultationFee: "",
    phone: "",
    experienceYears: "",
    licenseNumber: "",
  });
  const [errors, setErrors] = useState<Errors>({}); // Define the type for errors

  const specializations = [
    "Cardiology",
    "Dermatology",
    "Endocrinology",
    "Family Medicine",
    "Gastroenterology",
    "Neurology",
    "Obstetrics and Gynecology",
    "Oncology",
    "Ophthalmology",
    "Orthopedics",
    "Pediatrics",
    "Psychiatry",
    "Pulmonology",
    "Radiology",
    "Urology",
  ];

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user types
    if (errors[name as keyof Errors]) {
      setErrors({
        ...errors,
        [name]: undefined
      });
    }
  };

  const validate = () => {
    const newErrors: Errors = {}; // Use the Errors type here

    // Email validation
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Confirm password
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // Name validation
    if (!formData.name) {
      newErrors.name = "Name is required";
    }

    // Specialization validation
    if (!formData.specialization) {
      newErrors.specialization = "Specialization is required";
    }

    // Consultation fee validation
    if (!formData.consultationFee) {
      newErrors.consultationFee = "Consultation fee is required";
    } else if (isNaN(Number(formData.consultationFee)) || parseFloat(formData.consultationFee) <= 0) {
      newErrors.consultationFee = "Consultation fee must be a positive number";
    }

    // Phone validation
    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be 10 digits";
    }

    // Experience years validation
    if (!formData.experienceYears) {
      newErrors.experienceYears = "Years of experience is required";
    } else if (isNaN(Number(formData.experienceYears)) || parseInt(formData.experienceYears) < 0) {
      newErrors.experienceYears = "Years of experience must be a non-negative number";
    }

    // License number validation
    if (!formData.licenseNumber) {
      newErrors.licenseNumber = "License number is required";
    }

    return newErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      // Send registration data to your backend
      const response = await axios.post('http://localhost:8080/ehr-app/register/doctor', formData);
      
      if (response.status === 201) {
        alert("Doctor registered successfully!");
        router.push("/admin");
      }
    } catch (error) {
      // Handle errors from backend
      if (axios.isAxiosError(error) && error.response) {
        // The request was made and the server responded with a status code
        alert(`Registration failed: ${error.response.data.message || error.response.data}`);
      } else {
        alert("Registration failed: Could not connect to server");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/admin" className="flex items-center text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Admin Dashboard
          </Link>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col items-center space-y-2 mb-6">
            <UserPlus className="h-12 w-12 text-primary" />
            <h1 className="text-2xl font-bold text-center">Add New Doctor</h1>
            <p className="text-gray-500 text-center">Enter doctor details to add them to the system</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-medium">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter doctor's full name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter doctor's email"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-medium">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter doctor's phone number"
                value={formData.phone}
                onChange={handleChange}
              />
              {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="specialization" className="block text-sm font-medium">Specialization</label>
              <select
                id="specialization"
                name="specialization"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={formData.specialization}
                onChange={handleChange}
              >
                <option value="">Select specialization</option>
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
              {errors.specialization && <p className="text-sm text-red-500">{errors.specialization}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="experienceYears" className="block text-sm font-medium">Years of Experience</label>
              <input
                id="experienceYears"
                name="experienceYears"
                type="number"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter years of experience"
                value={formData.experienceYears}
                onChange={handleChange}
              />
              {errors.experienceYears && <p className="text-sm text-red-500">{errors.experienceYears}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="consultationFee" className="block text-sm font-medium">Consultation Fee ($)</label>
              <input
                id="consultationFee"
                name="consultationFee"
                type="number"
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter consultation fee"
                value={formData.consultationFee}
                onChange={handleChange}
              />
              {errors.consultationFee && <p className="text-sm text-red-500">{errors.consultationFee}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="licenseNumber" className="block text-sm font-medium">License Number</label>
              <input
                id="licenseNumber"
                name="licenseNumber"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter medical license number"
                value={formData.licenseNumber}
                onChange={handleChange}
              />
              {errors.licenseNumber && <p className="text-sm text-red-500">{errors.licenseNumber}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
              />
              {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="block text-sm font-medium">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
            </div>
            
            <button
              type="submit"
              className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600"
            >
              Add Doctor
            </button>
          </form>
          
          <div className="mt-4 text-center text-sm">
            <p className="text-gray-500">
              <Link href="/admin" className="text-blue-600 hover:text-blue-800">Cancel and return to dashboard</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}