"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Loader2 } from "lucide-react"

interface Appointment {
  id: number
  appointment_date: string
  appointment_time: string
  vehicle_name: string | null
  inspection_type: string | null
  status: number
}

interface FormattedAppointment {
  id: string
  date: string
  time_slot: string
  vehicle: {
    make: string
    model: string
    plate_number: string
  }
  status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled"
  type: "periodic" | "pre-purchase" | "post-repair"
}

// Fonction utilitaire pour formater l'heure
const formatTime = (timeString: string) => {
  const [hours, minutes] = timeString.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const formattedHour = hour % 12 || 12
  return `${formattedHour}:${minutes} ${ampm}`
}

export default function SchedulePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [appointments, setAppointments] = useState<FormattedAppointment[]>([])
  
  // Créer des créneaux horaires vides (9h-13h et 14h-20h)
  const timeSlots = [
    ...Array.from({ length: 5 }, (_, i) => {
      const hour = 9 + i // De 9h à 13h
      return {
        time: `${String(hour).padStart(2, '0')}:00`,
        timeValue: `${String(hour).padStart(2, '0')}:00`,
        appointments: [] as FormattedAppointment[]
      }
    }),
    ...Array.from({ length: 7 }, (_, i) => {
      const hour = 14 + i // De 14h à 20h
      return {
        time: `${String(hour).padStart(2, '0')}:00`,
        timeValue: `${String(hour).padStart(2, '0')}:00`,
        appointments: [] as FormattedAppointment[]
      }
    })
  ]

  // Fonction pour convertir le statut numérique en string
  const getStatusString = (status: number): "pending" | "confirmed" | "in-progress" | "completed" | "cancelled" => {
    switch (status) {
      case 0: return "pending"
      case 1: return "confirmed"
      case 2: return "completed"
      case -1: return "cancelled"
      default: return "pending"
    }
  }

  // Fonction pour convertir le type d'inspection
  const getInspectionType = (type: string | null): "periodic" | "pre-purchase" | "post-repair" => {
    if (!type) return "periodic"
    if (type.includes("pre-purchase")) return "pre-purchase"
    if (type.includes("post-repair")) return "post-repair"
    return "periodic"
  }

  // Fonction pour parser le nom du véhicule
  const parseVehicleName = (vehicleName: string | null) => {
    if (!vehicleName) {
      return { make: "Unknown", model: "Vehicle", plate_number: "N/A" }
    }
    const parts = vehicleName.split(' ')
    if (parts.length >= 2) {
      return {
        make: parts[0],
        model: parts.slice(1).join(' '),
        plate_number: "N/A"
      }
    }
    return {
      make: vehicleName,
      model: "",
      plate_number: "N/A"
    }
  }

  // Charger les rendez-vous de l'utilisateur pour aujourd'hui
  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user?.id) {
        setLoading(false)
        return
      }
      
      setLoading(true)
      setError(null)
      
      try {
        const today = new Date().toISOString().split('T')[0]
        
        // Récupérer tous les rendez-vous de l'utilisateur
        const response = await fetch(`/api/appointments/user?userId=${user.id}`)
        
        if (!response.ok) {
          throw new Error('Failed to fetch appointments')
        }
        
        const data = await response.json()
        
        // Filtrer les rendez-vous d'aujourd'hui et les formater
        const todayAppointments: FormattedAppointment[] = (data.appointments || [])
          .filter((apt: Appointment) => {
            const aptDate = new Date(apt.appointment_date).toISOString().split('T')[0]
            return aptDate === today && apt.status !== -1 // Exclure les annulés
          })
          .map((apt: Appointment) => {
            const vehicle = parseVehicleName(apt.vehicle_name)
            return {
              id: apt.id.toString(),
              date: new Date(apt.appointment_date).toISOString().split('T')[0],
              time_slot: apt.appointment_time,
              vehicle: {
                make: vehicle.make,
                model: vehicle.model,
                plate_number: vehicle.plate_number
              },
              status: getStatusString(apt.status),
              type: getInspectionType(apt.inspection_type)
            }
          })
        
        setAppointments(todayAppointments)
      } catch (err) {
        console.error('Error fetching appointments:', err)
        setError('Failed to load appointments. Please try again later.')
      } finally {
        setLoading(false)
      }
    }
    
    fetchAppointments()
  }, [user])
  
  // Grouper les rendez-vous par créneau horaire
  const schedule = timeSlots.map(slot => {
    const slotAppointments = appointments.filter(
      app => app.time_slot.startsWith(slot.timeValue.split(':')[0].padStart(2, '0'))
    )
    
    return {
      time: formatTime(slot.time),
      appointments: slotAppointments.map(app => ({
        id: app.id,
        vehicle: `${app.vehicle.make} ${app.vehicle.model}${app.vehicle.plate_number !== 'N/A' ? ` - ${app.vehicle.plate_number}` : ''}`,
        type: app.type.split('-').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' '),
        status: app.status,
        rawData: app
      }))
    }
  })

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Today's Schedule</h1>
          <p className="text-muted-foreground">View your inspection appointments for today</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading appointments...</span>
          </div>
        ) : error ? (
          <div className="rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="rounded-md bg-blue-50 p-4 text-center">
            <h3 className="text-sm font-medium text-blue-800">No appointments found</h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>You don't have any appointments scheduled for today.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            {schedule.map((slot) => (
              <Card key={slot.time}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex items-center gap-2 min-w-[100px]">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{slot.time}</span>
                    </div>

                    {slot.appointments.length === 0 ? (
                      <div className="flex-1 text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
                        No appointments scheduled
                      </div>
                    ) : (
                      <div className="flex-1 space-y-2">
                        {slot.appointments.map((appointment) => (
                          <div key={appointment.id} className="flex items-center justify-between rounded-lg border p-4">
                            <div>
                              <p className="font-medium">{appointment.vehicle}</p>
                              <div className="text-sm text-muted-foreground">
                                <p>{appointment.type} Inspection</p>
                              </div>
                            </div>
                            <Badge 
                              variant={
                                appointment.status === "confirmed" ? "default" : 
                                appointment.status === "completed" ? "secondary" :
                                appointment.status === "in-progress" ? "outline" :
                                "secondary"
                              }
                              className="capitalize"
                            >
                              {appointment.status.replace('-', ' ')}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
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
