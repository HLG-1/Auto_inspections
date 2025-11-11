"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Car, Plus, AlertCircle, Trash2 } from "lucide-react"

interface Appointment {
  id: number
  vehicle_id: number
  vehicle_name: string | null
  inspection_type: string | null
  appointment_date: string
  appointment_time: string
  notes: string | null
  status: number
}

export default function AppointmentsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user?.id) {
        setLoading(false)
        return
      }

      try {
        console.log('🔍 [APPOINTMENTS] Récupération pour user:', user.id)
        
        const response = await fetch(`/api/appointments/user?userId=${user.id}`)
        const data = await response.json()

        if (response.ok) {
          console.log('✅ [APPOINTMENTS] Trouvés:', data.count)
          setAppointments(data.appointments || [])
        } else {
          console.error('❌ [APPOINTMENTS] Erreur:', data.error)
          setError(data.error)
        }
      } catch (err) {
        console.error('❌ [APPOINTMENTS] Erreur fetch:', err)
        setError('Erreur lors de la récupération des rendez-vous')
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
    
    // Rafraîchir la liste toutes les 5 secondes pour voir les nouveaux rendez-vous
    const interval = setInterval(() => {
      if (user?.id) {
        fetchAppointments()
      }
    }, 5000)
    
    return () => clearInterval(interval)
  }, [user?.id])

  const getStatusColor = (status: number) => {
    switch (status) {
      case 1: // confirmed
        return "bg-green-100 text-green-700"
      case 0: // pending
        return "bg-yellow-100 text-yellow-700"
      case 2: // completed
        return "bg-blue-100 text-blue-700"
      case -1: // cancelled
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusLabel = (status: number) => {
    switch (status) {
      case 1:
        return "confirmed"
      case 0:
        return "pending"
      case 2:
        return "completed"
      case -1:
        return "cancelled"
      default:
        return "unknown"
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
    // Si le temps est déjà formaté (ex: "10:00 AM"), le retourner tel quel
    if (time.includes("AM") || time.includes("PM")) {
      return time
    }
    // Sinon, formater depuis HH:MM vers HH:MM AM/PM
    const [hours, minutes] = time.split(":")
    const hour = parseInt(hours, 10)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  const handleDelete = async (appointmentId: number) => {
    // Demander confirmation
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ?')) {
      return
    }

    try {
      console.log('🗑️ [APPOINTMENTS] Suppression du rendez-vous:', appointmentId)
      
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok) {
        console.log('✅ [APPOINTMENTS] Rendez-vous supprimé')
        // Rafraîchir la liste des rendez-vous
        setAppointments(appointments.filter(apt => apt.id !== appointmentId))
      } else {
        console.error('❌ [APPOINTMENTS] Erreur:', data.error)
        setError(data.error || 'Erreur lors de la suppression')
      }
    } catch (err) {
      console.error('❌ [APPOINTMENTS] Erreur fetch:', err)
      setError('Erreur lors de la suppression du rendez-vous')
    }
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Appointments</h1>
            <p className="text-muted-foreground">Manage your inspection appointments</p>
          </div>
          <Button asChild>
            <a href="/appointments/new">
              <Plus className="mr-2 h-4 w-4" />
              Book Appointment
            </a>
          </Button>
        </div>

        {loading && (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Chargement...</p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50 mb-4">
            <CardContent className="p-8 flex items-center gap-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
              <p className="text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {!loading && !error && appointments.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-muted-foreground">
                Aucun rendez-vous
              </p>
              <p className="text-sm text-muted-foreground">
                Vous n'avez pas encore créé de rendez-vous.
              </p>
            </CardContent>
          </Card>
        )}

        {!loading && !error && appointments.length > 0 && (
          <div className="grid gap-4">
            {appointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                        <Car className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">
                          {appointment.vehicle_name || `Véhicule #${appointment.vehicle_id}`}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {getInspectionTypeLabel(appointment.inspection_type)}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(appointment.appointment_date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatTime(appointment.appointment_time)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Badge className={getStatusColor(appointment.status)}>
                        {getStatusLabel(appointment.status)}
                      </Badge>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDelete(appointment.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-2"
                        title="Supprimer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
