"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Upload, CalendarIcon, CheckCircle } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

export function BookingForm() {
  const [step, setStep] = useState(1)
  const [date, setDate] = useState<Date>()
  const [vehicleId, setVehicleId] = useState("")
  const [timeSlot, setTimeSlot] = useState("")
  const [inspectionType, setInspectionType] = useState("")
  const [notes, setNotes] = useState("")
  const [ocrFile, setOcrFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // Mock vehicles - will be replaced with API call
  const vehicles = [
    { id: "1", label: "Toyota Camry - ABC123" },
    { id: "2", label: "Honda Civic - XYZ789" },
    { id: "3", label: "Ford Focus - DEF456" },
  ]

  const timeSlots = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"]

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setOcrFile(e.target.files[0])
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)

    // TODO: Replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsLoading(false)
    setStep(4)
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Book Inspection Appointment</CardTitle>
        <CardDescription>Schedule your vehicle technical inspection</CardDescription>

        <div className="flex items-center justify-between mt-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium",
                  step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {s}
              </div>
              {s < 3 && <div className={cn("h-1 w-16 mx-2", step > s ? "bg-primary" : "bg-muted")} />}
            </div>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vehicle">Select Vehicle</Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="inspection-type">Inspection Type</Label>
              <Select value={inspectionType} onValueChange={setInspectionType}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose inspection type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="periodic">Periodic Inspection</SelectItem>
                  <SelectItem value="pre-purchase">Pre-Purchase Inspection</SelectItem>
                  <SelectItem value="post-repair">Post-Repair Inspection</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Upload Vehicle Card (Optional)</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id="ocr-upload" />
                <label htmlFor="ocr-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {ocrFile ? ocrFile.name : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">We'll extract vehicle details automatically</p>
                </label>
              </div>
            </div>

            <Button className="w-full" onClick={() => setStep(2)} disabled={!vehicleId || !inspectionType}>
              Continue
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={setDate} disabled={(date) => date < new Date()} />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Select Time Slot</Label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((slot) => (
                  <Button
                    key={slot}
                    variant={timeSlot === slot ? "default" : "outline"}
                    onClick={() => setTimeSlot(slot)}
                    className="w-full"
                  >
                    {slot}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="w-full bg-transparent" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button className="w-full" onClick={() => setStep(3)} disabled={!date || !timeSlot}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <h3 className="font-medium">Appointment Summary</h3>
              <div className="text-sm space-y-1">
                <p>
                  <span className="text-muted-foreground">Vehicle:</span>{" "}
                  {vehicles.find((v) => v.id === vehicleId)?.label}
                </p>
                <p>
                  <span className="text-muted-foreground">Type:</span> {inspectionType}
                </p>
                <p>
                  <span className="text-muted-foreground">Date:</span> {date ? format(date, "PPP") : ""}
                </p>
                <p>
                  <span className="text-muted-foreground">Time:</span> {timeSlot}
                </p>
                <p className="pt-2 border-t">
                  <span className="text-muted-foreground">Total:</span> <span className="font-bold text-lg">$100</span>
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any special requirements or concerns..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="w-full bg-transparent" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button className="w-full" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? "Processing..." : "Proceed to Payment"}
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="text-center py-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Appointment Created!</h3>
            <p className="text-muted-foreground mb-6">Please complete the payment to confirm your appointment.</p>
            <div className="space-y-2">
              <Button className="w-full" asChild>
                <a href="/payment/APP-001">Complete Payment</a>
              </Button>
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <a href="/dashboard">Back to Dashboard</a>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
