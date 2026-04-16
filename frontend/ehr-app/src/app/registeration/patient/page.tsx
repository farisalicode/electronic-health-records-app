"use client"

import { useState, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Hospital, ArrowLeft, Calendar } from 'lucide-react';
import axios from "axios"

type FormData = {
  name: string;
  dob: string;
  gender: string;
  address: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = {
  name?: string;
  dob?: string;
  gender?: string;
  address?: string;
  phone?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export default function PatientRegistration() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    dob: "",
    gender: "",
    address: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error when user types
    if (errors[name as keyof FormErrors]) {
      setErrors({
        ...errors,
        [name]: undefined
      });
    }
  };

  const handleDateSelect = (date: string) => {
    setFormData({
      ...formData,
      dob: date
    });
    setShowDatePicker(false);
    if (errors.dob) {
      setErrors({
        ...errors,
        dob: undefined
      });
    }
  };

  // Generate years for the date picker (from current year - 100 to current year)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
  
  // Generate months for the date picker
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  // Generate days for the date picker (1-31)
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.dob) newErrors.dob = "Date of birth is required";
    if (!formData.gender) newErrors.gender = "Gender is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    
    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be 10 digits";
    }
    
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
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
      const response = await axios.post('http://localhost:8080/ehr-app/register/patient', formData);
      
      if (response.status === 201) {
        alert("Registration successful! You can now login.");
        router.push("/"); // Redirect to login page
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
    
    // // In a real app, you would send this data to your backend
    // console.log("Registration data:", formData);
    
    // // Simulate successful registration
    // alert("Registration successful! You can now login.");
    // router.push("/");
  };

  // Get current date parts for the date picker
  const currentDateParts = formData.dob ? formData.dob.split('-') : ['', '', ''];
  const currentYearValue = currentDateParts[0] || '';
  const currentMonthValue = currentDateParts[1] ? months[parseInt(currentDateParts[1]) - 1] : '';
  const currentDayValue = currentDateParts[2] || '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="flex items-center text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Login
          </Link>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col items-center space-y-2 mb-6">
            <Hospital className="h-12 w-12 text-primary" />
            <h1 className="text-2xl font-bold text-center">Patient Registration</h1>
            <p className="text-gray-500 text-center">Create your account to book appointments</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-medium">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className={`w-full px-3 py-2 border rounded-md ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="dob" className="block text-sm font-medium">Date of Birth</label>
              <div className="relative">
                <div 
                  className={`w-full px-3 py-2 border rounded-md flex justify-between items-center cursor-pointer ${errors.dob ? 'border-red-500' : 'border-gray-300'}`}
                  onClick={() => setShowDatePicker(!showDatePicker)}
                >
                  <span>{formData.dob || "Select date of birth"}</span>
                  <Calendar className="h-4 w-4 text-gray-500" />
                </div>
                
                {showDatePicker && (
                  <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg p-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Day</label>
                        <select 
                          className="w-full p-2 border border-gray-300 rounded-md"
                          value={currentDayValue}
                          onChange={(e) => {
                            const day = e.target.value.padStart(2, '0');
                            handleDateSelect(`${currentYearValue || '2000'}-${currentDateParts[1] || '01'}-${day}`);
                          }}
                        >
                          <option value="">Day</option>
                          {days.map(day => (
                            <option key={day} value={day.toString().padStart(2, '0')}>{day}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1">Month</label>
                        <select 
                          className="w-full p-2 border border-gray-300 rounded-md"
                          value={currentMonthValue}
                          onChange={(e) => {
                            const monthIndex = months.indexOf(e.target.value);
                            const month = (monthIndex + 1).toString().padStart(2, '0');
                            handleDateSelect(`${currentYearValue || '2000'}-${month}-${currentDayValue || '01'}`);
                          }}
                        >
                          <option value="">Month</option>
                          {months.map(month => (
                            <option key={month} value={month}>{month}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1">Year</label>
                        <select 
                          className="w-full p-2 border border-gray-300 rounded-md"
                          value={currentYearValue}
                          onChange={(e) => {
                            const year = e.target.value;
                            handleDateSelect(`${year}-${currentDateParts[1] || '01'}-${currentDayValue || '01'}`);
                          }}
                        >
                          <option value="">Year</option>
                          {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        className="px-4 py-2 bg-primary text-white rounded-md text-sm"
                        onClick={() => setShowDatePicker(false)}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {errors.dob && <p className="text-sm text-red-500">{errors.dob}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="gender" className="block text-sm font-medium">Gender</label>
              <select
                id="gender"
                name="gender"
                className={`w-full px-3 py-2 border rounded-md ${errors.gender ? 'border-red-500' : 'border-gray-300'}`}
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <p className="text-sm text-red-500">{errors.gender}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="address" className="block text-sm font-medium">Address</label>
              <textarea
                id="address"
                name="address"
                rows={3}
                className={`w-full px-3 py-2 border rounded-md ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your address"
                value={formData.address}
                onChange={handleChange}
              />
              {errors.address && <p className="text-sm text-red-500">{errors.address}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-medium">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className={`w-full px-3 py-2 border rounded-md ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
              />
              {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className={`w-full px-3 py-2 border rounded-md ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className={`w-full px-3 py-2 border rounded-md ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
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
                className={`w-full px-3 py-2 border rounded-md ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
            </div>
            
            <button
              type="submit"
              className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors"
            >
              Register
            </button>
          </form>
          
          <div className="mt-4 text-center text-sm">
            <p className="text-gray-500">
              Already have an account? <Link href="/" className="text-blue-600 hover:text-blue-800">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}