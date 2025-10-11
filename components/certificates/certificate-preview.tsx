"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Eye, Share2 } from "lucide-react"
import type { CertificateData } from "@/lib/pdf-generator"
import { downloadCertificate } from "@/lib/pdf-generator"

interface CertificatePreviewProps {
  certificate: CertificateData
}

export function CertificatePreview({ certificate }: CertificatePreviewProps) {
  const handleDownload = async () => {
    await downloadCertificate(certificate.certificateNumber, certificate)
  }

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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Inspection Certificate</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Certificate No: {certificate.certificateNumber}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="rounded-lg border p-6 bg-gradient-to-br from-blue-50 to-slate-50">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-primary mb-2">VEHICLE TECHNICAL INSPECTION CERTIFICATE</h2>
              <p className="text-sm text-muted-foreground">
                Inspection Center - Professional Vehicle Inspection Services
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-semibold mb-3 text-primary">Vehicle Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Brand & Model:</span>
                    <span className="font-medium">
                      {certificate.vehicleInfo.brand} {certificate.vehicleInfo.model}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Year:</span>
                    <span className="font-medium">{certificate.vehicleInfo.year}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Registration:</span>
                    <span className="font-medium">{certificate.vehicleInfo.registration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">VIN:</span>
                    <span className="font-medium">{certificate.vehicleInfo.vin}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Color:</span>
                    <span className="font-medium">{certificate.vehicleInfo.color}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3 text-primary">Inspection Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Inspection Date:</span>
                    <span className="font-medium">{certificate.inspectionInfo.date.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Technician:</span>
                    <span className="font-medium">{certificate.inspectionInfo.technicianName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Valid Until:</span>
                    <span className="font-medium">{certificate.expiryDate.toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-2">INSPECTION RESULT</p>
              <Badge className={`${getResultColor(certificate.inspectionInfo.result)} text-lg px-4 py-2`}>
                {certificate.inspectionInfo.result.toUpperCase()}
              </Badge>
            </div>

            {certificate.defects.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold mb-3 text-primary">Defects Found ({certificate.defects.length})</h3>
                <div className="space-y-2">
                  {certificate.defects.map((defect, index) => (
                    <div key={index} className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{defect.category}</span>
                        <Badge variant="destructive" className="text-xs">
                          {defect.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Location: {defect.location}</p>
                      <p className="text-sm mt-1">{defect.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {certificate.inspectionInfo.overallNotes && (
              <div className="mt-6">
                <h3 className="font-semibold mb-3 text-primary">Additional Notes</h3>
                <p className="text-sm text-muted-foreground">{certificate.inspectionInfo.overallNotes}</p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t text-center text-xs text-muted-foreground">
              <p>This certificate is valid for one year from the inspection date.</p>
              <p className="mt-1">Inspection Center - Certified Technical Inspection Services</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
