"use client"

import { useEffect, useRef } from "react"

export default function VetMap({ userLocation, vets, selectedVet, showRouting, onVetSelect }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const routingControlRef = useRef(null)

  useEffect(() => {
    // Dynamically import Leaflet to avoid SSR issues
    const initializeMap = async () => {
      if (typeof window === "undefined") return

      // Import Leaflet dynamically
      const L = await import("leaflet")

      // Import Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)
      }

      // Fix default markers
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      })

      if (mapRef.current && !mapInstanceRef.current) {
        // Initialize map
        const map = L.map(mapRef.current).setView([40.7128, -74.006], 12)

        // Add tile layer
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map)

        mapInstanceRef.current = map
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

  useEffect(() => {
    if (!mapInstanceRef.current) return

    const L = window.L
    if (!L) return

    const map = mapInstanceRef.current

    // Clear existing markers
    markersRef.current.forEach((marker) => map.removeLayer(marker))
    markersRef.current = []

    // Clear existing routing
    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current)
      routingControlRef.current = null
    }

    const bounds = []

    // Add user location marker
    if (userLocation) {
      const userIcon = L.divIcon({
        html: `<div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                 <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                   <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                 </svg>
               </div>`,
        className: "custom-user-marker",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })

      const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup("Your Location")

      markersRef.current.push(userMarker)
      bounds.push([userLocation.lat, userLocation.lng])
    }

    // Add vet markers - handle undefined/empty vets array
    if (vets && Array.isArray(vets) && vets.length > 0) {
      vets.forEach((vet) => {
        // Check if vet has required properties
        if (!vet || typeof vet.lat !== "number" || typeof vet.lng !== "number") {
          console.warn("Vet missing required lat/lng properties:", vet)
          return
        }

        const isSelected = selectedVet?.id === vet.id
        const vetIcon = L.divIcon({
          html: `<div class="w-8 h-8 ${isSelected ? "bg-green-500 animate-bounce" : "bg-red-500"} rounded-full border-2 border-white shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                   <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                     <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                   </svg>
                 </div>`,
          className: "custom-vet-marker",
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        })

        const popupContent = `
          <div class="p-2 min-w-[200px]">
            <h3 class="font-bold text-sm mb-2">${vet.name || "Veterinary Clinic"}</h3>
            <p class="text-xs text-gray-600 mb-1">${vet.address || "Address not available"}</p>
            <p class="text-xs text-gray-600 mb-2">${vet.phone || "Phone not available"}</p>
            <div class="flex gap-1">
              <button onclick="window.selectVet('${vet.id}')" class="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">Select</button>
              ${userLocation ? `<button onclick="window.getDirections(${vet.lat}, ${vet.lng})" class="text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600">Directions</button>` : ""}
            </div>
          </div>
        `

        const vetMarker = L.marker([vet.lat, vet.lng], { icon: vetIcon })
          .addTo(map)
          .bindPopup(popupContent)
          .on("click", () => onVetSelect && onVetSelect(vet))

        markersRef.current.push(vetMarker)
        bounds.push([vet.lat, vet.lng])
      })
    }

    // Add routing if selected vet and user location exist
    if (showRouting && selectedVet && userLocation && selectedVet.lat && selectedVet.lng) {
      // Simple polyline routing (for demo purposes)
      const routeLine = L.polyline(
        [
          [userLocation.lat, userLocation.lng],
          [selectedVet.lat, selectedVet.lng],
        ],
        {
          color: "#3b82f6",
          weight: 4,
          opacity: 0.8,
          dashArray: "10, 10",
        },
      ).addTo(map)

      markersRef.current.push(routeLine)
    }

    // Fit map to bounds
    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [20, 20] })
    }

    // Global functions for popup buttons
    window.selectVet = (vetId) => {
      if (vets && Array.isArray(vets)) {
        const vet = vets.find((v) => v.id === vetId)
        if (vet && onVetSelect) onVetSelect(vet)
      }
    }

    window.getDirections = (lat, lng) => {
      if (userLocation && lat && lng) {
        const url = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${lat},${lng}`
        window.open(url, "_blank")
      }
    }
  }, [userLocation, vets, selectedVet, showRouting, onVetSelect])

  return (
    <div className="relative h-full w-full">
      <div ref={mapRef} className="h-full w-full rounded-lg" />

      {/* Loading overlay */}
      {!mapInstanceRef.current && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading map...</p>
          </div>
        </div>
      )}

      {(!vets || !Array.isArray(vets) || vets.length === 0) && mapInstanceRef.current && (
        <div className="absolute top-4 left-4 bg-white p-3 rounded-lg shadow-md">
          <p className="text-sm text-gray-600">No veterinary clinics found in this area.</p>
        </div>
      )}
    </div>
  )
}
