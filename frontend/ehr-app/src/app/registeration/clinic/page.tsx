"use client"

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building } from 'lucide-react';
import axios from "axios";

type FormData = {
  name: string;
  address: string;
  phone: string;
  facilityId: string;
};

type Errors = {
  name?: string;
  address?: string;
  phone?: string;
  facilityId?: string;
};

export default function AddClinic() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    address: "",
    phone: "",
    facilityId: ""
  });

  const [errors, setErrors] = useState<Errors>({});
  const [facilities, setFacilities] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

//   // Mock function to fetch facilities from backend
//   useEffect(() => {
//     // In a real app, this would be an API call
//     const fetchFacilities = async () => {
//       setIsLoading(true);
//       try {
//         // Simulate API delay
//         await new Promise(resolve => setTimeout(resolve, 500));
        
//         // Mock data
//         const mockFacilities = [
//           { id: "1", name: "Main Hospital" },
//           { id: "2", name: "Downtown Medical Center" },
//           { id: "3", name: "Westside Healthcare Complex" },
//           { id: "4", name: "Eastview Medical Facility" },
//           { id: "5", name: "North County Health Center" }
//         ];
        
//         setFacilities(mockFacilities);
//       } catch (error) {
//         console.error("Error fetching facilities:", error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchFacilities();
//   }, []);

    useEffect(() => {
        const fetchFacilities = async () => {
        try {
            const response = await axios.get("http://localhost:8080/ehr-app/facilities");
            setFacilities(response.data); // assuming backend returns a JSON array
        } catch (error) {
            console.error("Error fetching facilities:", error);
        } finally {
            setIsLoading(false);
        }
        };

        fetchFacilities();
    }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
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
    const newErrors: Errors = {};
    
    // Name validation
    if (!formData.name) {
      newErrors.name = "Clinic name is required";
    }
    
    // Address validation
    if (!formData.address) {
      newErrors.address = "Address is required";
    }
    
    // Phone validation
    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be 10 digits";
    }
    
    // Facility validation
    if (!formData.facilityId) {
      newErrors.facilityId = "Facility is required";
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
      const userInfo = localStorage.getItem("userInfo") ? JSON.parse(localStorage.getItem("userInfo") as string) : null;
      const data = {
        ...formData,
        userId: userInfo.id
      };
      const response = await axios.post('http://localhost:8080/ehr-app/register/clinic', data);
      
      if (response.status === 201) {
        alert("Clinic added successfully!");
        router.push("/admin");
      }
    } catch (error) {
      // Handle errors from backend
      if (axios.isAxiosError(error) && error.response) {
        // The request was made and the server responded with a status code
        alert(`Clinic addition attempt failed: ${error.response.data.message || error.response.data}`);
      } else {
        alert("Clinic addition attempt failed: Could not connect to server");
      }
    }

    //   // In a real app, you would send this data to your backend
    //   console.log("Clinic data:", formData);
      
    //   // Simulate successful clinic addition
    //   alert("Clinic added successfully!");
    //   router.push("/admin");
    // };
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
            <Building className="h-12 w-12 text-primary" />
            <h1 className="text-2xl font-bold text-center">Add New Clinic</h1>
            <p className="text-gray-500 text-center">Enter clinic details to add it to the system</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-medium">Clinic Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter clinic name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="address" className="block text-sm font-medium">Address</label>
              <textarea
                id="address"
                name="address"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter clinic address"
                value={formData.address}
                onChange={handleChange}
              ></textarea>
              {errors.address && <p className="text-sm text-red-500">{errors.address}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-medium">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Enter clinic phone number"
                value={formData.phone}
                onChange={handleChange}
              />
              {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
            </div>
            
            <div className="space-y-2">
              <label htmlFor="facilityId" className="block text-sm font-medium">Facility</label>
              {isLoading ? (
                <div className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-500">
                  Loading facilities...
                </div>
              ) : (
                <select
                  id="facilityId"
                  name="facilityId"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={formData.facilityId}
                  onChange={handleChange}
                >
                  <option value="">Select facility</option>
                  {facilities.map(facility => (
                    <option key={facility.id} value={facility.id}>
                      {facility.name}
                    </option>
                  ))}
                </select>
              )}
              {errors.facilityId && <p className="text-sm text-red-500">{errors.facilityId}</p>}
            </div>
            
            <button
              type="submit"
              className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600"
              disabled={isLoading}
            >
              Add Clinic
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