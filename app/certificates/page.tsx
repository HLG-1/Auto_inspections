"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Eye, CheckCircle, AlertTriangle, Clock, Loader2 } from "lucide-react"

interface CertificateStats {
  total: number
  valid: number
  expired: number
  pending: number
}

interface Certificate {
  id: string
  certificateNumber: string
  vehicle: string
  issueDate: string
  expiryDate: string
  result: string
  status: string
  clientName?: string
  clientEmail?: string | null
}

export default function CertificatesPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<CertificateStats | null>(null)
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) {
        setIsLoading(false)
        return
      }

      try {
        // Récupérer les certificats selon le rôle
        // Si technicien/inspector : certificats qu'il a créés pour les clients
        // Si client : ses propres certificats
        const isTechnician = user.role === 'technician' || user.role === 'inspector'
        const url = isTechnician
          ? `/api/certificates?inspectorId=${user.id}`
          : `/api/certificates?userId=${user.id}`
        
        console.log('🔍 [CERTIFICATES] Rôle:', user.role, 'isTechnician:', isTechnician, 'URL:', url)
        
        const certsRes = await fetch(url)

        if (!certsRes.ok) {
          const errorData = await certsRes.json().catch(() => ({}))
          console.error('❌ [CERTIFICATES] Erreur API:', errorData)
          throw new Error(errorData.error || 'Erreur lors du chargement des certificats')
        }

        const certsData = await certsRes.json()
        console.log('✅ [CERTIFICATES] Données reçues:', certsData.length, 'certificats')

        // Calculer les statistiques
        const now = new Date()
        const total = certsData.length
        const valid = certsData.filter((c: Certificate) => {
          const expiryDate = new Date(c.expiryDate)
          return expiryDate >= now && c.status === 'valid'
        }).length
        const expired = certsData.filter((c: Certificate) => {
          const expiryDate = new Date(c.expiryDate)
          return expiryDate < now || c.status === 'expired'
        }).length
        const pending = 0 // Pas de statut pending pour les certificats

        setStats({ total, valid, expired, pending })
        setCertificates(certsData)
      } catch (err) {
        console.error('Erreur:', err)
        setError('Impossible de charger les données. Veuillez réessayer plus tard.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [user?.id])

  const getResultColor = (result: string) => {
    switch (result) {
      case "pass":
        return "bg-green-100 text-green-700"
      case "conditional":
        return "bg-yellow-100 text-yellow-700"
      case "fail":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total des Certificats"
            value={stats?.total ?? 0}
            icon={FileText}
          />
          <StatCard
            title="Certificats Valides"
            value={stats?.valid ?? 0}
            icon={CheckCircle}
          />
          <StatCard
            title="Expirés"
            value={stats?.expired ?? 0}
            icon={AlertTriangle}
          />
          <StatCard
            title="En attente"
            value={stats?.pending ?? 0}
            icon={Clock}
          />
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {(user?.role === 'technician' || user?.role === 'inspector') ? 'Certificats Créés' : 'Mes Certificats'}
          </h2>
        </div>

        {certificates.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun certificat</h3>
              <p className="text-sm text-muted-foreground">
                {(user?.role === 'technician' || user?.role === 'inspector')
                  ? "Vous n'avez pas encore créé de certificat. Les certificats apparaîtront ici après avoir complété des inspections."
                  : "Vous n'avez pas encore de certificat d'inspection. Les certificats apparaîtront ici après qu'un technicien ait complété une inspection."}
              </p>
            </CardContent>
          </Card>
        ) : (

        <div className="grid gap-4">
          {certificates.map((certificate) => (
            <Card key={certificate.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{certificate.certificateNumber}</h3>
                      <p className="text-sm text-muted-foreground">{certificate.vehicle}</p>
                      {(user?.role === 'technician' || user?.role === 'inspector') && certificate.clientName && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Client: {certificate.clientName}
                          {certificate.clientEmail && ` (${certificate.clientEmail})`}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                        <span>Émis le: {new Date(certificate.issueDate).toLocaleDateString('fr-FR')}</span>
                        <span>Expire le: {new Date(certificate.expiryDate).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="certificate-actions flex items-center gap-3 flex-shrink-0">
                    <Badge className={getResultColor(certificate.result)}>
                      {certificate.result === 'pass' ? 'Réussi' : certificate.result === 'fail' ? 'Échoué' : 'Conditionnel'}
                    </Badge>
                    <Badge variant={certificate.status === "expired" ? "destructive" : "default"}>
                      {certificate.status === 'expired' ? 'Expiré' : 'Valide'}
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 px-2"
                      onClick={async () => {
                        try {
                          const response = await fetch(`/api/certificates/${certificate.id}/pdf`)
                          if (response.ok) {
                            const blob = await response.blob()
                            const url = window.URL.createObjectURL(blob)
                            const a = document.createElement('a')
                            a.href = url
                            a.download = `certificate-${certificate.certificateNumber}.html`
                            document.body.appendChild(a)
                            a.click()
                            window.URL.revokeObjectURL(url)
                            document.body.removeChild(a)
                          } else {
                            alert('Erreur lors du téléchargement du certificat')
                          }
                        } catch (error) {
                          console.error('Erreur:', error)
                          alert('Erreur lors du téléchargement du certificat')
                        }
                      }}
                      title="Télécharger le certificat PDF"
                    >
                      <Download className="h-3.5 w-3.5" />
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

function StatCard({ title, value, icon: Icon }: { title: string; value: number; icon: any }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  )
}