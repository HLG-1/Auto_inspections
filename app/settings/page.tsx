import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { SystemSettings } from "@/components/admin/system-settings"

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">System Settings</h1>
          <p className="text-muted-foreground">Configure system-wide settings and preferences</p>
        </div>

        <SystemSettings />
      </div>
    </DashboardLayout>
  )
}
