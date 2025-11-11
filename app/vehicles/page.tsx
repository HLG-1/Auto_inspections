"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Car, Plus, Calendar } from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"

interface Vehicle {
  id: number
  user_id: number
  plate_number: string
  make: string
  model: string
  year: number
  is_owner?: boolean
}

export default function VehiclesPage() {
  const { user } = useAuth()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>("")
  const [appointmentId, setAppointmentId] = useState<string | null>(null)

  // Fonction pour charger les véhicules
  const loadVehicles = async (userId: number) => {
    const base = process.env.NEXT_PUBLIC_VEHICLE_API_URL || process.env.NEXT_PUBLIC_API_URL
    const token = localStorage.getItem("token")
    
    try {
      // Charger les véhicules de l'utilisateur
      const [userVehiclesRes, appointmentVehiclesRes] = await Promise.all([
        fetch(`${base}/vehicles?user_id=${userId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }),
        // Charger les véhicules liés aux rendez-vous de l'utilisateur
        fetch(`${base}/appointments/vehicles?user_id=${userId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
      ]);

      if (!userVehiclesRes.ok || !appointmentVehiclesRes.ok) {
        throw new Error("Failed to load vehicles");
      }

      const [userVehicles, appointmentVehicles] = await Promise.all([
        userVehiclesRes.json(),
        appointmentVehiclesRes.json()
      ]);

      // Marquer les véhicules possédés par l'utilisateur
      const ownedVehicles = userVehicles.map((v: Vehicle) => ({ ...v, is_owner: true }));
      
      // Fusionner les listes et supprimer les doublons
      const allVehicles = [
        ...ownedVehicles,
        ...appointmentVehicles.filter((av: Vehicle) => 
          !ownedVehicles.some((uv: Vehicle) => uv.id === av.id)
        )
      ];
      
      setVehicles(allVehicles);
      setFilteredVehicles(allVehicles);
      return allVehicles;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load vehicles");
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Charger les véhicules au chargement du composant
  useEffect(() => {
    if (!user) return;
    
    const loadData = async () => {
      setLoading(true);
      await loadVehicles(user.id);
      setLoading(false);
    };
    
    loadData();
  }, [user]);
  
  // Filtrer les véhicules en fonction de l'ID du rendez-vous
  useEffect(() => {
    if (!appointmentId) {
      setFilteredVehicles(vehicles);
    } else {
      // Ici, vous devriez appeler votre API pour obtenir les véhicules liés au rendez-vous
      // Pour l'instant, on utilise un filtre factice
      const fetchAppointmentVehicles = async () => {
        try {
          const base = process.env.NEXT_PUBLIC_VEHICLE_API_URL || process.env.NEXT_PUBLIC_API_URL;
          const token = localStorage.getItem("token");
          const res = await fetch(`${base}/appointments/${appointmentId}/vehicles`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          
          if (res.ok) {
            const data = await res.json();
            setFilteredVehicles(data);
          }
        } catch (e) {
          console.error("Failed to load appointment vehicles:", e);
          setFilteredVehicles(vehicles);
        }
      };
      
      fetchAppointmentVehicles();
    }
  }, [appointmentId, vehicles]);

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              {appointmentId ? 'Appointment Vehicles' : 'My Vehicles'}
            </h1>
            <p className="text-muted-foreground">
              {appointmentId 
                ? 'Vehicles associated with this appointment' 
                : 'Manage your registered vehicles'}
            </p>
          </div>
          {!appointmentId && user?.role === 'admin' && (
            <Button asChild>
              <a href="/vehicles/new">
                <Plus className="mr-2 h-4 w-4" />
                Add Vehicle
              </a>
            </Button>
          )}
        </div>

        {loading ? (
          <div className="text-sm text-muted-foreground">Loading vehicles...</div>
        ) : error ? (
          <div className="text-sm text-red-600">{error}</div>
        ) : filteredVehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center gap-3 p-6 border rounded-lg">
            <p className="text-sm text-muted-foreground">
              {appointmentId 
                ? 'No vehicles found for this appointment.' 
                : 'No vehicles found.'}
            </p>
            {!appointmentId && user?.role === 'admin' && (
              <Button asChild>
                <a href="/vehicles/new">Add Vehicle</a>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredVehicles.map((vehicle) => (
              <Card key={vehicle.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Car className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={vehicle.is_owner ? 'default' : 'outline'}>
                        {vehicle.is_owner ? 'Owner' : 'Linked'}
                      </Badge>
                      <Badge>Active</Badge>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold mb-1">
                    {vehicle.make} {vehicle.model}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {vehicle.year} • {vehicle.plate_number}
                  </p>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                      View Details
                    </Button>
                    <Button size="sm" className="flex-1" asChild>
                      <a href="/appointments/new">
                        <Calendar className="mr-1 h-3 w-3" />
                        Book
                      </a>
                    </Button>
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
