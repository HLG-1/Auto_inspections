"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ClipboardCheck, Clock, CheckCircle, XCircle, Calendar } from "lucide-react"

interface AppointmentWithUser {
  id: number
  user_id: number
  vehicle_name: string | null
  inspection_type: string | null
  appointment_date: string
  appointment_time: string
  notes: string | null
  status: number
  user: {
    id: number
    username: string
    email: string | null
  } | null
}

export default function InspectionsPage() {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    // Par défaut, aujourd'hui
    return new Date().toISOString().split('T')[0]
  })
  const [appointments, setAppointments] = useState<AppointmentWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!selectedDate) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/appointments/with-users?date=${selectedDate}`)
        const data = await response.json()

        if (response.ok) {
          setAppointments(data.appointments || [])
        } else {
          setError(data.error || 'Erreur lors de la récupération des rendez-vous')
        }
      } catch (err) {
        console.error('Erreur lors de la récupération des rendez-vous:', err)
        setError('Erreur lors de la récupération des rendez-vous')
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [selectedDate])

  const getStatusLabel = (status: number) => {
    switch (status) {
      case 0:
        return "pending"
      case 1:
        return "confirmed"
      case 2:
        return "completed"
      case -1:
        return "cancelled"
      default:
        return "unknown"
    }
  }

  const getStatusIcon = (status: number) => {
    switch (status) {
      case 2: // completed
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 1: // confirmed
        return <Clock className="h-5 w-5 text-blue-600" />
      case 0: // pending
        return <ClipboardCheck className="h-5 w-5 text-yellow-600" />
      default:
        return <XCircle className="h-5 w-5 text-red-600" />
    }
  }

  const getStatusColor = (status: number) => {
    switch (status) {
      case 2: // completed
        return "bg-green-100 text-green-700"
      case 1: // confirmed
        return "bg-blue-100 text-blue-700"
      case 0: // pending
        return "bg-yellow-100 text-yellow-700"
      default:
        return "bg-red-100 text-red-700"
    }
  }

  const getInspectionTypeLabel = (type: string | null) => {
    if (!type) return "Inspection"
    switch (type) {
      case "periodic":
        return "Inspection périodique"
      case "pre-purchase":
        return "Inspection avant achat"
      case "post-repair":
        return "Contrôle après réparation"
      default:
        return type
    }
  }

  const formatTime = (time: string) => {
    if (time.includes("AM") || time.includes("PM")) {
      return time
    }
    const [hours, minutes] = time.split(":")
    const hour = parseInt(hours, 10)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Today's Inspections</h1>
          <p className="text-muted-foreground">Manage and perform vehicle inspections</p>
        </div>

        <div className="mb-6">
          <Label htmlFor="date" className="mb-2 block">Sélectionner une date</Label>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        ) : appointments.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                Aucun rendez-vous pour le {new Date(selectedDate).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {appointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        {getStatusIcon(appointment.status)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {appointment.vehicle_name || `Véhicule #${appointment.vehicle_id}`}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-medium">Client:</span> {appointment.user?.username || 'Utilisateur inconnu'}
                          {appointment.user?.email && ` (${appointment.user.email})`}
                          {' • '}
                          {getInspectionTypeLabel(appointment.inspection_type)}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>Rendez-vous ID: #{appointment.id}</span>
                          <span>Heure: {formatTime(appointment.appointment_time)}</span>
                          {appointment.notes && (
                            <span className="italic">Notes: {appointment.notes}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Badge className={getStatusColor(appointment.status)}>
                        {getStatusLabel(appointment.status)}
                      </Badge>
                      <Button asChild>
                        <a href={`/inspections/${appointment.id}`}>
                          {appointment.status === 0 ? "Start Inspection" : "View Details"}
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
