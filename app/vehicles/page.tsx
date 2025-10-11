"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Car, Plus, Calendar } from "lucide-react"

export default function VehiclesPage() {
  // Mock data - will be replaced with API calls
  const vehicles = [
    {
      id: "1",
      brand: "Toyota",
      model: "Camry",
      year: 2020,
      registration: "ABC123",
      color: "Silver",
      lastInspection: "2024-06-15",
      nextInspection: "2025-06-15",
      status: "active",
    },
    {
      id: "2",
      brand: "Honda",
      model: "Civic",
      year: 2019,
      registration: "XYZ789",
      color: "Blue",
      lastInspection: "2024-03-20",
      nextInspection: "2025-03-20",
      status: "active",
    },
    {
      id: "3",
      brand: "Ford",
      model: "Focus",
      year: 2018,
      registration: "DEF456",
      color: "Red",
      lastInspection: "2024-01-10",
      nextInspection: "2025-01-10",
      status: "expiring-soon",
    },
  ]

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Vehicles</h1>
            <p className="text-muted-foreground">Manage your registered vehicles</p>
          </div>
          <Button asChild>
            <a href="/vehicles/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Vehicle
            </a>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Car className="h-6 w-6 text-primary" />
                  </div>
                  <Badge variant={vehicle.status === "expiring-soon" ? "destructive" : "default"}>
                    {vehicle.status === "expiring-soon" ? "Expiring Soon" : "Active"}
                  </Badge>
                </div>

                <h3 className="text-xl font-semibold mb-1">
                  {vehicle.brand} {vehicle.model}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {vehicle.year} • {vehicle.color} • {vehicle.registration}
                </p>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Last Inspection:</span>
                    <span className="font-medium">{vehicle.lastInspection}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Next Due:</span>
                    <span className="font-medium">{vehicle.nextInspection}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    View Details
                  </Button>
                  <Button size="sm" className="flex-1" asChild>
                    <a href="/appointments/new">
                      <Calendar className="mr-1 h-3 w-3" />
                      Book
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
