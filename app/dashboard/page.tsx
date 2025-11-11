"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, FileText, Clock, CheckCircle, Users, TrendingUp } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"

interface Appointment {
  id: number
  vehicle_name: string | null
  appointment_date: string
  appointment_time: string
  status: number
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    totalVehicles: 0,
    activeCertificates: 0,
    pendingInspections: 0,
    nextAppointmentDate: null as string | null,
  })
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([])
  const [loadingStats, setLoadingStats] = useState(true)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [isLoading, user, router])

  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.id) {
        setLoadingStats(false)
        return
      }

      try {
        // Récupérer les rendez-vous de l'utilisateur
        const appointmentsRes = await fetch(`/api/appointments/user?userId=${user.id}`)
        const appointmentsData = await appointmentsRes.json()
        const appointments: Appointment[] = appointmentsData.appointments || []

        // Calculer les statistiques
        const now = new Date()
        now.setHours(0, 0, 0, 0)

        // Rendez-vous à venir (date >= aujourd'hui et status != cancelled)
        const upcoming = appointments.filter(apt => {
          const aptDate = new Date(apt.appointment_date)
          aptDate.setHours(0, 0, 0, 0)
          return aptDate >= now && apt.status !== -1
        })

        // Rendez-vous en attente (status = 0)
        const pending = appointments.filter(apt => apt.status === 0)

        // Prochain rendez-vous
        const nextAppointment = upcoming
          .sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime())[0]

        // Récupérer les véhicules (essayer l'API externe ou utiliser les véhicules des rendez-vous)
        let vehiclesCount = 0
        try {
          const base = process.env.NEXT_PUBLIC_VEHICLE_API_URL || process.env.NEXT_PUBLIC_API_URL
          const token = localStorage.getItem("token")
          if (base) {
            const vehiclesRes = await fetch(`${base}/vehicles?user_id=${user.id}`, {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            if (vehiclesRes.ok) {
              const vehicles = await vehiclesRes.json()
              vehiclesCount = vehicles.length
            }
          }
        } catch (e) {
          // Si l'API externe n'est pas disponible, compter les véhicules uniques des rendez-vous
          const uniqueVehicles = new Set(appointments.map(apt => apt.vehicle_name).filter(Boolean))
          vehiclesCount = uniqueVehicles.size
        }

        // Pour les certificats, on va utiliser 0 pour l'instant (à implémenter si nécessaire)
        const certificatesCount = 0

        setStats({
          upcomingAppointments: upcoming.length,
          totalVehicles: vehiclesCount,
          activeCertificates: certificatesCount,
          pendingInspections: pending.length,
          nextAppointmentDate: nextAppointment ? nextAppointment.appointment_date : null,
        })

        // Récents rendez-vous (les 3 prochains)
        setRecentAppointments(
          upcoming
            .sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime())
            .slice(0, 3)
            .map(apt => ({
              id: apt.id.toString(),
              vehicle: apt.vehicle_name || 'Véhicule inconnu',
              date: format(new Date(apt.appointment_date), 'dd MMM yyyy'),
              time: apt.appointment_time,
              status: apt.status === 1 ? 'confirmed' : 'pending',
            }))
        )
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error)
      } finally {
        setLoadingStats(false)
      }
    }

    if (user?.id) {
      fetchStats()
    }
  }, [user?.id])

  // Technician dashboard stats
  const [technicianStats, setTechnicianStats] = useState({
    todayInspections: 0,
    completedToday: 0,
    pendingInspections: 0,
    avgRating: 0,
  })
  const [monthStats, setMonthStats] = useState({
    totalInspections: 0,
    averageTime: 0,
  })
  const [loadingTechnicianStats, setLoadingTechnicianStats] = useState(true)

  // Récupérer les statistiques du technicien
  useEffect(() => {
    const fetchTechnicianStats = async () => {
      if (!user?.id || (user?.role !== "technician" && user?.role !== "inspector")) {
        setLoadingTechnicianStats(false)
        return
      }

      try {
        // Récupérer les rendez-vous d'aujourd'hui
        const todayRes = await fetch('/api/appointments/today')
        const todayData = await todayRes.json()
        const todayAppointments: Appointment[] = todayData.appointments || []

        // Calculer les statistiques d'aujourd'hui
        const completed = todayAppointments.filter(apt => apt.status === 2).length
        const pending = todayAppointments.filter(apt => apt.status === 0 || apt.status === 1).length

        // Récupérer les rendez-vous du mois en cours
        const now = new Date()
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

        const monthRes = await fetch(`/api/appointments`)
        const monthData = await monthRes.json()
        const allAppointments: Appointment[] = Array.isArray(monthData) ? monthData : []

        // Filtrer les rendez-vous du mois en cours
        const monthAppointments = allAppointments.filter(apt => {
          const aptDate = new Date(apt.appointment_date)
          return aptDate >= firstDayOfMonth && aptDate <= lastDayOfMonth && apt.status !== -1
        })

        setTechnicianStats({
          todayInspections: todayAppointments.length,
          completedToday: completed,
          pendingInspections: pending,
          avgRating: 0, // Pas de système de rating pour l'instant
        })

        setMonthStats({
          totalInspections: monthAppointments.length,
          averageTime: 0, // Pas de données de temps pour l'instant
        })
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques technicien:', error)
      } finally {
        setLoadingTechnicianStats(false)
      }
    }

    if (user?.role === "technician" || user?.role === "inspector") {
      fetchTechnicianStats()
    }
  }, [user?.id, user?.role])

  // Admin dashboard stats
  const adminStats = {
    totalInspections: 245,
    activeUsers: 156,
    todayRevenue: 2400,
    pendingAppointments: 12,
  }


  // Render different dashboards based on role
  if (user?.role === "admin") {
    return (
      <DashboardLayout>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">System overview and management</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Inspections</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{adminStats.totalInspections}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{adminStats.activeUsers}</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${adminStats.todayRevenue}</div>
                <p className="text-xs text-muted-foreground">From {adminStats.pendingAppointments} appointments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pending Appointments</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{adminStats.pendingAppointments}</div>
                <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common administrative tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <a href="/users">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                  </a>
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <a href="/appointments">
                    <Calendar className="mr-2 h-4 w-4" />
                    View All Appointments
                  </a>
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <a href="/reports">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    View Reports
                  </a>
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <a href="/settings">
                    <Clock className="mr-2 h-4 w-4" />
                    System Settings
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Current system health and performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">System Status</span>
                  <span className="text-sm font-medium text-green-600">Operational</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Database</span>
                  <span className="text-sm font-medium text-green-600">Connected</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Payment Gateway</span>
                  <span className="text-sm font-medium text-green-600">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Email Service</span>
                  <span className="text-sm font-medium text-green-600">Active</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (user?.role === "technician" || user?.role === "inspector") {
    return (
      <DashboardLayout>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Welcome back, {user?.username}!</h1>
            <p className="text-muted-foreground">Your inspection schedule for today</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Today's Inspections</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingTechnicianStats ? '...' : technicianStats.todayInspections}
                </div>
                <p className="text-xs text-muted-foreground">Scheduled for today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingTechnicianStats ? '...' : technicianStats.completedToday}
                </div>
                <p className="text-xs text-muted-foreground">Finished today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingTechnicianStats ? '...' : technicianStats.pendingInspections}
                </div>
                <p className="text-xs text-muted-foreground">Remaining today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Your Rating</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingTechnicianStats ? '...' : technicianStats.avgRating > 0 ? technicianStats.avgRating.toFixed(1) : 'N/A'}
                </div>
                <p className="text-xs text-muted-foreground">Average rating</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and shortcuts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <a href="/inspections">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    View Today's Inspections
                  </a>
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <a href="/schedule">
                    <Calendar className="mr-2 h-4 w-4" />
                    View Schedule
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance This Month</CardTitle>
                <CardDescription>Your inspection statistics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Inspections</span>
                  <span className="text-sm font-medium">
                    {loadingTechnicianStats ? '...' : monthStats.totalInspections}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Average Time</span>
                  <span className="text-sm font-medium">
                    {loadingTechnicianStats ? '...' : monthStats.averageTime > 0 ? `${monthStats.averageTime} min` : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Customer Rating</span>
                  <span className="text-sm font-medium">
                    {loadingTechnicianStats ? '...' : technicianStats.avgRating > 0 ? `${technicianStats.avgRating.toFixed(1)}/5.0` : 'N/A'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  // Default client dashboard
  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {user?.username}!</h1>
          <p className="text-muted-foreground">Here's an overview of your inspection activities</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loadingStats ? '...' : stats.upcomingAppointments}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.nextAppointmentDate
                  ? `Next: ${format(new Date(stats.nextAppointmentDate), 'MMM d, yyyy')}`
                  : 'No upcoming appointments'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Certificates</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loadingStats ? '...' : stats.activeCertificates}
              </div>
              <p className="text-xs text-muted-foreground">Valid certificates</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Inspections</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loadingStats ? '...' : stats.pendingInspections}
              </div>
              <p className="text-xs text-muted-foreground">Awaiting inspection</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Appointments</CardTitle>
              <CardDescription>Your upcoming vehicle inspections</CardDescription>
            </CardHeader>
            <CardContent>
              {recentAppointments.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center gap-3 p-6 border rounded-lg">
                  <p className="text-sm text-muted-foreground">No appointments yet.</p>
                  <Button asChild>
                    <a href="/appointments/new">Book New Appointment</a>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentAppointments.map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center gap-4">
                        <div
                          className={`rounded-full p-2 ${
                            appointment.status === "confirmed"
                              ? "bg-green-100 text-green-600"
                              : "bg-yellow-100 text-yellow-600"
                          }`}
                        >
                          {appointment.status === "confirmed" ? (
                            <CheckCircle className="h-5 w-5" />
                          ) : (
                            <Clock className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{appointment.vehicle}</p>
                          <p className="text-sm text-muted-foreground">
                            {appointment.date} at {appointment.time}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${
                          appointment.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                <a href="/appointments/new">
                  <Calendar className="mr-2 h-4 w-4" />
                  Book New Appointment
                </a>
              </Button>
              <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                <a href="/certificates">
                  <FileText className="mr-2 h-4 w-4" />
                  View Certificates
                </a>
              </Button>
              <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                <a href="/chat">
                  <Clock className="mr-2 h-4 w-4" />
                  Contact Support
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
