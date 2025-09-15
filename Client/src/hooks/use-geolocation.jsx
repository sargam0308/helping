"use client"

import { useState, useCallback } from "react"

export function useGeolocation(options = {}) {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const defaultOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 300000, // 5 minutes
    ...options,
  }

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.")
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords
        setLocation({
          lat: latitude,
          lng: longitude,
          accuracy: accuracy,
          timestamp: position.timestamp,
        })
        setLoading(false)
      },
      (error) => {
        let errorMessage
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied. Please enable location permissions."
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable."
            break
          case error.TIMEOUT:
            errorMessage = "Location request timed out. Please try again."
            break
          default:
            errorMessage = "An unknown error occurred while getting location."
            break
        }
        setError(errorMessage)
        setLoading(false)
      },
      defaultOptions,
    )
  }, [])

  const watchLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.")
      return null
    }

    setError(null)
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords
        setLocation({
          lat: latitude,
          lng: longitude,
          accuracy: accuracy,
          timestamp: position.timestamp,
        })
      },
      (error) => {
        let errorMessage
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied."
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable."
            break
          case error.TIMEOUT:
            errorMessage = "Location request timed out."
            break
          default:
            errorMessage = "An unknown error occurred."
            break
        }
        setError(errorMessage)
      },
      defaultOptions,
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  return {
    location,
    error,
    loading,
    getCurrentLocation,
    requestLocation: getCurrentLocation, // Alias for compatibility
    watchLocation,
  }
}
