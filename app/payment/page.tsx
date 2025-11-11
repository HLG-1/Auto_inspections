"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Car, CreditCard, Loader2, AlertCircle } from "lucide-react"
import { PaymentForm } from "@/components/payments/payment-form"

interface Appointment {
  id: number
  vehicle_name: string
  inspection_type: string
  appointment_date: string
  appointment_time: string
  status: number
  notes?: string
}

export default function PaymentPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user?.id) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch(`/api/appointments/user?userId=${user.id}`)
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des rendez-vous')
        }

        const data = await response.json()
        
        // Vérifier que data est un objet avec appointments ou un tableau
        const appointmentsArray = Array.isArray(data) 
          ? data 
          : (data.appointments || [])
        
        // Filtrer les rendez-vous non payés (status 0 = pending) et non annulés (status 3)
        const unpaidAppointments = appointmentsArray.filter((apt: Appointment) => apt.status === 0 || apt.status === 1)
        setAppointments(unpaidAppointments)
      } catch (err) {
        console.error('Erreur:', err)
        setError('Impossible de charger les rendez-vous. Veuillez réessayer plus tard.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchAppointments()
  }, [user?.id])

  const getStatusLabel = (status: number) => {
    switch (status) {
      case 0:
        return "En attente"
      case 1:
        return "Confirmé"
      case 2:
        return "Terminé"
      case 3:
        return "Annulé"
      default:
        return "Inconnu"
    }
  }

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0:
        return "bg-yellow-100 text-yellow-700"
      case 1:
        return "bg-blue-100 text-blue-700"
      case 2:
        return "bg-green-100 text-green-700"
      case 3:
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getInspectionTypeLabel = (type: string) => {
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

  // Montant fixe pour l'inspection (peut être personnalisé selon le type)
  const getInspectionAmount = (type: string) => {
    switch (type) {
      case "periodic":
        return 80
      case "pre-purchase":
        return 120
      case "post-repair":
        return 60
      default:
        return 100
    }
  }

  if (selectedAppointment) {
    return (
      <DashboardLayout>
        <div className="p-8">
          <div className="mb-8">
            <Button
              variant="outline"
              onClick={() => setSelectedAppointment(null)}
              className="mb-4"
            >
              ← Retour à la liste
            </Button>
            <h1 className="text-3xl font-bold">Paiement de l'inspection</h1>
            <p className="text-muted-foreground">Rendez-vous #{selectedAppointment.id}</p>
          </div>
          <PaymentForm 
            appointmentId={selectedAppointment.id.toString()} 
            amount={getInspectionAmount(selectedAppointment.inspection_type)}
          />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Paiement</h1>
          <p className="text-muted-foreground">Sélectionnez un rendez-vous pour effectuer le paiement</p>
        </div>

        {isLoading ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Chargement des rendez-vous...</p>
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="p-12 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600">{error}</p>
            </CardContent>
          </Card>
        ) : appointments.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun rendez-vous à payer</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Vous n'avez pas de rendez-vous en attente de paiement.
              </p>
              <Button asChild>
                <a href="/appointments">Voir mes rendez-vous</a>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                        <Car className="h-6 w-6 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">Rendez-vous #{appointment.id}</h3>
                          <Badge className={getStatusColor(appointment.status)}>
                            {getStatusLabel(appointment.status)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Véhicule:</strong> {appointment.vehicle_name || 'Non spécifié'}
                        </p>
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Type:</strong> {getInspectionTypeLabel(appointment.inspection_type)}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {new Date(appointment.appointment_date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {appointment.appointment_time}
                          </div>
                        </div>
                        {appointment.notes && (
                          <p className="text-sm text-muted-foreground mt-2">
                            <strong>Notes:</strong> {appointment.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Montant</p>
                        <p className="text-2xl font-bold text-primary">
                          {getInspectionAmount(appointment.inspection_type)}€
                        </p>
                      </div>
                      <Button
                        onClick={() => setSelectedAppointment(appointment)}
                        className="w-full sm:w-auto"
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Payer maintenant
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

