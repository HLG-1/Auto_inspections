"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, Upload, CheckCircle, XCircle } from "lucide-react"
import type { Defect } from "@/lib/types"

interface InspectionFormProps {
  inspectionId: string
}

interface AppointmentData {
  id: number
  user_id: number
  vehicle_name: string | null
  inspection_type: string | null
  appointment_date: string
  appointment_time: string
}

export function InspectionForm({ inspectionId }: InspectionFormProps) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("vehicle-info")
  const [defects, setDefects] = useState<Defect[]>([])
  const [overallResult, setOverallResult] = useState<"pass" | "fail" | "conditional" | "">("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [itemStatuses, setItemStatuses] = useState<Record<string, "pass" | "fail" | null>>({})
  const [appointmentData, setAppointmentData] = useState<AppointmentData | null>(null)
  const [loadingAppointment, setLoadingAppointment] = useState(true)
  const router = useRouter()

  // Récupérer les données du rendez-vous
  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const response = await fetch(`/api/appointments/${inspectionId}`)
        if (response.ok) {
          const data = await response.json()
          setAppointmentData(data)
        }
      } catch (error) {
        console.error('Erreur lors de la récupération du rendez-vous:', error)
      } finally {
        setLoadingAppointment(false)
      }
    }

    if (inspectionId) {
      fetchAppointment()
    }
  }, [inspectionId])

  // Mock vehicle data (sera remplacé par les vraies données)
  const vehicleData = {
    brand: appointmentData?.vehicle_name?.split(' ')[0] || "Toyota",
    model: appointmentData?.vehicle_name?.split(' ').slice(1).join(' ') || "Camry",
    year: 2020,
    registration: "ABC123",
    vin: "1HGBH41JXMN109186",
    color: "Silver",
    mileage: "45,000 km",
  }

  const inspectionCategories = [
    { id: "brakes", name: "Brakes", items: ["Brake Pads", "Brake Discs", "Brake Fluid", "Parking Brake"] },
    { id: "lights", name: "Lights & Signals", items: ["Headlights", "Tail Lights", "Turn Signals", "Brake Lights"] },
    { id: "tires", name: "Tires & Wheels", items: ["Tire Tread", "Tire Pressure", "Wheel Alignment", "Spare Tire"] },
    { id: "engine", name: "Engine & Fluids", items: ["Engine Oil", "Coolant", "Battery", "Air Filter"] },
    { id: "body", name: "Body & Structure", items: ["Frame", "Doors", "Windows", "Mirrors"] },
    { id: "safety", name: "Safety Equipment", items: ["Seat Belts", "Airbags", "Horn", "Wipers"] },
  ]

  const addDefect = () => {
    const newDefect: Defect = {
      id: Date.now().toString(),
      category: "",
      severity: "minor",
      description: "",
      location: "",
      imageUrl: undefined,
    }
    setDefects([...defects, newDefect])
  }

  const updateDefect = (id: string, field: keyof Defect, value: string | undefined) => {
    setDefects(defects.map((defect) => (defect.id === id ? { ...defect, [field]: value } : defect)))
  }

  const removeDefect = (id: string) => {
    setDefects(defects.filter((defect) => defect.id !== id))
  }

  const handleItemStatus = (itemKey: string, status: "pass" | "fail") => {
    setItemStatuses((prev) => ({
      ...prev,
      [itemKey]: prev[itemKey] === status ? null : status,
    }))
  }

  const handleSubmit = async () => {
    if (!overallResult || !appointmentData) {
      return
    }

    setIsSubmitting(true)

    try {
      // Vérifier que tous les items ont un statut
      const allItemsHaveStatus = inspectionCategories.every(category =>
        category.items.every(item => {
          const itemKey = `${category.id}-${item}`
          return itemStatuses[itemKey] !== null && itemStatuses[itemKey] !== undefined
        })
      )

      if (!allItemsHaveStatus) {
        alert('Veuillez remplir tous les items d\'inspection (Pass ou Fail)')
        setIsSubmitting(false)
        return
      }

      // Préparer les données de l'inspection
      // Ne pas faire JSON.stringify ici, l'API le fera si nécessaire
      const inspectionData = {
        appointment_id: appointmentData.id,
        user_id: appointmentData.user_id,
        vehicle_name: appointmentData.vehicle_name,
        inspection_data: vehicleData, // Envoyer l'objet directement
        item_statuses: itemStatuses, // Envoyer l'objet directement
        defects: defects, // Envoyer le tableau directement
        overall_result: overallResult,
        notes: notes,
        inspector_id: user?.id || null,
      }

      // Sauvegarder l'inspection
      const inspectionResponse = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inspectionData),
      })

      const inspectionResult = await inspectionResponse.json()

      if (!inspectionResponse.ok) {
        throw new Error(inspectionResult.error || 'Erreur lors de la sauvegarde de l\'inspection')
      }

      // Générer le certificat
      const certificateResponse = await fetch('/api/certificates/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inspection_id: inspectionResult.inspection_id,
          user_id: appointmentData.user_id,
          appointment_id: appointmentData.id,
          vehicle_name: appointmentData.vehicle_name,
          overall_result: overallResult,
          inspection_data: {
            vehicleData,
            itemStatuses,
            defects,
            notes,
          },
        }),
      })

      const certificateResult = await certificateResponse.json()

      if (!certificateResponse.ok) {
        throw new Error(certificateResult.error || 'Erreur lors de la génération du certificat')
      }

      console.log('✅ Inspection et certificat créés avec succès')

      // Ouvrir le certificat dans un nouvel onglet pour téléchargement/impression PDF
      try {
        const pdfUrl = `/api/certificates/${certificateResult.certificate.id}/pdf`
        const newWindow = window.open(pdfUrl, '_blank')
        
        if (newWindow) {
          // Afficher un message de succès
          alert('✅ Inspection complétée avec succès ! Le certificat s\'ouvre dans un nouvel onglet. Utilisez Ctrl+P (ou Cmd+P sur Mac) pour l\'enregistrer en PDF.')
        } else {
          // Si la popup est bloquée, télécharger directement
          const pdfResponse = await fetch(pdfUrl)
          if (pdfResponse.ok) {
            const blob = await pdfResponse.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `certificate-${certificateResult.certificate.certificate_number}.html`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
            alert('✅ Inspection complétée avec succès ! Le certificat a été téléchargé.')
          }
        }
      } catch (pdfError) {
        console.error('Erreur lors du téléchargement du PDF:', pdfError)
        alert('✅ Inspection complétée avec succès ! Vous pouvez télécharger le certificat depuis la page Certificats.')
      }

      router.push("/inspections")
    } catch (error) {
      console.error('Erreur lors de la soumission:', error)
      alert(error instanceof Error ? error.message : 'Erreur lors de la soumission')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loadingAppointment) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Chargement des données du rendez-vous...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!appointmentData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-red-600">Rendez-vous non trouvé</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Information</CardTitle>
          <CardDescription>Review vehicle details before inspection</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label className="text-muted-foreground">Brand & Model</Label>
              <p className="font-medium">
                {vehicleData.brand} {vehicleData.model}
              </p>
            </div>
            <div>
              <Label className="text-muted-foreground">Year</Label>
              <p className="font-medium">{vehicleData.year}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Registration</Label>
              <p className="font-medium">{vehicleData.registration}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">VIN</Label>
              <p className="font-medium">{vehicleData.vin}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Color</Label>
              <p className="font-medium">{vehicleData.color}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Mileage</Label>
              <p className="font-medium">{vehicleData.mileage}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Inspection Checklist</CardTitle>
          <CardDescription>Complete all inspection categories</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="brakes" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 h-auto gap-1">
              {inspectionCategories.map((category) => (
                <TabsTrigger key={category.id} value={category.id} className="whitespace-normal text-xs md:text-sm py-2">
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {inspectionCategories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="space-y-3">
                {category.items.map((item) => {
                  const itemKey = `${category.id}-${item}`
                  const status = itemStatuses[itemKey]
                  const bgColor = status === "pass" 
                    ? "bg-green-50 border-green-200" 
                    : status === "fail" 
                    ? "bg-red-50 border-red-200" 
                    : "bg-background border-border"
                  
                  return (
                    <div key={item} className={`flex items-center justify-between border rounded-lg p-4 transition-colors ${bgColor}`}>
                      <span className="font-medium">{item}</span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleItemStatus(itemKey, "pass")}
                          className={`p-2 rounded-md transition-colors ${
                            status === "pass" 
                              ? "bg-green-200 hover:bg-green-300" 
                              : "hover:bg-green-100"
                          }`}
                          title="Pass"
                        >
                          <CheckCircle className={`h-5 w-5 ${
                            status === "pass" ? "text-green-700" : "text-green-600"
                          }`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleItemStatus(itemKey, "fail")}
                          className={`p-2 rounded-md transition-colors ${
                            status === "fail" 
                              ? "bg-red-200 hover:bg-red-300" 
                              : "hover:bg-red-100"
                          }`}
                          title="Fail"
                        >
                          <XCircle className={`h-5 w-5 ${
                            status === "fail" ? "text-red-700" : "text-red-600"
                          }`} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="space-y-2">
            <CardTitle>Defects & Issues</CardTitle>
            <CardDescription>Record any defects found during inspection</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-end">
            <Button 
              onClick={addDefect} 
              className="flex items-center gap-2"
              variant="default"
            >
              <Plus className="h-4 w-4" />
              Ajouter un défaut
            </Button>
          </div>
          
          {defects.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <p className="text-sm">Aucun défaut enregistré. Cliquez sur "Ajouter un défaut" pour signaler un problème.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {defects.map((defect, index) => (
                <Card key={defect.id} className="border-l-4 border-l-primary">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-lg">Défaut #{index + 1}</h4>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        onClick={() => removeDefect(defect.id)}
                        className="flex-shrink-0 h-8 px-2"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Catégorie *</Label>
                        <Select
                          value={defect.category}
                          onValueChange={(value) => updateDefect(defect.id, "category", value)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sélectionner une catégorie" />
                          </SelectTrigger>
                          <SelectContent>
                            {inspectionCategories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.name}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Sévérité *</Label>
                        <Select
                          value={defect.severity}
                          onValueChange={(value: "minor" | "major" | "critical") =>
                            updateDefect(defect.id, "severity", value)
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sélectionner la sévérité" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minor">Mineur</SelectItem>
                            <SelectItem value="major">Majeur</SelectItem>
                            <SelectItem value="critical">Critique</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-sm font-medium">Localisation *</Label>
                        <Input
                          placeholder="Ex: Roue avant gauche, Pare-chocs arrière..."
                          value={defect.location}
                          onChange={(e) => updateDefect(defect.id, "location", e.target.value)}
                          className="w-full"
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-sm font-medium">Description *</Label>
                        <Textarea
                          placeholder="Décrivez le défaut en détail..."
                          value={defect.description}
                          onChange={(e) => updateDefect(defect.id, "description", e.target.value)}
                          rows={4}
                          className="w-full resize-none"
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-sm font-medium">Photo (Optionnel)</Label>
                        <div className="flex gap-2">
                          <Input 
                            type="file" 
                            accept="image/*" 
                            className="flex-1 cursor-pointer" 
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                // Pour l'instant, on stocke juste le nom du fichier
                                // Dans une vraie application, vous devriez uploader le fichier et obtenir une URL
                                const imageUrl = URL.createObjectURL(file)
                                updateDefect(defect.id, "imageUrl", imageUrl)
                                console.log('Image sélectionnée:', file.name)
                              }
                            }}
                          />
                          <Button variant="outline" size="icon" type="button" className="flex-shrink-0">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                        {defect.imageUrl && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Image sélectionnée: {defect.imageUrl.substring(0, 50)}...
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Inspection Summary</CardTitle>
          <CardDescription>Final assessment and notes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Overall Result</Label>
            <Select
              value={overallResult}
              onValueChange={(value: "pass" | "fail" | "conditional") => setOverallResult(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select overall result" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pass">Pass</SelectItem>
                <SelectItem value="conditional">Conditional Pass</SelectItem>
                <SelectItem value="fail">Fail</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Additional Notes</Label>
            <Textarea
              placeholder="Any additional observations or recommendations..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>

          <div className="flex gap-4">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={() => router.push("/inspections")}>
              Save as Draft
            </Button>
            <Button className="flex-1" onClick={handleSubmit} disabled={!overallResult || isSubmitting}>
              {isSubmitting ? "Submitting..." : "Complete Inspection"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}