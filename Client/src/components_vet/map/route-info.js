"use client"

import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Route, X, Loader2 } from "lucide-react"

export default function RouteInfo({ currentRoute, routeLoading, clearRoute }) {
  if (routeLoading) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Calculating route...</span>
        </div>
      </Card>
    )
  }

  if (!currentRoute) return null

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Route className="h-5 w-5 text-blue-600" />
          <span className="font-medium">Route to {currentRoute.destination.name}</span>
        </div>
        <Button onClick={clearRoute} variant="outline" size="sm">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Distance:</span>
          <p className="font-medium">{currentRoute.distance} km</p>
        </div>
        <div>
          <span className="text-muted-foreground">Duration:</span>
          <p className="font-medium">{currentRoute.duration} min</p>
        </div>
      </div>
    </Card>
  )
}
