const fs = require('fs');

let code = `
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, Marker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { locations, Location } from '../data/locations';

const MAP_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

const mapStyle = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] },
  { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] }
];

function DirectionsAndPath({ 
  origin, 
  locations,
  onRouteReady 
}: { 
  origin: {lat: number, lng: number}, 
  locations: Location[],
  onRouteReady: (show: boolean) => void
}) {
  const map = useMap();
  const routesLibrary = useMapsLibrary('routes');
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [pathCoordinates, setPathCoordinates] = useState<google.maps.LatLng[]>([]);
  const [poly, setPoly] = useState<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!routesLibrary || !map) return;
    setDirectionsService(new routesLibrary.DirectionsService());
    
    // Create renderer for the UI panel (suppress map elements since we draw our own web)
    const renderer = new routesLibrary.DirectionsRenderer({
      suppressPolylines: true,
      suppressMarkers: false,
      map: map
    });
    const panel = document.getElementById('directions-panel');
    if (panel) {
      renderer.setPanel(panel);
    }
    setDirectionsRenderer(renderer);

    return () => {
      renderer.setMap(null);
    };
  }, [routesLibrary, map]);

  useEffect(() => {
    if (!directionsService || !directionsRenderer || locations.length === 0) {
      setPathCoordinates([]);
      onRouteReady(false);
      directionsRenderer?.setDirections({ routes: [] } as any);
      return;
    }

    const waypoints = locations.slice(0, -1).map(loc => ({
      location: new google.maps.LatLng(loc.lat, loc.lng),
      stopover: true
    }));
    const destination = locations[locations.length - 1];

    const request = {
      origin: new google.maps.LatLng(origin.lat, origin.lng),
      destination: new google.maps.LatLng(destination.lat, destination.lng),
      waypoints: waypoints,
      optimizeWaypoints: true,
      travelMode: google.maps.TravelMode.WALKING
    };

    directionsService.route(request, (result, status) => {
      if (status === google.maps.DirectionsStatus.OK && result) {
        setPathCoordinates(result.routes[0].overview_path);
        directionsRenderer.setDirections(result);
        onRouteReady(true);
      } else if (status === 'ZERO_RESULTS') {
        request.travelMode = google.maps.TravelMode.DRIVING;
        directionsService.route(request, (result2, status2) => {
          if (status2 === google.maps.DirectionsStatus.OK && result2) {
             setPathCoordinates(result2.routes[0].overview_path);
             directionsRenderer.setDirections(result2);
             onRouteReady(true);
          } else {
             alert("Google Maps could not calculate a route between these locations. Try picking closer points.");
             onRouteReady(false);
          }
        });
      } else {
        alert("Route generation failed: " + status);
        onRouteReady(false);
      }
    });

  }, [directionsService, directionsRenderer, locations, origin]);

  useEffect(() => {
    if (!map || pathCoordinates.length === 0) {
      if (poly) poly.setMap(null);
      return;
    }

    if (poly) poly.setMap(null);

    const webNodeSymbol = {
      path: 'M -1,0 A 1,1 0 0,0 1,0 A 1,1 0 0,0 -1,0 Z',
      strokeColor: '#e2e8f0',
      fillColor: '#e2e8f0',
      fillOpacity: 1,
      scale: 2
    };

    const spiderSymbol = {
      path: 'M 0,-2 L 1,-3 L 2,-1 L 1,0 L 2,1 L 1,3 L 0,2 L -1,3 L -2,1 L -1,0 L -2,-1 L -1,-3 Z', 
      strokeColor: '#e50914',
      fillColor: '#e50914',
      fillOpacity: 1,
      strokeWeight: 1,
      scale: 3
    };

    const polyline = new google.maps.Polyline({
      path: pathCoordinates,
      strokeColor: '#e2e8f0',
      strokeOpacity: 0.5,
      strokeWeight: 4,
      icons: [
        { icon: webNodeSymbol, offset: '0', repeat: '20px' },
        { icon: spiderSymbol, offset: '0%' }
      ]
    });

    polyline.setMap(map);
    setPoly(polyline);

    let count = 0;
    const interval = window.setInterval(() => {
      count = (count + 0.5) % 100;
      const icons = polyline.get('icons');
      if (icons && icons.length > 1) {
        icons[1].offset = count + '%';
        polyline.set('icons', icons);
      }
    }, 50);

    return () => {
      clearInterval(interval);
      polyline.setMap(null);
    };
  }, [map, pathCoordinates]);

  return null;
}

function PlacePhotoFetcher({ location, onPlaceDataFetched }: { location: Location, onPlaceDataFetched: (data: {url: string | null, address: string | null}) => void }) {
  const placesLibrary = useMapsLibrary('places');

  useEffect(() => {
    if (!placesLibrary || !location) {
      onPlaceDataFetched({url: null, address: null});
      return;
    }

    async function fetchPlace() {
      try {
        const { Place } = placesLibrary;
        const { places } = await Place.searchByText({
          textQuery: location.searchQuery,
          fields: ['photos', 'formattedAddress'],
          locationBias: { lat: location.lat, lng: location.lng }
        });
        
        let url = null;
        let address = null;
        if (places && places.length > 0) {
          const p = places[0];
          if (p.photos && p.photos.length > 0) {
            url = p.photos[0].getURI({ maxWidth: 400 });
          }
          if (p.formattedAddress) {
            address = p.formattedAddress;
          }
        }
        onPlaceDataFetched({url, address});
      } catch (e) {
        console.error("Place API error", e);
        onPlaceDataFetched({url: null, address: null});
      }
    }

    fetchPlace();
  }, [placesLibrary, location, onPlaceDataFetched]);

  return null;
}

function TourSidebar({ 
  tourLocations, 
  onRemoveLocation, 
  onGenerateRoute 
}: { 
  tourLocations: Location[], 
  onRemoveLocation: (id: string) => void,
  onGenerateRoute: (origin: {lat: number, lng: number}) => void
}) {
  const [startAddress, setStartAddress] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const placesLib = useMapsLibrary('places');
  const [exactOrigin, setExactOrigin] = useState<{lat: number, lng: number} | null>(null);
  
  useEffect(() => {
    if (!placesLib || !inputRef.current) return;
    const autocomplete = new placesLib.Autocomplete(inputRef.current, {
       fields: ['geometry', 'name', 'formatted_address']
    });
    
    autocomplete.addListener('place_changed', () => {
       const place = autocomplete.getPlace();
       if (place.geometry && place.geometry.location) {
           setStartAddress(place.formatted_address || place.name || "");
           setExactOrigin({ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() });
       }
    });
  }, [placesLib]);

  const handleGenerate = () => {
    if (exactOrigin) {
      onGenerateRoute(exactOrigin);
    } else {
      alert("Please select a valid starting point from the suggestions.");
    }
  };

  return (
    <div style={{
      position: 'absolute',
      top: '0',
      left: '0',
      width: '320px',
      height: '100%',
      background: '#1a1a1a',
      color: '#fff',
      zIndex: 10,
      padding: '20px',
      boxShadow: '2px 0 10px rgba(0,0,0,0.5)',
      overflowY: 'auto',
      boxSizing: 'border-box'
    }}>
      <h2 style={{marginTop: 0}}>My Spider-Tour</h2>
      
      <div style={{ marginTop: '20px' }}>
        <h4 style={{marginBottom: 0}}>Selected Locations:</h4>
        {tourLocations.length === 0 ? (
          <p style={{ color: '#888', fontSize: '14px', marginTop: '10px' }}>No locations added yet. Click on markers to add them to your tour!</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '10px' }}>
            {tourLocations.map(loc => (
              <li key={loc.id} style={{ padding: '8px 0', borderBottom: '1px solid #333', fontSize: '14px' }}>
                {loc.name}
                <button 
                  onClick={() => onRemoveLocation(loc.id)}
                  style={{ float: 'right', background: 'transparent', border: 'none', color: '#ff4444', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ marginTop: '30px' }}>
        <h4 style={{marginBottom: 0}}>Starting Point:</h4>
        <input 
          ref={inputRef}
          type="text" 
          value={startAddress}
          onChange={(e) => {
            setStartAddress(e.target.value);
            setExactOrigin(null); // Reset origin if they type manually
          }}
          placeholder="Search for an address..."
          style={{ width: '100%', padding: '10px', marginTop: '10px', borderRadius: '4px', border: '1px solid #444', background: '#333', color: '#fff', boxSizing: 'border-box' }}
        />
        <button 
          className="action-btn"
          style={{ width: '100%', marginTop: '15px', opacity: (tourLocations.length === 0 || !exactOrigin) ? 0.5 : 1, cursor: (tourLocations.length === 0 || !exactOrigin) ? 'not-allowed' : 'pointer' }}
          onClick={handleGenerate}
          disabled={tourLocations.length === 0 || !exactOrigin}
        >
          Generate Optimal Walk
        </button>
      </div>
    </div>
  );
}

export default function MapComponent() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationsList] = useState<Location[]>(locations);
  const [placeData, setPlaceData] = useState<{url: string | null, address: string | null}>({url: null, address: null});
  
  const [tourLocations, setTourLocations] = useState<Location[]>([]);
  const [routeOrigin, setRouteOrigin] = useState<{lat: number, lng: number} | null>(null);
  const [showDirectionsPanel, setShowDirectionsPanel] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setUserLocation({ lat: 40.7580, lng: -73.9855 })
      );
    } else {
      setUserLocation({ lat: 40.7580, lng: -73.9855 });
    }
  }, []);

  const getMarkerIcon = (era: string) => {
    const color = era.includes("Raimi") ? "#b00" : era.includes("Amazing") ? "#0055a4" : "#d4af37";
    const svg = \`<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="14" fill="\${color}" />
      <path d="M 8 12 Q 12 10 14 16 Q 10 18 8 12 Z" fill="white" />
      <path d="M 24 12 Q 20 10 18 16 Q 22 18 24 12 Z" fill="white" />
    </svg>\`;
    return \`data:image/svg+xml;charset=UTF-8,\${encodeURIComponent(svg)}\`;
  };

  const getBadgeClass = (era: string) => {
    if (era.includes("Raimi")) return "badge raimi";
    if (era.includes("Amazing")) return "badge asm";
    return "badge mcu";
  };

  // Add styles dynamically for the directions panel so it fits the dark theme slightly better
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = \`
      #directions-panel {
        font-family: Arial, sans-serif;
      }
      .adp, .adp-directions {
        background-color: #fff;
        color: #333;
        padding: 10px;
      }
      .adp-step {
        border-bottom: 1px solid #eee;
      }
    \`;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); }
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <APIProvider apiKey={MAP_API_KEY}>
        <Map
          defaultCenter={{ lat: 40.730610, lng: -73.935242 }}
          defaultZoom={12}
          styles={mapStyle}
          disableDefaultUI
          restriction={{
            latLngBounds: { north: 40.917, south: 40.477, west: -74.259, east: -73.700 },
            strictBounds: false
          }}
        >
          {locationsList.map(loc => (
            <Marker 
              key={loc.id} 
              position={{ lat: loc.lat, lng: loc.lng }}
              icon={getMarkerIcon(loc.era)}
              onClick={() => {
                setSelectedLocation(loc);
                setShowDirectionsPanel(false); // Hide directions when interacting with markers
              }}
            />
          ))}

          {routeOrigin && tourLocations.length > 0 && (
            <DirectionsAndPath 
               origin={routeOrigin} 
               locations={tourLocations} 
               onRouteReady={setShowDirectionsPanel}
            />
          )}

          {selectedLocation && (
            <PlacePhotoFetcher location={selectedLocation} onPlaceDataFetched={setPlaceData} />
          )}

          <TourSidebar 
            tourLocations={tourLocations} 
            onRemoveLocation={(id) => setTourLocations(tourLocations.filter(l => l.id !== id))}
            onGenerateRoute={(origin) => {
              setRouteOrigin(origin);
              setSelectedLocation(null);
            }}
          />
        </Map>
      </APIProvider>

      {/* Right Side native directions panel */}
      <div 
        id="directions-panel" 
        style={{
          position: 'absolute',
          top: '0',
          right: '0',
          width: '400px',
          height: '100%',
          background: '#fff',
          zIndex: 5,
          overflowY: 'auto',
          display: showDirectionsPanel ? 'block' : 'none',
          boxShadow: '-2px 0 10px rgba(0,0,0,0.5)'
        }}
      ></div>

      {/* Custom Info Window / Bottom Sheet */}
      {selectedLocation && !showDirectionsPanel && (
        <div style={{ position: 'absolute', top: '0', right: '0', zIndex: 10 }}>
          <div className="custom-info-window">
            <button 
              onClick={() => setSelectedLocation(null)}
              style={{ float: 'right', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '16px' }}
            >
              &times;
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#888', marginBottom: '2px' }}>The Movie Scene</div>
                <img src={selectedLocation.movieImage} alt="Movie Scene" style={{ width: '100%', height: 'auto', maxHeight: '200px', objectFit: 'contain', borderRadius: '4px' }} />
              </div>
              <div>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#888', marginBottom: '2px' }}>Real World (Google Maps)</div>
                {placeData.url ? (
                  <img src={placeData.url} alt="Google Maps Place" style={{ width: '100%', height: 'auto', maxHeight: '200px', objectFit: 'contain', borderRadius: '4px' }} />
                ) : (
                  <div style={{ width: '100%', height: '140px', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', borderRadius: '4px' }}>Loading photo...</div>
                )}
                {placeData.address && (
                  <div style={{ fontSize: '12px', color: '#aaa', marginTop: '4px' }}>📍 {placeData.address}</div>
                )}
              </div>
            </div>
            <h3>{selectedLocation.name}</h3>
            <div className="badges">
              <span className={getBadgeClass(selectedLocation.era)}>{selectedLocation.era}</span>
              <span className="badge">{selectedLocation.movie}</span>
            </div>
            <p>{selectedLocation.description}</p>
            <blockquote>"{selectedLocation.quote}"</blockquote>
            
            <button 
              className="action-btn" 
              onClick={() => {
                if (!tourLocations.find(l => l.id === selectedLocation.id)) {
                  setTourLocations([...tourLocations, selectedLocation]);
                }
              }}
            >
              {tourLocations.find(l => l.id === selectedLocation.id) ? "Added to Tour ✓" : "Add to My Tour"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
`

fs.writeFileSync('components/MapComponent.tsx', code);
