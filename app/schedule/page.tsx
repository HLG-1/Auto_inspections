"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"

export default function SchedulePage() {
  // Mock schedule data
  const schedule = [
    {
      time: "08:00 AM",
      appointments: [
        { id: "1", vehicle: "Toyota Camry - ABC123", client: "John Doe", type: "Periodic", status: "confirmed" },
      ],
    },
    {
      time: "09:00 AM",
      appointments: [],
    },
    {
      time: "10:00 AM",
      appointments: [
        { id: "2", vehicle: "Honda Civic - XYZ789", client: "Jane Smith", type: "Pre-Purchase", status: "confirmed" },
      ],
    },
    {
      time: "11:00 AM",
      appointments: [
        { id: "3", vehicle: "Ford Focus - DEF456", client: "Bob Johnson", type: "Periodic", status: "pending" },
      ],
    },
    {
      time: "12:00 PM",
      appointments: [],
    },
    {
      time: "01:00 PM",
      appointments: [],
    },
    {
      time: "02:00 PM",
      appointments: [
        { id: "4", vehicle: "BMW 3 Series - GHI789", client: "Alice Brown", type: "Post-Repair", status: "confirmed" },
      ],
    },
    {
      time: "03:00 PM",
      appointments: [],
    },
    {
      time: "04:00 PM",
      appointments: [],
    },
  ]

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Today's Schedule</h1>
          <p className="text-muted-foreground">View your inspection appointments for today</p>
        </div>

        <div className="grid gap-4">
          {schedule.map((slot) => (
            <Card key={slot.time}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex items-center gap-2 min-w-[100px]">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{slot.time}</span>
                  </div>

                  {slot.appointments.length === 0 ? (
                    <div className="flex-1 text-center py-4 text-muted-foreground border-2 border-dashed rounded-lg">
                      No appointments scheduled
                    </div>
                  ) : (
                    <div className="flex-1 space-y-2">
                      {slot.appointments.map((appointment) => (
                        <div key={appointment.id} className="flex items-center justify-between rounded-lg border p-4">
                          <div>
                            <p className="font-medium">{appointment.vehicle}</p>
                            <p className="text-sm text-muted-foreground">
                              Client: {appointment.client} • {appointment.type} Inspection
                            </p>
                          </div>
                          <Badge variant={appointment.status === "confirmed" ? "default" : "secondary"}>
                            {appointment.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
