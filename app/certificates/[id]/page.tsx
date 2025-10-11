"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { CertificatePreview } from "@/components/certificates/certificate-preview"
import type { CertificateData } from "@/lib/pdf-generator"

export default function CertificateDetailPage({ params }: { params: { id: string } }) {
  // Mock certificate data - will be replaced with API call
  const certificate: CertificateData = {
    certificateNumber: "CERT-2024-001234",
    vehicleInfo: {
      brand: "Toyota",
      model: "Camry",
      year: 2020,
      registration: "ABC123",
      vin: "1HGBH41JXMN109186",
      color: "Silver",
    },
    inspectionInfo: {
      date: new Date("2024-06-15"),
      technicianName: "Jane Smith",
      result: "pass",
      overallNotes: "Vehicle is in excellent condition. All systems functioning properly.",
    },
    defects: [],
    expiryDate: new Date("2025-06-15"),
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Certificate Details</h1>
          <p className="text-muted-foreground">View and download your inspection certificate</p>
        </div>

        <CertificatePreview certificate={certificate} />
      </div>
    </DashboardLayout>
  )
}
