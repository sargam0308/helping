import React, { useEffect, useState } from "react";
import { useAuthContext } from "../hooks/UseAuthContext";
import { useNavigate } from "react-router-dom";

import { useGeolocation } from "../hooks/use-geolocation";
import { useVetSearch } from "../hooks/use-vet-search";
import { availableServices } from "../data/mock-vets";
import { MapPin, Search, Filter, Phone, Clock, Star, Navigation } from "lucide-react";
import "../styles/vet_globals.css";
import "leaflet/dist/leaflet.css";
import "../index.css";

// UI components
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

// Map component
import VetMap from "./map/vet-map";

function VetFinderPage() {
  const { user } = useAuthContext(); // ✅ get logged-in user
  const navigate = useNavigate();

  const [searchRadius, setSearchRadius] = useState(5);
  const [selectedServices, setSelectedServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVet, setSelectedVet] = useState(null);
  const [showRouting, setShowRouting] = useState(false);

  const { location, error: locationError, loading: locationLoading, getCurrentLocation } = useGeolocation();
  const { vets, loading: searchLoading, searchVets } = useVetSearch();

  // Fetch vets automatically if user is logged in
  useEffect(() => {
    if (user && location) {
      searchVets(location, searchRadius, selectedServices);
    }
  }, [user, location, searchRadius, selectedServices]);

  const handleSearch = () => {
    if (location) {
      searchVets(location, searchRadius, selectedServices);
    }
  };

  const handleServiceToggle = (service) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  const handleVetSelect = (vet) => {
    setSelectedVet(vet);
    setShowRouting(true);
  };

  const handleClearRoute = () => {
    setSelectedVet(null);
    setShowRouting(false);
  };

  const filteredVets = vets.filter(
    (vet) =>
      vet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vet.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const vetsWithCoordinates = filteredVets.map((vet) => ({
    ...vet,
    coordinates: { lat: vet.lat, lng: vet.lng },
  }));

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">
          You must be logged in to access this page.{" "}
          <Button onClick={() => navigate("/login")} size="sm">
            Login
          </Button>
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background vet-finder-page">
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Search Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Location Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Your Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                {locationLoading && <p>Getting your location...</p>}
                {locationError && (
                  <div className="space-y-2">
                    <p className="text-red-600 text-sm">{locationError}</p>
                    <Button onClick={getCurrentLocation} size="sm">
                      Try Again
                    </Button>
                  </div>
                )}
                {location && <p className="text-green-600">Location found! Accuracy ±{Math.round(location.accuracy)}m</p>}
                {!location && !locationLoading && !locationError && (
                  <Button onClick={getCurrentLocation} className="w-full">
                    <MapPin className="h-4 w-4 mr-2" /> Get My Location
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Search Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search Veterinarians
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Search by name or address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />

                <label className="text-sm font-medium mb-2 block">Search Radius</label>
                <Select value={searchRadius.toString()} onValueChange={(v) => setSearchRadius(Number(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white shadow-md rounded-md">
                    {[1, 5, 10, 25, 50].map((km) => (
                      <SelectItem key={km} value={km.toString()}>{km} km</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <label className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filter by Services
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableServices.map((service) => (
                    <Badge
                      key={service}
                      variant={selectedServices.includes(service) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => handleServiceToggle(service)}
                    >
                      {service}
                    </Badge>
                  ))}
                </div>

                <Button onClick={handleSearch} disabled={!location || searchLoading} className="w-full">
                  {searchLoading ? "Searching..." : "Find Veterinarians"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Map */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] relative">
              <CardContent className="p-0 h-full">
                <VetMap
                  userLocation={location}
                  vets={vetsWithCoordinates}
                  selectedVet={selectedVet}
                  showRouting={showRouting}
                  onVetSelect={handleVetSelect}
                />
                {!location && (
                  <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center z-50">
                    <div className="text-center text-white">
                      <MapPin className="h-12 w-12 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Interactive Map</h3>
                      <p className="mb-4">Enable location to see your position and get directions</p>
                      <Button onClick={getCurrentLocation} variant="secondary">
                        <MapPin className="h-4 w-4 mr-2" />
                        Get My Location
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export default VetFinderPage;
