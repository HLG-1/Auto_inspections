import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { InspectionReport } from "@/components/reports/inspection-report"

export default function InspectionReportPage({ params }: { params: { id: string } }) {
  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Inspection Report</h1>
          <p className="text-muted-foreground">Detailed inspection report and findings</p>
        </div>

        <InspectionReport inspectionId={params.id} />
      </div>
    </DashboardLayout>
  )
}
