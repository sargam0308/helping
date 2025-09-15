// src/Components/FindVets/FindVets.jsx
import React, { useState } from "react";
import { MapPin, Search, Filter, Phone, Clock, Star, Navigation } from "lucide-react";
import { useGeolocation } from "../../hooks/use-geolocation";
import { useVetSearch } from "../../hooks/use-vet-search";
import { availableServices } from "../../data/mock-vets";
import { Button } from "../../components_vet/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components_vet/ui/card";
import { Input } from "../../components_vet/ui/input";
import { Badge } from "../../components_vet/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components_vet/ui/select";
import VetMap from "../../components_vet/map/vet-map"; // adjust path if needed

// Add Navbar and Footer
import Navbar from "../NavBar/Navbar";
import Footer from "../Footer/Footer";

const FindVets = () => {
  const [searchRadius, setSearchRadius] = useState(5);
  const [selectedServices, setSelectedServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVet, setSelectedVet] = useState(null);
  const [showRouting, setShowRouting] = useState(false);

  const { location, error: locationError, loading: locationLoading, getCurrentLocation } = useGeolocation();
  const { vets, loading: searchLoading, searchVets } = useVetSearch();

  const handleSearch = () => {
    if (location) searchVets(location, searchRadius, selectedServices);
  };

  const handleServiceToggle = (service) => {
    setSelectedServices(prev =>
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const handleVetSelect = (vet) => {
    setSelectedVet(vet);
    setShowRouting(true);
  };

  const filteredVets = vets.filter(
    vet =>
      vet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vet.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const vetsWithCoordinates = filteredVets.map(vet => ({
    ...vet,
    coordinates: { lat: vet.lat, lng: vet.lng }
  }));

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar title="Find Vets" />

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Search & Filters Panel */}
          <div className="flex flex-col gap-6">
            {/* Location Card */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-600" /> Your Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                {locationLoading && <div className="flex items-center gap-2 text-blue-600"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>Getting location...</div>}
                {locationError && <div className="text-red-600 text-sm mb-2">{locationError}<Button onClick={getCurrentLocation} size="sm" variant="outline">Try Again</Button></div>}
                {location && <p className="text-green-600 text-sm">Location detected (±{Math.round(location.accuracy)}m)</p>}
                {!location && !locationLoading && !locationError && (
                  <Button onClick={getCurrentLocation} className="w-full flex items-center gap-2"><MapPin className="h-4 w-4"/> Get My Location</Button>
                )}
              </CardContent>
            </Card>

            {/* Search Card */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Search className="h-5 w-5"/> Find Veterinarians</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Search by name/address..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full"/>
                
                {/* Radius */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Radius</label>
                  <Select value={searchRadius.toString()} onValueChange={v => setSearchRadius(Number(v))}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent className="bg-white shadow rounded-md">
                      {[1,5,10,25,50].map(km => <SelectItem key={km} value={km.toString()}>{km} km</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {/* Services */}
                <div>
                  <label className="text-sm font-medium mb-1 flex items-center gap-2"><Filter className="h-4 w-4"/> Services</label>
                  <div className="flex flex-wrap gap-2">
                    {availableServices.map(service => (
                      <Badge key={service} variant={selectedServices.includes(service) ? "default" : "outline"} className="cursor-pointer text-xs" onClick={() => handleServiceToggle(service)}>{service}</Badge>
                    ))}
                  </div>
                </div>

                <Button onClick={handleSearch} disabled={!location || searchLoading} className="w-full flex items-center justify-center gap-2">
                  {searchLoading ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> : <><Search className="h-4 w-4"/> Search</>}
                </Button>
              </CardContent>
            </Card>

            {/* Vets List */}
            {filteredVets.length > 0 && (
              <Card className="shadow-md max-h-[450px] overflow-y-auto">
                <CardHeader><CardTitle>Found {filteredVets.length} Vets</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {filteredVets.map(vet => (
                    <div key={vet.id} className={`border rounded-lg p-4 hover:bg-gray-100 cursor-pointer ${selectedVet?.id===vet.id?"ring-2 ring-blue-500 bg-blue-50":""}`} onClick={()=>handleVetSelect(vet)}>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold">{vet.name}</h3>
                        <div className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/><span className="text-sm">{vet.rating}</span></div>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{vet.address}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-1">
                        <div className="flex items-center gap-1"><Phone className="h-3 w-3"/> {vet.phone}</div>
                        <div className="flex items-center gap-1"><MapPin className="h-3 w-3"/> {vet.distance?.toFixed(1)} km</div>
                      </div>
                      <div className="flex items-center gap-1 mb-1"><Clock className="h-3 w-3"/> <span className="text-xs text-gray-500">{vet.hours}</span></div>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {vet.services.slice(0,3).map(s=><Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                        {vet.services.length>3 && <Badge variant="secondary" className="text-xs">+{vet.services.length-3} more</Badge>}
                      </div>
                      <Button size="sm" className="w-full mt-2 flex items-center justify-center gap-1" onClick={e=>{e.stopPropagation(); handleVetSelect(vet);}}>
                        <Navigation className="h-3 w-3"/> Route
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Map Panel */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] relative shadow-md">
              <CardContent className="p-0 h-full">
                <VetMap userLocation={location} vets={vetsWithCoordinates} selectedVet={selectedVet} showRouting={showRouting} onVetSelect={handleVetSelect} />
                {!location && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="text-center text-white">
                      <MapPin className="h-12 w-12 mx-auto mb-4"/>
                      <h3 className="text-lg font-semibold mb-2">Interactive Map</h3>
                      <p className="mb-4">Enable location to see your position</p>
                      <Button onClick={getCurrentLocation} variant="secondary" className="flex items-center gap-2"><MapPin className="h-4 w-4"/> Get Location</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default FindVets;
