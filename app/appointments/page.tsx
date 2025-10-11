"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Car, Plus } from "lucide-react"

export default function AppointmentsPage() {
  // Mock data - will be replaced with API calls
  const appointments = [
    {
      id: "1",
      vehicle: "Toyota Camry",
      registration: "ABC123",
      date: "2025-01-15",
      time: "10:00 AM",
      status: "confirmed",
      type: "Periodic Inspection",
    },
    {
      id: "2",
      vehicle: "Honda Civic",
      registration: "XYZ789",
      date: "2025-01-20",
      time: "2:00 PM",
      status: "pending",
      type: "Pre-Purchase Inspection",
    },
    {
      id: "3",
      vehicle: "Ford Focus",
      registration: "DEF456",
      date: "2024-12-10",
      time: "11:00 AM",
      status: "completed",
      type: "Periodic Inspection",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      case "completed":
        return "bg-blue-100 text-blue-700"
      case "cancelled":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Appointments</h1>
            <p className="text-muted-foreground">Manage your inspection appointments</p>
          </div>
          <Button asChild>
            <a href="/appointments/new">
              <Plus className="mr-2 h-4 w-4" />
              Book Appointment
            </a>
          </Button>
        </div>

        <div className="grid gap-4">
          {appointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Car className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">
                        {appointment.vehicle} - {appointment.registration}
                      </h3>
                      <p className="text-sm text-muted-foreground">{appointment.type}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {appointment.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {appointment.time}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(appointment.status)}>{appointment.status}</Badge>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
