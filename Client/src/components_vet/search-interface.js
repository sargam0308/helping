"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Search, MapPin, Clock, Phone, Star, History, SortAsc, X, Route } from "lucide-react"

export default function SearchInterface({ onSearch, searchResults = [], loading = false, onGetDirections }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [distance, setDistance] = useState("5")
  const [serviceType, setServiceType] = useState("all")
  const [isOpen24h, setIsOpen24h] = useState(false)
  const [sortBy, setSortBy] = useState("distance")
  const [recentSearches, setRecentSearches] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const searchInputRef = useRef(null)

  const searchSuggestions = [
    "Emergency vet near me",
    "24 hour animal hospital",
    "Pet surgery",
    "Dental cleaning for dogs",
    "Cat vaccination",
    "Animal cardiology",
    "Pet oncology",
    "Veterinary dermatology",
    "Emergency pet care",
    "Animal neurology",
    "Pet behavioral therapy",
    "Exotic animal vet",
  ]

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("recentVetSearches")
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    if (searchQuery.length > 1) {
      const filtered = searchSuggestions
        .filter((suggestion) => suggestion.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 5)
      setSuggestions(filtered)
      setShowSuggestions(true)
    } else {
      setShowSuggestions(false)
    }
  }, [searchQuery])

  const handleSearch = (customQuery = null) => {
    const query = customQuery || searchQuery
    const searchParams = {
      query,
      distance: Number.parseInt(distance),
      serviceType,
      isOpen24h,
      sortBy,
    }

    // Save to recent searches if query exists
    if (query.trim()) {
      const newRecentSearches = [query, ...recentSearches.filter((s) => s !== query)].slice(0, 5)
      setRecentSearches(newRecentSearches)
      localStorage.setItem("recentVetSearches", JSON.stringify(newRecentSearches))
    }

    onSearch(searchParams)
    setShowSuggestions(false)
  }

  const handleQuickSearch = (type) => {
    setServiceType(type)
    onSearch({
      query: "",
      distance: Number.parseInt(distance),
      serviceType: type,
      isOpen24h,
      sortBy,
    })
  }

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion)
    handleSearch(suggestion)
  }

  const handleRecentSearchClick = (recentSearch) => {
    setSearchQuery(recentSearch)
    handleSearch(recentSearch)
  }

  const clearSearch = () => {
    setSearchQuery("")
    setServiceType("all")
    setIsOpen24h(false)
    onSearch({
      query: "",
      distance: Number.parseInt(distance),
      serviceType: "all",
      isOpen24h: false,
      sortBy,
    })
  }

  return (
    <div className="space-y-4">
      {/* Search Controls */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Search className="h-5 w-5" />
            Find Veterinary Services
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Enhanced Search Input with Autocomplete */}
          <div className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  ref={searchInputRef}
                  placeholder="Search for vet clinics, hospitals, or services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
                  className="pr-8"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
              <Button onClick={() => handleSearch()} disabled={loading}>
                {loading ? "Searching..." : "Search"}
              </Button>
              {(searchQuery || serviceType !== "all" || isOpen24h) && (
                <Button variant="outline" onClick={clearSearch}>
                  Clear
                </Button>
              )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto">
                <CardContent className="p-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="w-full text-left px-3 py-2 hover:bg-accent rounded-md text-sm"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <Search className="h-3 w-3 inline mr-2" />
                      {suggestion}
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {recentSearches.length > 0 && !showSuggestions && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Recent Searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((search, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="text-xs bg-transparent"
                    onClick={() => handleRecentSearchClick(search)}
                  >
                    {search}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Search Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => handleQuickSearch("emergency")}>
              Emergency Care
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickSearch("24h")}>
              24/7 Clinics
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickSearch("specialist")}>
              Specialists
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickSearch("all")}>
              All Vets
            </Button>
          </div>

          {/* Enhanced Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Distance</label>
              <Select value={distance} onValueChange={setDistance}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Within 1 km</SelectItem>
                  <SelectItem value="5">Within 5 km</SelectItem>
                  <SelectItem value="10">Within 10 km</SelectItem>
                  <SelectItem value="25">Within 25 km</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Service Type</label>
              <Select value={serviceType} onValueChange={setServiceType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Services</SelectItem>
                  <SelectItem value="general">General Practice</SelectItem>
                  <SelectItem value="emergency">Emergency Care</SelectItem>
                  <SelectItem value="specialist">Specialist</SelectItem>
                  <SelectItem value="surgery">Surgery</SelectItem>
                  <SelectItem value="dental">Dental Care</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="distance">Distance</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="reviews">Reviews</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant={isOpen24h ? "default" : "outline"}
                size="sm"
                onClick={() => setIsOpen24h(!isOpen24h)}
                className="w-full"
              >
                <Clock className="h-4 w-4 mr-2" />
                24/7 Only
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Search Results */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Search Results ({searchResults.length})</CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <SortAsc className="h-4 w-4" />
                Sorted by {sortBy}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {searchResults.map((vet, index) => (
                <div
                  key={vet.id || index}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{vet.name}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {vet.address}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{vet.rating}</span>
                        <span className="text-xs text-muted-foreground">({vet.reviewCount || 0})</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{vet.distance?.toFixed(1) || "N/A"}km away</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {vet.services?.slice(0, 3).map((service, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {service}
                      </Badge>
                    ))}
                    {vet.services?.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{vet.services.length - 3} more
                      </Badge>
                    )}
                  </div>

                  <div className="flex justify-between items-center text-sm mb-3">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span className={vet.isOpen ? "text-green-600" : "text-red-600"}>
                          {vet.isOpen ? "Open" : "Closed"}
                        </span>
                      </div>
                      {vet.is24h && (
                        <Badge variant="default" className="text-xs">
                          24/7
                        </Badge>
                      )}
                      {vet.isEmergency && (
                        <Badge variant="destructive" className="text-xs">
                          Emergency
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      {vet.phone}
                    </div>
                  </div>

                  {vet.description && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{vet.description}</p>
                  )}

                  {onGetDirections && (
                    <Button
                      onClick={() => onGetDirections({ lat: vet.lat, lng: vet.lng, name: vet.name })}
                      className="w-full"
                      size="sm"
                    >
                      <Route className="h-4 w-4 mr-2" />
                      Get Directions
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Results */}
      {searchResults.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-8">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2">No veterinary services found.</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search criteria or expanding your search radius.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
