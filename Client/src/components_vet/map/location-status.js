"use client"

import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Badge } from "../ui/badge"
import { MapPin, Loader2, Navigation, AlertCircle } from "lucide-react"

export default function LocationStatus({ location, locationError, locationLoading, getCurrentLocation }) {
  const getLocationStatus = () => {
    if (locationLoading) {
      return { text: "Getting location...", variant: "secondary", icon: Loader2 }
    }
    if (locationError) {
      return { text: "Location unavailable", variant: "destructive", icon: AlertCircle }
    }
    if (location) {
      const accuracy = Math.round(location.accuracy)
      return {
        text: `Located (±${accuracy}m)`,
        variant: accuracy < 50 ? "default" : "secondary",
        icon: Navigation,
      }
    }
    return { text: "Location not set", variant: "outline", icon: MapPin }
  }

  const locationStatus = getLocationStatus()
  const StatusIcon = locationStatus.icon

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <StatusIcon className={`h-5 w-5 ${locationLoading ? "animate-spin" : ""}`} />
          <div>
            <span className="font-medium">Location Services</span>
            <Badge variant={locationStatus.variant} className="ml-2">
              {locationStatus.text}
            </Badge>
          </div>
        </div>
        <Button onClick={getCurrentLocation} disabled={locationLoading} variant="outline" size="sm">
          {locationLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Locating...
            </>
          ) : (
            <>
              <Navigation className="h-4 w-4 mr-2" />
              Find My Location
            </>
          )}
        </Button>
      </div>

      {locationError && (
        <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
          <p className="text-sm text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {locationError}
          </p>
        </div>
      )}

      {location && (
        <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-md">
          <div className="text-sm space-y-1">
            <p className="font-medium text-primary">Location Details:</p>
            <p className="text-muted-foreground">
              Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </p>
            <p className="text-muted-foreground">Accuracy: ±{Math.round(location.accuracy)} meters</p>
            <p className="text-muted-foreground">Updated: {new Date(location.timestamp).toLocaleTimeString()}</p>
          </div>
        </div>
      )}
    </Card>
  )
}
