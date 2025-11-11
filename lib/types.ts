// Core type definitions for the inspection center system

export type UserRole = "client" | "technician" | "admin" | "inspector"

export interface User {
  id: number
  username: string
  role: UserRole
  email?: string
  name?: string
  phone?: string
  createdAt?: Date
}

export interface Vehicle {
  id: string
  userId: string
  registrationNumber: string
  brand: string
  model: string
  year: number
  vin?: string
  color?: string
}

export interface Appointment {
  id: string
  userId: string
  vehicleId: string
  date: Date
  timeSlot: string
  status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled"
  inspectionType: "periodic" | "pre-purchase" | "post-repair"
  notes?: string
  createdAt: Date
}

export interface Inspection {
  id: string
  appointmentId: string
  technicianId: string
  vehicleId: string
  status: "not-started" | "in-progress" | "completed" | "failed"
  startTime?: Date
  endTime?: Date
  overallResult?: "pass" | "fail" | "conditional"
  defects: Defect[]
  notes?: string
}

export interface Defect {
  id: string
  category: string
  severity: "minor" | "major" | "critical"
  description: string
  location: string
  imageUrl?: string
}

export interface Certificate {
  id: string
  inspectionId: string
  vehicleId: string
  issueDate: Date
  expiryDate: Date
  result: "pass" | "fail" | "conditional"
  certificateNumber: string
  pdfUrl?: string
}

export interface Payment {
  id: string
  appointmentId: string
  userId: string
  amount: number
  currency: string
  status: "pending" | "completed" | "failed" | "refunded"
  paymentMethod: string
  transactionId?: string
  createdAt: Date
}
