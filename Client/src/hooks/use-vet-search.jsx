"use client"

import { useState } from "react"
import { searchNearbyVets } from "../utils/vet-search"



export function useVetSearch() {
  const [vets, setVets] = useState([])
  const [loading, setLoading] = useState(false)

  const searchVets = async (location, radius, services) => {
    setLoading(true)
    try {
      const results = await searchNearbyVets(location, radius, services)
      setVets(results)
    } catch (error) {
      console.error("Error searching for vets:", error)
      setVets([])
    } finally {
      setLoading(false)
    }
  }

  return {
    vets,
    loading,
    searchVets,
  }
}
