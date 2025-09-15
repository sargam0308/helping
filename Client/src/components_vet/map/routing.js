"use client"

import { useState, useRef } from "react"

export function useRouting(mapInstance, leaflet, location) {
  const routingControlRef = useRef(null)
  const [currentRoute, setCurrentRoute] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)

  const calculateRoute = async (destination) => {
    if (!location || !mapInstance || !leaflet) {
      alert("Please enable location services first to get directions")
      return
    }

    setRouteLoading(true)

    try {
      clearRoute()

      const L = leaflet

      const routeUrl = `https://router.project-osrm.org/route/v1/driving/${location.lng},${location.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true&alternatives=false`

      const response = await fetch(routeUrl)

      if (!response.ok) {
        throw new Error(`Routing service error: ${response.status}`)
      }

      const data = await response.json()

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0]
        const coordinates = route.geometry.coordinates.map((coord) => [coord[1], coord[0]])

        const routeLine = L.polyline(coordinates, {
          color: "#3b82f6",
          weight: 6,
          opacity: 0.8,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(mapInstance)

        const startIcon = L.divIcon({
          className: "route-marker",
          html: `<div style="background: #10b981; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">A</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })

        const endIcon = L.divIcon({
          className: "route-marker",
          html: `<div style="background: #ef4444; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">B</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })

        const startMarker = L.marker([location.lat, location.lng], { icon: startIcon }).addTo(mapInstance)
        const endMarker = L.marker([destination.lat, destination.lng], { icon: endIcon }).addTo(mapInstance)

        const routeInfo = {
          line: routeLine,
          startMarker: startMarker,
          endMarker: endMarker,
          distance: (route.distance / 1000).toFixed(1),
          duration: Math.round(route.duration / 60),
          destination: destination,
          steps: route.legs[0]?.steps || [],
        }

        setCurrentRoute(routeInfo)

        const bounds = L.latLngBounds([
          [location.lat, location.lng],
          [destination.lat, destination.lng],
        ])
        mapInstance.fitBounds(bounds, { padding: [50, 50] })
      } else {
        throw new Error("No route found between these locations")
      }
    } catch (error) {
      console.error("Error calculating route:", error)
      alert(`Unable to calculate route: ${error.message}. Please try again.`)
    } finally {
      setRouteLoading(false)
    }
  }

  const clearRoute = () => {
    if (currentRoute && mapInstance) {
      mapInstance.removeLayer(currentRoute.line)
      if (currentRoute.startMarker) mapInstance.removeLayer(currentRoute.startMarker)
      if (currentRoute.endMarker) mapInstance.removeLayer(currentRoute.endMarker)
      setCurrentRoute(null)
    }
  }

  return {
    currentRoute,
    routeLoading,
    calculateRoute,
    clearRoute,
  }
}
