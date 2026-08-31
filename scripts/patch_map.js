const fs = require('fs');
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Replace DirectionsAndPath
code = code.replace(
  /function DirectionsAndPath\(\{[^]*?return null;\n\}/m,
  `function DirectionsAndPath({ origin, locations }: { origin: {lat: number, lng: number}, locations: Location[] }) {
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
      return;
    }

    const waypoints = locations.slice(0, -1).map(loc => ({
      location: new google.maps.LatLng(loc.lat, loc.lng),
      stopover: true
    }));
    const destination = locations[locations.length - 1];

    directionsService.route({
      origin: new google.maps.LatLng(origin.lat, origin.lng),
      destination: new google.maps.LatLng(destination.lat, destination.lng),
      waypoints: waypoints,
      optimizeWaypoints: true,
      travelMode: google.maps.TravelMode.WALKING
    }, (result, status) => {
      if (status === google.maps.DirectionsStatus.OK && result) {
        const route = result.routes[0];
        const path = route.overview_path;
        setPathCoordinates(path);
      }
    });

  }, [directionsService, locations, origin]);

  useEffect(() => {
    if (!map || pathCoordinates.length === 0) {
      if (poly) poly.setMap(null);
      return;
    }

    if (poly) poly.setMap(null);

    // Web node symbol
    const webNodeSymbol = {
      path: 'M -1,0 A 1,1 0 0,0 1,0 A 1,1 0 0,0 -1,0 Z',
      strokeColor: '#e2e8f0',
      fillColor: '#e2e8f0',
      fillOpacity: 1,
      scale: 2
    };

    // Spider-Man crawling symbol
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
        {
          icon: webNodeSymbol,
          offset: '0',
          repeat: '20px'
        },
        {
          icon: spiderSymbol,
          offset: '0%'
        }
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
}`
);

// Add TourSidebar
const sidebarCode = `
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
  const geocodingLib = useMapsLibrary('geocoding');
  
  const handleGenerate = () => {
    if (!geocodingLib || !startAddress) return;
    const geocoder = new geocodingLib.Geocoder();
    geocoder.geocode({ address: startAddress }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const loc = results[0].geometry.location;
        onGenerateRoute({ lat: loc.lat(), lng: loc.lng() });
      } else {
        alert("Could not find that address. Please try another starting point.");
      }
    });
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
          type="text" 
          value={startAddress}
          onChange={(e) => setStartAddress(e.target.value)}
          placeholder="Enter starting address..."
          style={{ width: '100%', padding: '10px', marginTop: '10px', borderRadius: '4px', border: '1px solid #444', background: '#333', color: '#fff', boxSizing: 'border-box' }}
        />
        <button 
          className="action-btn"
          style={{ width: '100%', marginTop: '15px', opacity: (tourLocations.length === 0 || !startAddress) ? 0.5 : 1, cursor: (tourLocations.length === 0 || !startAddress) ? 'not-allowed' : 'pointer' }}
          onClick={handleGenerate}
          disabled={tourLocations.length === 0 || !startAddress}
        >
          Generate Optimal Walk
        </button>
      </div>
    </div>
  );
}

export default function MapComponent() {`;

code = code.replace(/export default function MapComponent\(\) \{/, sidebarCode);

// Add state to MapComponent
code = code.replace(
  /const \[placeData.*?;\n/,
  `const [placeData, setPlaceData] = useState<{url: string | null, address: string | null}>({url: null, address: null});
  const [tourLocations, setTourLocations] = useState<Location[]>([]);
  const [routeOrigin, setRouteOrigin] = useState<{lat: number, lng: number} | null>(null);\n`
);

// Replace DirectionsAndPath render
code = code.replace(
  /\{userLocation && \(\s*<DirectionsAndPath userLoc=\{userLocation\} activeLocations=\{locationsList\} \/>\s*\)\}/,
  `{routeOrigin && tourLocations.length > 0 && (
            <DirectionsAndPath origin={routeOrigin} locations={tourLocations} />
          )}`
);

// Add TourSidebar render
code = code.replace(
  /\{selectedLocation && \(\s*<PlacePhotoFetcher location=\{selectedLocation\} onPlaceDataFetched=\{setPlaceData\} \/>\s*\)\}/,
  `{selectedLocation && (
            <PlacePhotoFetcher location={selectedLocation} onPlaceDataFetched={setPlaceData} />
          )}

          <TourSidebar 
            tourLocations={tourLocations} 
            onRemoveLocation={(id) => setTourLocations(tourLocations.filter(l => l.id !== id))}
            onGenerateRoute={setRouteOrigin}
          />`
);

// Replace "Add to My Tour" button logic
code = code.replace(
  /<button className="action-btn" onClick=\{\(\) => alert\("Added to tour!"\)\}>\s*Add to My Tour\s*<\/button>/,
  `<button 
              className="action-btn" 
              onClick={() => {
                if (!tourLocations.find(l => l.id === selectedLocation.id)) {
                  setTourLocations([...tourLocations, selectedLocation]);
                }
              }}
            >
              {tourLocations.find(l => l.id === selectedLocation.id) ? "Added to Tour ✓" : "Add to My Tour"}
            </button>`
);

fs.writeFileSync('components/MapComponent.tsx', code);
