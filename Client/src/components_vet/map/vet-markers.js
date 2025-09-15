"use client"

import { useEffect, useRef } from "react"

export function useVetMarkers(mapInstance, leaflet, vets, onGetDirections) {
  const vetMarkersRef = useRef([])

  useEffect(() => {
    if (!mapInstance || !leaflet) return

    const L = leaflet

    vetMarkersRef.current.forEach((marker) => mapInstance.removeLayer(marker))
    vetMarkersRef.current = []

    vets.forEach((vet) => {
      const markerColor = vet.is24h ? "#ef4444" : vet.isEmergency ? "#f97316" : "#10b981"
      const vetIcon = L.divIcon({
        className: "custom-vet-marker",
        html: `<div style="background: ${markerColor}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })

      const marker = L.marker([vet.lat, vet.lng], { icon: vetIcon })
        .addTo(mapInstance)
        .bindPopup(
          `<div class="p-3 min-w-64">
            <h3 class="font-semibold text-lg mb-2">${vet.name}</h3>
            <p class="text-sm text-gray-600 mb-2">${vet.address}</p>
            <div class="flex items-center gap-2 mb-2">
              <span class="text-sm"><strong>Rating:</strong> ${vet.rating}/5 (${vet.reviewCount} reviews)</span>
            </div>
            <p class="text-sm mb-2"><strong>Phone:</strong> ${vet.phone}</p>
            <p class="text-sm mb-2"><strong>Distance:</strong> ${vet.distance.toFixed(1)}km</p>
            <div class="flex flex-wrap gap-1 mb-2">
              ${vet.is24h ? '<span class="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded">24/7</span>' : ""}
              ${vet.isEmergency ? '<span class="inline-block bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded">Emergency</span>' : ""}
              ${vet.acceptsInsurance ? '<span class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Insurance</span>' : ""}
            </div>
            <p class="text-xs text-gray-500 mb-3">${vet.description}</p>
            <button 
              onclick="window.calculateRouteToVet(${vet.lat}, ${vet.lng}, '${vet.name}')" 
              class="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-3 rounded transition-colors"
            >
              Get Directions
            </button>
          </div>`,
        )

      vetMarkersRef.current.push(marker)
    })

    window.calculateRouteToVet = (lat, lng, name) => {
      onGetDirections({ lat, lng, name })
    }

    return () => {
      delete window.calculateRouteToVet
    }
  }, [mapInstance, leaflet, vets, onGetDirections])

  return {
    vetMarkers: vetMarkersRef.current,
  }
}
