"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Eye } from "lucide-react"

export default function CertificatesPage() {
  // Mock data - will be replaced with API calls
  const certificates = [
    {
      id: "1",
      certificateNumber: "CERT-2024-001234",
      vehicle: "Toyota Camry - ABC123",
      issueDate: "2024-06-15",
      expiryDate: "2025-06-15",
      result: "pass",
      status: "active",
    },
    {
      id: "2",
      certificateNumber: "CERT-2024-001235",
      vehicle: "Honda Civic - XYZ789",
      issueDate: "2024-03-20",
      expiryDate: "2025-03-20",
      result: "pass",
      status: "active",
    },
    {
      id: "3",
      certificateNumber: "CERT-2023-009876",
      vehicle: "Ford Focus - DEF456",
      issueDate: "2023-01-10",
      expiryDate: "2024-01-10",
      result: "conditional",
      status: "expired",
    },
  ]

  const getResultColor = (result: string) => {
    switch (result) {
      case "pass":
        return "bg-green-100 text-green-700"
      case "conditional":
        return "bg-yellow-100 text-yellow-700"
      case "fail":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Inspection Certificates</h1>
          <p className="text-muted-foreground">View and download your inspection certificates</p>
        </div>

        <div className="grid gap-4">
          {certificates.map((certificate) => (
            <Card key={certificate.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{certificate.certificateNumber}</h3>
                      <p className="text-sm text-muted-foreground">{certificate.vehicle}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Issued: {certificate.issueDate}</span>
                        <span>Expires: {certificate.expiryDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getResultColor(certificate.result)}>{certificate.result}</Badge>
                    <Badge variant={certificate.status === "expired" ? "destructive" : "default"}>
                      {certificate.status}
                    </Badge>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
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
