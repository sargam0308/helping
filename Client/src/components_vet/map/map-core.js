"use client"

import { useEffect, useRef, useState } from "react"

export function useMapCore() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const leafletRef = useRef(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeMap = async () => {
      if (typeof window === "undefined") return

      try {
        const L = (await import("leaflet")).default
        leafletRef.current = L

        await import("leaflet/dist/leaflet.css")

        delete L.Icon.Default.prototype._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        })

        if (mapRef.current && !mapInstanceRef.current) {
          const map = L.map(mapRef.current).setView([40.7128, -74.006], 13)
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap contributors",
          }).addTo(map)

          mapInstanceRef.current = map
          setIsLoading(false)
        }
      } catch (error) {
        console.error("Error initializing map:", error)
        setIsLoading(false)
      }
    }

    initializeMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  return {
    mapRef,
    mapInstance: mapInstanceRef.current,
    leaflet: leafletRef.current,
    isLoading,
  }
}
