// PDF generation utilities for inspection certificates
// In production, this would use a library like jsPDF or PDFKit

export interface CertificateData {
  certificateNumber: string
  vehicleInfo: {
    brand: string
    model: string
    year: number
    registration: string
    vin: string
    color: string
  }
  inspectionInfo: {
    date: Date
    technicianName: string
    result: "pass" | "fail" | "conditional"
    overallNotes?: string
  }
  defects: Array<{
    category: string
    severity: string
    description: string
    location: string
  }>
  expiryDate: Date
}

export async function generateCertificatePDF(data: CertificateData): Promise<Blob> {
  // TODO: Implement actual PDF generation using jsPDF or similar
  // This is a mock implementation

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .certificate-number { font-size: 14px; color: #666; }
          .title { font-size: 28px; font-weight: bold; color: #0B5ED7; margin: 10px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; border-bottom: 2px solid #0B5ED7; padding-bottom: 5px; }
          .info-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .label { font-weight: bold; }
          .result { padding: 10px; text-align: center; font-size: 20px; font-weight: bold; margin: 20px 0; }
          .result.pass { background: #d4edda; color: #155724; }
          .result.fail { background: #f8d7da; color: #721c24; }
          .result.conditional { background: #fff3cd; color: #856404; }
          .defect { background: #f8f9fa; padding: 10px; margin: 10px 0; border-left: 4px solid #dc3545; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="certificate-number">Certificate No: ${data.certificateNumber}</div>
          <div class="title">VEHICLE TECHNICAL INSPECTION CERTIFICATE</div>
          <div>Inspection Center - Professional Vehicle Inspection Services</div>
        </div>

        <div class="section">
          <div class="section-title">Vehicle Information</div>
          <div class="info-row"><span class="label">Brand & Model:</span> <span>${data.vehicleInfo.brand} ${data.vehicleInfo.model}</span></div>
          <div class="info-row"><span class="label">Year:</span> <span>${data.vehicleInfo.year}</span></div>
          <div class="info-row"><span class="label">Registration:</span> <span>${data.vehicleInfo.registration}</span></div>
          <div class="info-row"><span class="label">VIN:</span> <span>${data.vehicleInfo.vin}</span></div>
          <div class="info-row"><span class="label">Color:</span> <span>${data.vehicleInfo.color}</span></div>
        </div>

        <div class="section">
          <div class="section-title">Inspection Details</div>
          <div class="info-row"><span class="label">Inspection Date:</span> <span>${data.inspectionInfo.date.toLocaleDateString()}</span></div>
          <div class="info-row"><span class="label">Technician:</span> <span>${data.inspectionInfo.technicianName}</span></div>
          <div class="info-row"><span class="label">Valid Until:</span> <span>${data.expiryDate.toLocaleDateString()}</span></div>
        </div>

        <div class="result ${data.inspectionInfo.result}">
          INSPECTION RESULT: ${data.inspectionInfo.result.toUpperCase()}
        </div>

        ${
          data.defects.length > 0
            ? `
          <div class="section">
            <div class="section-title">Defects Found (${data.defects.length})</div>
            ${data.defects
              .map(
                (defect) => `
              <div class="defect">
                <div><strong>${defect.category}</strong> - ${defect.severity.toUpperCase()}</div>
                <div>Location: ${defect.location}</div>
                <div>${defect.description}</div>
              </div>
            `,
              )
              .join("")}
          </div>
        `
            : '<div class="section"><div class="section-title">No Defects Found</div><p>Vehicle passed all inspection criteria.</p></div>'
        }

        ${
          data.inspectionInfo.overallNotes
            ? `
          <div class="section">
            <div class="section-title">Additional Notes</div>
            <p>${data.inspectionInfo.overallNotes}</p>
          </div>
        `
            : ""
        }

        <div class="footer">
          <p>This certificate is valid for one year from the inspection date.</p>
          <p>Inspection Center - Certified Technical Inspection Services</p>
        </div>
      </body>
    </html>
  `

  // Convert HTML to Blob (in production, use proper PDF generation)
  const blob = new Blob([htmlContent], { type: "text/html" })
  return blob
}

export async function downloadCertificate(certificateNumber: string, data: CertificateData) {
  const pdfBlob = await generateCertificatePDF(data)
  const url = URL.createObjectURL(pdfBlob)
  const link = document.createElement("a")
  link.href = url
  link.download = `certificate-${certificateNumber}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
