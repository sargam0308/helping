import { mockVets } from "../data/mock-vets"

export function searchNearbyVets(userLocation, radius = 5, selectedServices = []) {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      const filteredVets = mockVets
        .map((vet) => {
          // Calculate distance using Haversine formula
          const distance = calculateDistance(userLocation.lat, userLocation.lng, vet.lat, vet.lng)
          return { ...vet, distance }
        })
        .filter((vet) => {
          // Filter by radius
          if (vet.distance > radius) return false

          // Filter by services if any are selected
          if (selectedServices.length > 0) {
            return selectedServices.some((service) => vet.services.includes(service))
          }

          return true
        })
        .sort((a, b) => a.distance - b.distance)

      resolve(filteredVets)
    }, 500)
  })
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180)
  const dLng = (lng2 - lng1) * (Math.PI / 180)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
