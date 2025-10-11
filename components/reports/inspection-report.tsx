"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Printer } from "lucide-react"

interface InspectionReportProps {
  inspectionId: string
}

export function InspectionReport({ inspectionId }: InspectionReportProps) {
  // Mock inspection data
  const inspection = {
    id: inspectionId,
    appointmentId: "APP-001",
    date: new Date("2024-06-15"),
    technician: "Jane Smith",
    vehicle: {
      brand: "Toyota",
      model: "Camry",
      year: 2020,
      registration: "ABC123",
      vin: "1HGBH41JXMN109186",
      mileage: "45,000 km",
    },
    client: {
      name: "John Doe",
      email: "john@example.com",
      phone: "+1234567890",
    },
    result: "pass",
    categories: [
      {
        name: "Brakes",
        items: [
          { name: "Brake Pads", status: "pass" },
          { name: "Brake Discs", status: "pass" },
          { name: "Brake Fluid", status: "pass" },
          { name: "Parking Brake", status: "pass" },
        ],
      },
      {
        name: "Lights & Signals",
        items: [
          { name: "Headlights", status: "pass" },
          { name: "Tail Lights", status: "pass" },
          { name: "Turn Signals", status: "pass" },
          { name: "Brake Lights", status: "pass" },
        ],
      },
      {
        name: "Tires & Wheels",
        items: [
          { name: "Tire Tread", status: "pass" },
          { name: "Tire Pressure", status: "pass" },
          { name: "Wheel Alignment", status: "pass" },
          { name: "Spare Tire", status: "pass" },
        ],
      },
    ],
    defects: [],
    notes: "Vehicle is in excellent condition. All systems functioning properly.",
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    // TODO: Generate and download PDF report
    console.log("Downloading report...")
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Inspection Report</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-semibold mb-3 text-primary">Vehicle Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Brand & Model:</span>
                  <span className="font-medium">
                    {inspection.vehicle.brand} {inspection.vehicle.model}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Year:</span>
                  <span className="font-medium">{inspection.vehicle.year}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Registration:</span>
                  <span className="font-medium">{inspection.vehicle.registration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">VIN:</span>
                  <span className="font-medium">{inspection.vehicle.vin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mileage:</span>
                  <span className="font-medium">{inspection.vehicle.mileage}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-primary">Inspection Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-medium">{inspection.date.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Technician:</span>
                  <span className="font-medium">{inspection.technician}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Appointment ID:</span>
                  <span className="font-medium">{inspection.appointmentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Client:</span>
                  <span className="font-medium">{inspection.client.name}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4 bg-green-50">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Overall Result:</span>
              <Badge className="bg-green-100 text-green-700 text-lg px-4 py-2">{inspection.result.toUpperCase()}</Badge>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-primary">Inspection Checklist</h3>
            <div className="space-y-4">
              {inspection.categories.map((category) => (
                <div key={category.name} className="rounded-lg border p-4">
                  <h4 className="font-medium mb-3">{category.name}</h4>
                  <div className="grid gap-2 md:grid-cols-2">
                    {category.items.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <span>{item.name}</span>
                        <Badge
                          variant={item.status === "pass" ? "default" : "destructive"}
                          className={item.status === "pass" ? "bg-green-100 text-green-700" : ""}
                        >
                          {item.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {inspection.defects.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 text-primary">Defects Found</h3>
              <div className="space-y-2">
                {inspection.defects.map((defect: any, index: number) => (
                  <div key={index} className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{defect.category}</span>
                      <Badge variant="destructive">{defect.severity}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Location: {defect.location}</p>
                    <p className="text-sm mt-1">{defect.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {inspection.notes && (
            <div>
              <h3 className="font-semibold mb-3 text-primary">Technician Notes</h3>
              <p className="text-sm text-muted-foreground rounded-lg border p-4 bg-muted/50">{inspection.notes}</p>
            </div>
          )}

          <div className="pt-6 border-t text-center text-xs text-muted-foreground">
            <p>This report was generated on {new Date().toLocaleDateString()}</p>
            <p className="mt-1">Inspection Center - Professional Vehicle Inspection Services</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
