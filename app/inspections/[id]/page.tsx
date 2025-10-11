import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { InspectionForm } from "@/components/inspections/inspection-form"

export default function InspectionDetailPage({ params }: { params: { id: string } }) {
  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Vehicle Inspection</h1>
          <p className="text-muted-foreground">Complete the inspection checklist and record any defects</p>
        </div>

        <InspectionForm inspectionId={params.id} />
      </div>
    </DashboardLayout>
  )
}
