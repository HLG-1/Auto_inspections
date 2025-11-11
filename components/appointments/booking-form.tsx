"use client"
import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { format } from "date-fns"
import { Upload, CalendarIcon, CheckCircle, AlertTriangle, FileText, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export function BookingForm() {
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [appointmentDate, setAppointmentDate] = useState<string>("")
  const [appointmentTime, setAppointmentTime] = useState<string>("")
  const [vehicleName, setVehicleName] = useState("")
  const [inspectionType, setInspectionType] = useState("")
  const [notes, setNotes] = useState("")
  const [carteGriseFile, setCarteGriseFile] = useState<File | null>(null)
  const [ocrData, setOcrData] = useState<any>(null)
  const [isUploadingOcr, setIsUploadingOcr] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reservedTimes, setReservedTimes] = useState<string[]>([])
  const [loadingTimes, setLoadingTimes] = useState(false)
  const [holidayInfo, setHolidayInfo] = useState<{ isHoliday: boolean; holidayName: string | null; isWeekend?: boolean } | null>(null)
  const [loadingHoliday, setLoadingHoliday] = useState(false)
  const router = useRouter()

  // Générer les heures disponibles : 9h-13h et 14h-20h
  const generateTimeSlots = () => {
    const slots: string[] = []
    // 9h à 13h
    for (let hour = 9; hour <= 13; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`)
    }
    // 14h à 20h
    for (let hour = 14; hour <= 20; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`)
    }
    return slots
  }

  // Vérifier si la date est un jour férié
  useEffect(() => {
    const checkHoliday = async () => {
      if (!appointmentDate) {
        setHolidayInfo(null)
        return
      }

      setLoadingHoliday(true)
      try {
        const response = await fetch(`/api/holidays/check?date=${appointmentDate}&country=FR`)
        const data = await response.json()

        if (response.ok) {
          setHolidayInfo({
            isHoliday: data.isHoliday || false,
            holidayName: data.holidayName || null,
            isWeekend: data.isWeekend || false,
          })
        } else {
          setHolidayInfo(null)
        }
      } catch (err) {
        console.error('Erreur lors de la vérification des jours fériés:', err)
        setHolidayInfo(null)
      } finally {
        setLoadingHoliday(false)
      }
    }

    checkHoliday()
  }, [appointmentDate])

  // Récupérer les heures réservées pour une date
  useEffect(() => {
    const fetchReservedTimes = async () => {
      if (!appointmentDate) {
        setReservedTimes([])
        setAppointmentTime("") // Réinitialiser l'heure si la date change
        return
      }

      setLoadingTimes(true)
      try {
        const response = await fetch(`/api/appointments/date?date=${appointmentDate}`)
        const data = await response.json()

        if (response.ok) {
          const reserved = data.reservedTimes || []
          setReservedTimes(reserved)
          // Si l'heure actuellement sélectionnée est maintenant réservée, la réinitialiser
          if (appointmentTime && reserved.includes(appointmentTime)) {
            setAppointmentTime("")
          }
        } else {
          console.error('Erreur lors de la récupération des heures réservées:', data.error)
          setReservedTimes([])
        }
      } catch (err) {
        console.error('Erreur lors de la récupération des heures réservées:', err)
        setReservedTimes([])
      } finally {
        setLoadingTimes(false)
      }
    }

    fetchReservedTimes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointmentDate])

  // Filtrer les heures disponibles en excluant celles déjà réservées
  const allTimeSlots = generateTimeSlots()
  const availableTimeSlots = allTimeSlots.filter(time => !reservedTimes.includes(time))

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!appointmentDate || !appointmentTime || !vehicleName || !inspectionType) {
      setError('Veuillez remplir tous les champs obligatoires')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Vérifier que la date est valide
      const dateObj = new Date(appointmentDate)
      if (isNaN(dateObj.getTime())) {
        throw new Error('Date invalide')
      }

      // Vérifier que la date est dans le futur
      const now = new Date()
      now.setHours(0, 0, 0, 0) // Réinitialiser l'heure pour la comparaison de date uniquement
      
      if (dateObj < now) {
        throw new Error('La date doit être dans le futur')
      }

      // Vérifier que l'heure est valide
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
      if (!timeRegex.test(appointmentTime)) {
        throw new Error('Format d\'heure invalide. Utilisez le format HH:MM')
      }

      // Vérifier que l'utilisateur est connecté
      if (!user?.id) {
        setError('Vous devez être connecté pour créer un rendez-vous')
        setIsLoading(false)
        return
      }

      // Préparer les données de la requête
      const requestData = {
        user_id: user.id,
        vehicle_id: 0, // Pas besoin d'ID puisque l'utilisateur entre le nom
        vehicle_name: vehicleName.trim(),
        inspection_type: inspectionType,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        notes: notes || '',
        status: 0
      }

      console.log('🚀 Envoi données:', {
        vehicle_name: vehicleName,
        inspection_type: inspectionType,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime
      })

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData),
      });

      console.log('📨 Réponse reçue - Status:', response.status)

      const contentType = response.headers.get('content-type');
      let responseData;

      if (contentType && contentType.includes('application/json')) {
        responseData = await response.json();
        console.log('✅ Données JSON parsées:', responseData)
      } else {
        const text = await response.text();
        console.error('❌ Réponse non-JSON:', text.substring(0, 200));
        throw new Error(
          `Erreur serveur (${response.status}): l'API ne retourne pas du JSON.`
        );
      }

      if (!response.ok) {
        console.error('❌ Erreur API:', {
          status: response.status,
          statusText: response.statusText,
          responseData: responseData,
        });
        
        // Extraire le message d'erreur de manière plus robuste
        let errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        if (responseData) {
          if (typeof responseData === 'string') {
            errorMessage = responseData;
          } else if (responseData.error) {
            errorMessage = responseData.error;
          } else if (responseData.message) {
            errorMessage = responseData.message;
          } else if (Object.keys(responseData).length > 0) {
            errorMessage = JSON.stringify(responseData);
          }
        }
        
        throw new Error(errorMessage);
      }

      console.log('✅ Rendez-vous créé avec succès:', responseData)
      setStep(4)
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
      console.error('❌ Erreur complète:', errorMsg);
      setError(errorMsg);
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Prendre un rendez-vous d'inspection</CardTitle>
        <CardDescription>
          {step === 1 && "Entrez le nom de votre véhicule et choisissez le type d'inspection"}
          {step === 2 && "Choisissez une date et une heure"}
          {step === 3 && "Confirmez votre rendez-vous"}
          {step === 4 && "Confirmation"}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vehicle">Nom du véhicule</Label>
              <Input
                id="vehicle"
                type="text"
                value={vehicleName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setVehicleName(e.target.value)
                }
                placeholder="Ex: Toyota Camry - ABC123"
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="carte-grise">Carte grise (optionnel)</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="carte-grise"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setCarteGriseFile(file)
                      setIsUploadingOcr(true)
                      setError(null)
                      
                      try {
                        // Upload et traitement OCR
                        const formData = new FormData()
                        formData.append('file', file)
                        formData.append('userId', user?.id?.toString() || '')

                        const response = await fetch('/api/ocr/upload', {
                          method: 'POST',
                          body: formData,
                        })

                        const data = await response.json()

                        if (response.ok) {
                          if (data.success && data.parsedData) {
                            // OCR réussi avec données extraites
                            setOcrData(data.parsedData)
                            // Remplir automatiquement le nom du véhicule si disponible
                            if (data.parsedData.vehicleName && !vehicleName) {
                              setVehicleName(data.parsedData.vehicleName)
                            }
                            // Afficher un message de succès (optionnel)
                            console.log('✅ Données OCR extraites avec succès')
                          } else if (data.success && data.warning) {
                            // Fichier uploadé mais OCR non disponible
                            console.warn('⚠️', data.warning)
                            // Ne pas afficher d'erreur, juste un avertissement
                            // L'utilisateur peut continuer sans les données OCR
                          } else if (data.error) {
                            // Erreur explicite
                            console.warn('⚠️ OCR:', data.error)
                            // Ne pas bloquer l'utilisateur, juste un avertissement
                          }
                        } else {
                          // Erreur HTTP
                          console.warn('⚠️ Erreur HTTP OCR:', data.error || 'Erreur inconnue')
                          // Ne pas bloquer, l'utilisateur peut continuer
                        }
                      } catch (err) {
                        // Erreur réseau ou autre
                        console.warn('⚠️ Erreur OCR (non bloquante):', err)
                        // Ne pas supprimer le fichier ni afficher d'erreur bloquante
                        // L'utilisateur peut continuer sans les données OCR
                      } finally {
                        setIsUploadingOcr(false)
                      }
                    }
                  }}
                  className="w-full"
                  disabled={isUploadingOcr}
                />
                {isUploadingOcr && (
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                )}
              </div>
              {carteGriseFile && !isUploadingOcr && (
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4" />
                  <span className={ocrData ? "text-green-600" : "text-muted-foreground"}>
                    {carteGriseFile.name}
                  </span>
                  {ocrData ? (
                    <span className="text-xs text-green-600">- Données extraites ✓</span>
                  ) : (
                    <span className="text-xs text-yellow-600">- Fichier uploadé (OCR non disponible)</span>
                  )}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Téléchargez votre carte grise pour extraire automatiquement les informations du véhicule
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="inspection-type">Type d'inspection</Label>
              <Select 
                value={inspectionType} 
                onValueChange={setInspectionType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un type d'inspection" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="periodic">Inspection périodique</SelectItem>
                  <SelectItem value="pre-purchase">Inspection avant achat</SelectItem>
                  <SelectItem value="post-repair">Contrôle après réparation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                onClick={() => setStep(2)} 
                disabled={!vehicleName.trim() || !inspectionType}
              >
                Continuer
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="appointmentDate">Date de l'inspection</Label>
              <Input
                id="appointmentDate"
                type="date"
                value={appointmentDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                  setAppointmentDate(e.target.value)
                }
                min={new Date().toISOString().split('T')[0]}
                className="w-full"
              />
              {/* Avertissement pour les jours fériés et weekends */}
              {appointmentDate && holidayInfo && (
                <div className={cn(
                  "flex items-start gap-2 p-3 rounded-lg text-sm",
                  holidayInfo.isHoliday || holidayInfo.isWeekend
                    ? "bg-yellow-50 border border-yellow-200 text-yellow-800"
                    : "bg-green-50 border border-green-200 text-green-800"
                )}>
                  <AlertTriangle className={cn(
                    "h-4 w-4 mt-0.5 flex-shrink-0",
                    holidayInfo.isHoliday || holidayInfo.isWeekend ? "text-yellow-600" : "text-green-600"
                  )} />
                  <div>
                    {holidayInfo.isHoliday && (
                      <p className="font-medium">
                        ⚠️ Jour férié : {holidayInfo.holidayName}
                      </p>
                    )}
                    {holidayInfo.isWeekend && !holidayInfo.isHoliday && (
                      <p className="font-medium">
                        ⚠️ Weekend - Le centre peut être fermé
                      </p>
                    )}
                    {!holidayInfo.isHoliday && !holidayInfo.isWeekend && (
                      <p className="font-medium">
                        ✓ Date disponible (jour ouvrable)
                      </p>
                    )}
                    {(holidayInfo.isHoliday || holidayInfo.isWeekend) && (
                      <p className="text-xs mt-1">
                        Veuillez contacter le centre pour confirmer la disponibilité.
                      </p>
                    )}
                  </div>
                </div>
              )}
              {loadingHoliday && (
                <div className="text-sm text-muted-foreground">
                  Vérification des jours fériés...
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="appointmentTime">Heure de l'inspection</Label>
              {loadingTimes ? (
                <div className="text-sm text-muted-foreground">Chargement des heures disponibles...</div>
              ) : availableTimeSlots.length === 0 ? (
                <div className="text-sm text-red-600">
                  Aucune heure disponible pour cette date. Veuillez choisir une autre date.
                </div>
              ) : (
                <Select 
                  value={appointmentTime} 
                  onValueChange={setAppointmentTime}
                  disabled={loadingTimes}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une heure" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTimeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes supplémentaires (optionnel)</Label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Informations supplémentaires à communiquer..."
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setStep(1)}
                className="flex-1"
              >
                Retour
              </Button>
              <Button 
                onClick={() => setStep(3)}
                disabled={!appointmentDate || !appointmentTime || availableTimeSlots.length === 0 || loadingTimes}
                className="flex-1"
              >
                Continuer
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-medium">Récapitulatif du rendez-vous</h3>
              <div className="text-sm space-y-1">
                <p>
                  <span className="text-muted-foreground">Nom du véhicule:</span>{' '}
                  {vehicleName}
                </p>
                <p>
                  <span className="text-muted-foreground">Type d'inspection:</span>{' '}
                  {inspectionType === 'periodic' && 'Inspection périodique'}
                  {inspectionType === 'pre-purchase' && 'Inspection avant achat'}
                  {inspectionType === 'post-repair' && 'Contrôle après réparation'}
                </p>
                <p>
                  <span className="text-muted-foreground">Date:</span>{' '}
                  {appointmentDate && new Date(appointmentDate).toLocaleDateString('fr-FR')}
                </p>
                <p>
                  <span className="text-muted-foreground">Heure:</span>{' '}
                  {appointmentTime}
                </p>
                {notes && (
                  <p>
                    <span className="text-muted-foreground">Notes:</span> {notes}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setStep(2)}
                className="flex-1"
              >
                Modifier
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? 'Envoi en cours...' : 'Confirmer le rendez-vous'}
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h3 className="text-lg font-medium">Rendez-vous confirmé !</h3>
            <p className="text-sm text-muted-foreground">
              Votre demande de rendez-vous a été enregistrée avec succès.
              Nous vous contacterons bientôt pour confirmer la date et l'heure.
            </p>
            <div className="pt-4 flex gap-2 justify-center">
              <Button 
                variant="outline"
                onClick={() => {
                  router.push('/appointments')
                }}
              >
                Voir mes rendez-vous
              </Button>
              <Button onClick={() => {
                setStep(1)
                setAppointmentDate('')
                setAppointmentTime('')
                setVehicleName('')
                setInspectionType('')
                setNotes('')
                setError(null)
              }}>
                Prendre un nouveau rendez-vous
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default BookingForm
