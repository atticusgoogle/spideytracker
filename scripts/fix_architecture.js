const fs = require('fs');

const code = `
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, Marker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { locations, Location } from '../data/locations';

const MAP_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

const mapStyle = [
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { elementType: "geometry", stylers: [{ color: "#050A1F" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#050A1F" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4A5568" }] },
  { featureType: "administrative", elementType: "labels.text.fill", stylers: [{ color: "#718096" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#0F172A" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1E293B" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#475569" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#172554" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1E3A8A" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#020617" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#334155" }] }
];

function DirectionsAndPath({ 
  origin, 
  locations,
  onRouteReady,
  onUrlGenerated,
  onDirectionsFetched
}: { 
  origin: {lat: number, lng: number}, 
  locations: Location[],
  onRouteReady: (show: boolean) => void,
  onUrlGenerated: (url: string) => void,
  onDirectionsFetched: (legs: any[]) => void
}) {
  const map = useMap();
  const routesLibrary = useMapsLibrary('routes');
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [pathCoordinates, setPathCoordinates] = useState<google.maps.LatLng[]>([]);
  const [poly, setPoly] = useState<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!routesLibrary || !map) return;
    setDirectionsService(new routesLibrary.DirectionsService());
  }, [routesLibrary, map]);

  useEffect(() => {
    if (!directionsService || locations.length === 0) {
      setPathCoordinates([]);
      onRouteReady(false);
      onDirectionsFetched([]);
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

    const handleSuccess = (res: google.maps.DirectionsResult, mode: string) => {
      setPathCoordinates(res.routes[0].overview_path);
      onDirectionsFetched(res.routes[0].legs);
      
      const order = res.routes[0].waypoint_order;
      const waypointsList = locations.slice(0, -1);
      const optimizedWaypoints = order.map(i => \`\${waypointsList[i].lat},\${waypointsList[i].lng}\`).join('|');
      let url = \`https://www.google.com/maps/dir/?api=1&origin=\${origin.lat},\${origin.lng}&destination=\${destination.lat},\${destination.lng}&travelmode=\${mode}\`;
      if (optimizedWaypoints) url += \`&waypoints=\${optimizedWaypoints}\`;
      
      onUrlGenerated(url);
      onRouteReady(true);
    };

    directionsService.route(request, (result, status) => {
      if (status === google.maps.DirectionsStatus.OK && result) {
        handleSuccess(result, 'walking');
      } else if (status === 'ZERO_RESULTS') {
        request.travelMode = google.maps.TravelMode.DRIVING;
        directionsService.route(request, (result2, status2) => {
          if (status2 === google.maps.DirectionsStatus.OK && result2) {
             handleSuccess(result2, 'driving');
          } else {
             alert("Google Maps could not calculate a route between these locations.");
             onRouteReady(false);
          }
        });
      } else {
        alert("Route generation failed: " + status);
        onRouteReady(false);
      }
    });

  }, [directionsService, locations, origin]);

  useEffect(() => {
    if (!map || pathCoordinates.length === 0) {
      if (poly) poly.setMap(null);
      return;
    }

    if (poly) poly.setMap(null);

    const webNodeSymbol = {
      path: 'M -1,0 A 1,1 0 0,0 1,0 A 1,1 0 0,0 -1,0 Z',
      strokeColor: '#00E5FF',
      fillColor: '#00E5FF',
      fillOpacity: 1,
      scale: 2
    };

    const spiderSymbol = {
      path: 'M 0,-2 L 1,-3 L 2,-1 L 1,0 L 2,1 L 1,3 L 0,2 L -1,3 L -2,1 L -1,0 L -2,-1 L -1,-3 Z', 
      strokeColor: '#F0131E',
      fillColor: '#F0131E',
      fillOpacity: 1,
      strokeWeight: 1,
      scale: 3
    };

    const polyline = new google.maps.Polyline({
      path: pathCoordinates,
      strokeColor: '#00E5FF',
      strokeOpacity: 0.8,
      strokeWeight: 3,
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
        const { Place } = placesLibrary as google.maps.PlacesLibrary;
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
  onGenerateRoute: (origin: {lat: number, lng: number} | null, address: string) => void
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
           const lat = place.geometry.location.lat();
           const lng = place.geometry.location.lng();
           setStartAddress(place.formatted_address || place.name || "");
           setExactOrigin({ lat, lng });
           
           // Optional: You can choose to automatically trigger the route gen when they click a dropdown item
           // onGenerateRoute({ lat, lng }, place.formatted_address || place.name || "");
       }
    });
  }, [placesLib]);

  return (
    <div className="tracker-panel chamfered" style={{ position: 'absolute', top: '20px', left: '20px', width: '340px', bottom: '20px', zIndex: 10 }}>
        <div className="tracker-header">Sightings Log</div>
        <div className="tracker-content">
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '10px', color: '#00E5FF', letterSpacing: '1px', marginBottom: '8px' }}>// TARGET COORDINATES</div>
            {tourLocations.length === 0 ? (
              <p style={{ color: '#475569', fontSize: '12px' }}>NO SIGHTINGS LOGGED. SELECT PINS TO BEGIN TRACKING.</p>
            ) : (
              tourLocations.map(loc => (
                <div key={loc.id} className="sighting-item">
                  <div>
                    <div className="name">{loc.name.toUpperCase()}</div>
                    <div style={{ fontSize: '10px', color: '#9CA3AF' }}>LAT: {loc.lat.toFixed(4)} / LNG: {loc.lng.toFixed(4)}</div>
                  </div>
                  <button 
                    onClick={() => onRemoveLocation(loc.id)}
                    style={{ background: 'transparent', border: 'none', color: '#F0131E', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}
                  >✕</button>
                </div>
              ))
            )}
          </div>

          <div style={{ marginTop: 'auto' }}>
            <div style={{ fontSize: '10px', color: '#00E5FF', letterSpacing: '1px', marginBottom: '8px' }}>// ORIGIN OVERRIDE</div>
            <div style={{ position: 'relative' }}>
              <input 
                ref={inputRef}
                className="tracker-input"
                type="text" 
                value={startAddress}
                onChange={(e) => {
                  setStartAddress(e.target.value);
                  setExactOrigin(null);
                }}
                placeholder="ENTER STARTING POINT..."
              />
            </div>
            <button 
              className="tracker-btn"
              onClick={() => onGenerateRoute(exactOrigin, startAddress)}
              disabled={tourLocations.length === 0 || startAddress.trim() === ""}
            >
              [ INITIATE TRACKING SEQUENCE ]
            </button>
          </div>
        </div>
      </div>
  );
}

export default function MapComponent() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [locationsList] = useState<Location[]>(locations);
  const [placeData, setPlaceData] = useState<{url: string | null, address: string | null}>({url: null, address: null});
  
  const [tourLocations, setTourLocations] = useState<Location[]>([]);
  const [routeOrigin, setRouteOrigin] = useState<{lat: number, lng: number} | null>(null);
  
  const [showDirectionsPanel, setShowDirectionsPanel] = useState(false);
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [directionsLegs, setDirectionsLegs] = useState<any[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(true);

  const handleGenerateRoute = (exactOrigin: {lat: number, lng: number} | null, startAddress: string) => {
    if (exactOrigin) {
      setRouteOrigin(exactOrigin);
      setSelectedLocation(null);
    } else if (startAddress) {
      if (window.google && window.google.maps) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address: startAddress }, (results, status) => {
          if (status === 'OK' && results && results[0]) {
             const loc = results[0].geometry.location;
             setRouteOrigin({ lat: loc.lat(), lng: loc.lng() });
             setSelectedLocation(null);
          } else {
             alert("SYSTEM ERROR: Could not locate that address. Please try again.");
          }
        });
      } else {
        alert("Maps API not loaded yet.");
      }
    }
  };

  const getMarkerIcon = (era: string) => {
    const color = era.includes("Raimi") ? "#F0131E" : era.includes("Amazing") ? "#00E5FF" : "#d4af37";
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
                setShowDirectionsPanel(false);
              }}
            />
          ))}

          {routeOrigin && tourLocations.length > 0 && (
            <DirectionsAndPath 
               origin={routeOrigin} 
               locations={tourLocations} 
               onRouteReady={setShowDirectionsPanel}
               onUrlGenerated={setGoogleMapsUrl}
               onDirectionsFetched={setDirectionsLegs}
            />
          )}

          {selectedLocation && (
            <PlacePhotoFetcher location={selectedLocation} onPlaceDataFetched={setPlaceData} />
          )}
          
          <TourSidebar 
            tourLocations={tourLocations}
            onRemoveLocation={(id) => setTourLocations(tourLocations.filter(l => l.id !== id))}
            onGenerateRoute={handleGenerateRoute}
          />
        </Map>
      </APIProvider>

      {/* CUSTOM INFO WINDOW */}
      {selectedLocation && !showDirectionsPanel && (
        <div className="tracker-panel chamfered" style={{ position: 'absolute', top: '20px', right: '20px', width: '380px', maxHeight: 'calc(100vh - 40px)', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
          <div className="tracker-header" style={{ background: 'rgba(0, 229, 255, 0.2)', color: '#00E5FF', borderBottom: '2px solid #00E5FF' }}>
            LOCATION DATA
            <button onClick={() => setSelectedLocation(null)} style={{ background: 'transparent', border: 'none', color: '#00E5FF', cursor: 'pointer', fontSize: '16px' }}>✕</button>
          </div>
          <div className="tracker-content">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
              <div style={{ position: 'relative', border: '1px solid #00E5FF', padding: '2px' }}>
                <div style={{ position: 'absolute', top: '5px', left: '5px', background: 'rgba(0,0,0,0.8)', color: '#00E5FF', fontSize: '9px', padding: '2px 4px', letterSpacing: '1px' }}>ARCHIVE FOOTAGE</div>
                <img src={selectedLocation.movieImage} alt="Movie Scene" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
              <div style={{ position: 'relative', border: '1px solid rgba(255,255,255,0.2)', padding: '2px' }}>
                <div style={{ position: 'absolute', top: '5px', left: '5px', background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: '9px', padding: '2px 4px', letterSpacing: '1px' }}>LIVE SATELLITE</div>
                {placeData.url ? (
                  <img src={placeData.url} alt="Google Maps Place" style={{ width: '100%', height: 'auto', display: 'block' }} />
                ) : (
                  <div style={{ width: '100%', height: '140px', background: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: '10px', letterSpacing: '2px' }}>ESTABLISHING UPLINK...</div>
                )}
              </div>
              {placeData.address && (
                <div style={{ fontSize: '11px', color: '#00E5FF', letterSpacing: '1px', marginTop: '-5px', textAlign: 'right' }}>
                  // {placeData.address.toUpperCase()}
                </div>
              )}
            </div>
            <h3 style={{ margin: '0 0 10px 0', color: '#fff', fontSize: '18px', textTransform: 'uppercase', letterSpacing: '1px' }}>{selectedLocation.name}</h3>
            <div className="badges">
              <span className={getBadgeClass(selectedLocation.era)}>{selectedLocation.era}</span>
              <span className="badge" style={{ background: '#334155', color: '#fff' }}>{selectedLocation.movie}</span>
            </div>
            <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#cbd5e1' }}>{selectedLocation.description}</p>
            <blockquote style={{ borderLeft: '2px solid #F0131E', margin: '20px 0', paddingLeft: '15px', fontStyle: 'italic', color: '#94a3b8', fontSize: '13px' }}>"{selectedLocation.quote}"</blockquote>
            
            <button 
              className={\`tracker-btn \${tourLocations.find(l => l.id === selectedLocation.id) ? 'danger' : ''}\`}
              onClick={() => {
                if (!tourLocations.find(l => l.id === selectedLocation.id)) {
                  setTourLocations([...tourLocations, selectedLocation]);
                }
              }}
            >
              {tourLocations.find(l => l.id === selectedLocation.id) ? "[ TARGET ACQUIRED ]" : "[ LOG SIGHTING ]"}
            </button>
          </div>
        </div>
      )}

      {/* CUSTOM DIRECTIONS MANIFEST */}
      {showDirectionsPanel && (
        <div className="tracker-panel chamfered" style={{ position: 'absolute', top: '20px', right: '20px', width: '380px', bottom: '20px', zIndex: 10 }}>
          <div className="tracker-header">
            TRACKING MANIFEST
            <button onClick={() => setShowDirectionsPanel(false)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '16px' }}>✕</button>
          </div>
          
          {googleMapsUrl && (
            <div style={{ padding: '15px', borderBottom: '1px solid rgba(240, 19, 30, 0.3)', background: 'rgba(240, 19, 30, 0.05)' }}>
              <a 
                href={googleMapsUrl} 
                target="_blank" 
                rel="noreferrer"
                className="tracker-btn primary"
                style={{ display: 'block', textAlign: 'center', textDecoration: 'none', boxSizing: 'border-box', marginTop: '0' }}
              >
                [ EXPORT TO MOBILE NAV ]
              </a>
            </div>
          )}

          <div className="tracker-content">
            {directionsLegs.map((leg, legIndex) => (
              <div key={legIndex} style={{ marginBottom: '30px' }}>
                <div style={{ fontSize: '11px', color: '#00E5FF', borderBottom: '1px solid rgba(0, 229, 255, 0.2)', paddingBottom: '5px', marginBottom: '15px', letterSpacing: '1px' }}>
                  LEG 0{legIndex + 1} // {leg.distance?.text} ({leg.duration?.text})
                </div>
                {leg.steps.map((step: any, stepIndex: number) => (
                  <div key={stepIndex} className="dir-step">
                    <div className="step-num">{String(stepIndex + 1).padStart(2, '0')}</div>
                    <div dangerouslySetInnerHTML={{ __html: step.instructions }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* ONBOARDING MODAL */}
      {showOnboarding && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(8px)'
        }}>
          <div className="tracker-panel chamfered" style={{ width: '500px', maxWidth: '90%', border: '1px solid rgba(240, 19, 30, 0.4)' }}>
            <div className="tracker-header" style={{ background: 'rgba(240, 19, 30, 0.9)' }}>
              SYSTEM INITIALIZATION
            </div>
            <div className="tracker-content" style={{ padding: '30px' }}>
              <h2 style={{ color: '#F0131E', marginTop: 0, letterSpacing: '2px', textTransform: 'uppercase', fontSize: '20px' }}>
                Welcome to Spidey Tracker
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>
                This encrypted terminal allows you to log historical Spider-Man sightings and construct an optimal navigation manifest.
              </p>
              
              <div style={{ marginTop: '25px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ borderLeft: '2px solid #00E5FF', paddingLeft: '15px', background: 'rgba(0, 229, 255, 0.05)', padding: '10px 10px 10px 15px' }}>
                  <strong style={{ color: '#00E5FF', fontSize: '13px', letterSpacing: '1px' }}>1. INVESTIGATE PINS</strong>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Click any location on the global map to view archive footage and satellite data.</div>
                </div>
                
                <div style={{ borderLeft: '2px solid #00E5FF', paddingLeft: '15px', background: 'rgba(0, 229, 255, 0.05)', padding: '10px 10px 10px 15px' }}>
                  <strong style={{ color: '#00E5FF', fontSize: '13px', letterSpacing: '1px' }}>2. LOG SIGHTINGS</strong>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Add points of interest to your Tracking Manifest to build your route.</div>
                </div>
                
                <div style={{ borderLeft: '2px solid #00E5FF', paddingLeft: '15px', background: 'rgba(0, 229, 255, 0.05)', padding: '10px 10px 10px 15px' }}>
                  <strong style={{ color: '#00E5FF', fontSize: '13px', letterSpacing: '1px' }}>3. INITIATE TRACKING</strong>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Enter your current location in the sidebar to generate an optimal walking route, exportable directly to your mobile device.</div>
                </div>
              </div>
              
              <button 
                className="tracker-btn primary"
                onClick={() => setShowOnboarding(false)}
                style={{ marginTop: '30px', fontSize: '14px' }}
              >
                [ ACKNOWLEDGE & START ]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
`;

fs.writeFileSync('components/MapComponent.tsx', code);
