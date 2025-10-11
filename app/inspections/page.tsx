"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ClipboardCheck, Clock, CheckCircle, XCircle } from "lucide-react"

export default function InspectionsPage() {
  // Mock data - will be replaced with API calls
  const inspections = [
    {
      id: "1",
      appointmentId: "APP-001",
      vehicle: "Toyota Camry - ABC123",
      client: "John Doe",
      scheduledTime: "10:00 AM",
      status: "in-progress",
      type: "Periodic Inspection",
    },
    {
      id: "2",
      appointmentId: "APP-002",
      vehicle: "Honda Civic - XYZ789",
      client: "Jane Smith",
      scheduledTime: "2:00 PM",
      status: "pending",
      type: "Pre-Purchase Inspection",
    },
    {
      id: "3",
      appointmentId: "APP-003",
      vehicle: "Ford Focus - DEF456",
      client: "Bob Johnson",
      scheduledTime: "11:00 AM",
      status: "completed",
      type: "Periodic Inspection",
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "in-progress":
        return <Clock className="h-5 w-5 text-blue-600" />
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "pending":
        return <ClipboardCheck className="h-5 w-5 text-yellow-600" />
      default:
        return <XCircle className="h-5 w-5 text-red-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in-progress":
        return "bg-blue-100 text-blue-700"
      case "completed":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-yellow-100 text-yellow-700"
      default:
        return "bg-red-100 text-red-700"
    }
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Today's Inspections</h1>
          <p className="text-muted-foreground">Manage and perform vehicle inspections</p>
        </div>

        <div className="grid gap-4">
          {inspections.map((inspection) => (
            <Card key={inspection.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      {getStatusIcon(inspection.status)}
                    </div>
                    <div>
                      <h3 className="font-semibold">{inspection.vehicle}</h3>
                      <p className="text-sm text-muted-foreground">
                        Client: {inspection.client} • {inspection.type}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Appointment: {inspection.appointmentId}</span>
                        <span>Time: {inspection.scheduledTime}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(inspection.status)}>{inspection.status}</Badge>
                    <Button asChild>
                      <a href={`/inspections/${inspection.id}`}>
                        {inspection.status === "pending" ? "Start Inspection" : "View Details"}
                      </a>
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
