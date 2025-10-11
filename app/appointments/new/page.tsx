import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { BookingForm } from "@/components/appointments/booking-form"

export default function NewAppointmentPage() {
  return (
    <DashboardLayout>
      <div className="p-8">
        <BookingForm />
      </div>
    </DashboardLayout>
  )
}
