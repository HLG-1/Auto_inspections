import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { PaymentForm } from "@/components/payments/payment-form"

export default function PaymentPage({ params }: { params: { appointmentId: string } }) {
  // Mock appointment data - will be replaced with API call
  const amount = 100

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Complete Payment</h1>
          <p className="text-muted-foreground">Secure payment for your inspection appointment</p>
        </div>

        <PaymentForm appointmentId={params.appointmentId} amount={amount} />
      </div>
    </DashboardLayout>
  )
}
