"use client"

import { useEffect, useRef } from "react"

export function useUserMarker(mapInstance, leaflet, location) {
  const userMarkerRef = useRef(null)
  const accuracyCircleRef = useRef(null)

  useEffect(() => {
    if (location && mapInstance && leaflet) {
      const L = leaflet

      if (userMarkerRef.current) {
        mapInstance.removeLayer(userMarkerRef.current)
      }
      if (accuracyCircleRef.current) {
        mapInstance.removeLayer(accuracyCircleRef.current)
      }

      const userIcon = L.divIcon({
        className: "custom-user-marker",
        html: `
          <div style="position: relative;">
            <div style="
              background: #3b82f6; 
              width: 24px; 
              height: 24px; 
              border-radius: 50%; 
              border: 4px solid white; 
              box-shadow: 0 4px 8px rgba(0,0,0,0.4);
              position: relative;
              z-index: 2;
            "></div>
            <div style="
              position: absolute;
              top: 2px;
              left: 2px;
              width: 24px;
              height: 24px;
              border-radius: 50%;
              background: rgba(59, 130, 246, 0.3);
              animation: pulse 2s infinite;
            "></div>
          </div>
          <style>
            @keyframes pulse {
              0% { transform: scale(1); opacity: 0.7; }
              50% { transform: scale(1.5); opacity: 0.3; }
              100% { transform: scale(2); opacity: 0; }
            }
          </style>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      })

      userMarkerRef.current = L.marker([location.lat, location.lng], { icon: userIcon })
        .addTo(mapInstance)
        .bindPopup(`
          <div class="p-2">
            <h3 class="font-semibold text-blue-600 mb-1">📍 Your Location</h3>
            <p class="text-sm text-gray-600">Accuracy: ±${Math.round(location.accuracy)}m</p>
            <p class="text-xs text-gray-500 mt-1">Updated: ${new Date(location.timestamp).toLocaleTimeString()}</p>
          </div>
        `)

      if (location.accuracy) {
        accuracyCircleRef.current = L.circle([location.lat, location.lng], {
          radius: location.accuracy,
          fillColor: "#3b82f6",
          fillOpacity: 0.15,
          color: "#3b82f6",
          weight: 2,
          opacity: 0.5,
          dashArray: "5, 5",
        }).addTo(mapInstance)
      }

      mapInstance.setView([location.lat, location.lng], 15)
    }
  }, [location, mapInstance, leaflet])

  return {
    userMarker: userMarkerRef.current,
    accuracyCircle: accuracyCircleRef.current,
  }
}
