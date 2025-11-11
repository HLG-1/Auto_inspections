"use client"

import React, { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, Calendar, Clock, Car } from "lucide-react"

interface Appointment {
  id: number
  vehicle_id: number
  appointment_date: string
  appointment_time: string
  notes: string | null
  status: number
}

export function AppointmentsList() {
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
        setError('Erreur lors de la récupération')
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [user?.id])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Chargement...</p>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-8 flex items-center gap-4">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="text-red-700">{error}</p>
        </CardContent>
      </Card>
    )
  }

  if (appointments.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            Aucun rendez-vous
          </p>
          <p className="text-sm text-muted-foreground">
            Vous n'avez créé de rendez-vous pour le moment.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {appointments.map((apt) => (
        <Card key={apt.id} className="overflow-hidden">
          <CardContent className="p-6 flex items-start justify-between">
            <div className="flex gap-4 flex-1">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <Car className="h-6 w-6 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Véhicule ID: {apt.vehicle_id}</p>
                <div className="flex gap-6 text-sm text-muted-foreground mt-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(apt.appointment_date).toLocaleDateString('fr-FR')}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {apt.appointment_time}
                  </div>
                </div>
                {apt.notes && (
                  <p className="text-sm text-muted-foreground mt-2">{apt.notes}</p>
                )}
              </div>
            </div>
            <div className="text-right ml-4 flex-shrink-0">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                apt.status === 0 ? 'bg-yellow-100 text-yellow-800' :
                apt.status === 1 ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {apt.status === 0 ? 'pending' : apt.status === 1 ? 'confirmed' : 'cancelled'}
              </span>
              <Button variant="ghost" size="sm" className="mt-2">
                View Details
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
