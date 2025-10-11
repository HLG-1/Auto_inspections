"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, Upload } from "lucide-react"
import type { Defect } from "@/lib/types"

interface InspectionFormProps {
  inspectionId: string
}

export function InspectionForm({ inspectionId }: InspectionFormProps) {
  const [activeTab, setActiveTab] = useState("vehicle-info")
  const [defects, setDefects] = useState<Defect[]>([])
  const [overallResult, setOverallResult] = useState<"pass" | "fail" | "conditional" | "">("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  // Mock vehicle data
  const vehicleData = {
    brand: "Toyota",
    model: "Camry",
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
    }
    setDefects([...defects, newDefect])
  }

  const updateDefect = (id: string, field: keyof Defect, value: string) => {
    setDefects(defects.map((defect) => (defect.id === id ? { ...defect, [field]: value } : defect)))
  }

  const removeDefect = (id: string) => {
    setDefects(defects.filter((defect) => defect.id !== id))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    // TODO: Replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsSubmitting(false)
    router.push("/inspections")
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
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
              {inspectionCategories.map((category) => (
                <TabsTrigger key={category.id} value={category.id}>
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {inspectionCategories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="space-y-4">
                <div className="space-y-3">
                  {category.items.map((item) => (
                    <div key={item} className="flex items-center justify-between rounded-lg border p-4">
                      <span className="font-medium">{item}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="bg-green-50 text-green-700 hover:bg-green-100">
                          Pass
                        </Button>
                        <Button variant="outline" size="sm" className="bg-red-50 text-red-700 hover:bg-red-100">
                          Fail
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Defects & Issues</CardTitle>
              <CardDescription>Record any defects found during inspection</CardDescription>
            </div>
            <Button onClick={addDefect} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Defect
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {defects.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No defects recorded. Click "Add Defect" to report an issue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {defects.map((defect) => (
                <Card key={defect.id}>
                  <CardContent className="p-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select
                          value={defect.category}
                          onValueChange={(value) => updateDefect(defect.id, "category", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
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
                        <Label>Severity</Label>
                        <Select
                          value={defect.severity}
                          onValueChange={(value: "minor" | "major" | "critical") =>
                            updateDefect(defect.id, "severity", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minor">Minor</SelectItem>
                            <SelectItem value="major">Major</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Location</Label>
                        <Input
                          placeholder="e.g., Front left wheel"
                          value={defect.location}
                          onChange={(e) => updateDefect(defect.id, "location", e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Photo (Optional)</Label>
                        <div className="flex gap-2">
                          <Input type="file" accept="image/*" className="flex-1" />
                          <Button variant="outline" size="icon">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label>Description</Label>
                        <Textarea
                          placeholder="Describe the defect in detail..."
                          value={defect.description}
                          onChange={(e) => updateDefect(defect.id, "description", e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end mt-4">
                      <Button variant="destructive" size="sm" onClick={() => removeDefect(defect.id)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove
                      </Button>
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
