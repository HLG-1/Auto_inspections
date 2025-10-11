"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useState } from "react"

export function SystemSettings() {
  const [settings, setSettings] = useState({
    siteName: "Inspection Center",
    supportEmail: "support@inspectioncenter.com",
    inspectionPrice: 100,
    enableNotifications: true,
    enableAutoReminders: true,
    reminderDaysBefore: 3,
    maxAppointmentsPerDay: 20,
    inspectionDuration: 45,
  })

  const handleSave = () => {
    // TODO: Save settings via API
    console.log("Saving settings:", settings)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Configure basic system settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="site-name">Site Name</Label>
            <Input
              id="site-name"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="support-email">Support Email</Label>
            <Input
              id="support-email"
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="inspection-price">Inspection Price ($)</Label>
            <Input
              id="inspection-price"
              type="number"
              value={settings.inspectionPrice}
              onChange={(e) => setSettings({ ...settings, inspectionPrice: Number(e.target.value) })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>Manage email and SMS notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Notifications</Label>
              <p className="text-sm text-muted-foreground">Send email notifications to users</p>
            </div>
            <Switch
              checked={settings.enableNotifications}
              onCheckedChange={(checked) => setSettings({ ...settings, enableNotifications: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto Reminders</Label>
              <p className="text-sm text-muted-foreground">Automatically send appointment reminders</p>
            </div>
            <Switch
              checked={settings.enableAutoReminders}
              onCheckedChange={(checked) => setSettings({ ...settings, enableAutoReminders: checked })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reminder-days">Reminder Days Before Appointment</Label>
            <Input
              id="reminder-days"
              type="number"
              value={settings.reminderDaysBefore}
              onChange={(e) => setSettings({ ...settings, reminderDaysBefore: Number(e.target.value) })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appointment Settings</CardTitle>
          <CardDescription>Configure appointment scheduling parameters</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="max-appointments">Max Appointments Per Day</Label>
            <Input
              id="max-appointments"
              type="number"
              value={settings.maxAppointmentsPerDay}
              onChange={(e) => setSettings({ ...settings, maxAppointmentsPerDay: Number(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="inspection-duration">Inspection Duration (minutes)</Label>
            <Input
              id="inspection-duration"
              type="number"
              value={settings.inspectionDuration}
              onChange={(e) => setSettings({ ...settings, inspectionDuration: Number(e.target.value) })}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="outline">Reset to Defaults</Button>
        <Button onClick={handleSave}>Save Changes</Button>
      </div>
    </div>
  )
}
