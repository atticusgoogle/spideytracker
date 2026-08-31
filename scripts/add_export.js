const fs = require('fs');

let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Update DirectionsAndPath signature
code = code.replace(
  /function DirectionsAndPath\(\{\s*origin,\s*locations,\s*onRouteReady\s*\}\:\s*\{\s*origin\:\s*\{lat\:\s*number,\s*lng\:\s*number\},\s*locations\:\s*Location\[\],\s*onRouteReady\:\s*\(show\:\s*boolean\)\s*=>\s*void\s*\}\)/m,
  `function DirectionsAndPath({ 
  origin, 
  locations,
  onRouteReady,
  onUrlGenerated
}: { 
  origin: {lat: number, lng: number}, 
  locations: Location[],
  onRouteReady: (show: boolean) => void,
  onUrlGenerated: (url: string) => void
})`
);

// Helper function to build URL string
const routeGeneratorRegex = /directionsService\.route\(request,\s*\(result,\s*status\)\s*=>\s*\{[^]*?onRouteReady\(false\);\n\s*\}\n\s*\}\);/m;

const newRouteGenerator = `directionsService.route(request, (result, status) => {
      const buildUrl = (res, mode) => {
        const order = res.routes[0].waypoint_order;
        const waypointsList = locations.slice(0, -1);
        const optimizedWaypoints = order.map(i => \`\${waypointsList[i].lat},\${waypointsList[i].lng}\`).join('|');
        const dest = locations[locations.length - 1];
        let url = \`https://www.google.com/maps/dir/?api=1&origin=\${origin.lat},\${origin.lng}&destination=\${dest.lat},\${dest.lng}&travelmode=\${mode}\`;
        if (optimizedWaypoints) {
           url += \`&waypoints=\${optimizedWaypoints}\`;
        }
        return url;
      };

      if (status === google.maps.DirectionsStatus.OK && result) {
        setPathCoordinates(result.routes[0].overview_path);
        directionsRenderer.setDirections(result);
        onUrlGenerated(buildUrl(result, 'walking'));
        onRouteReady(true);
      } else if (status === 'ZERO_RESULTS') {
        request.travelMode = google.maps.TravelMode.DRIVING;
        directionsService.route(request, (result2, status2) => {
          if (status2 === google.maps.DirectionsStatus.OK && result2) {
             setPathCoordinates(result2.routes[0].overview_path);
             directionsRenderer.setDirections(result2);
             onUrlGenerated(buildUrl(result2, 'driving'));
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
    });`;

code = code.replace(routeGeneratorRegex, newRouteGenerator);

// Add googleMapsUrl state
code = code.replace(
  /const \[showDirectionsPanel,\s*setShowDirectionsPanel\]\s*=\s*useState\(false\);/,
  `const [showDirectionsPanel, setShowDirectionsPanel] = useState(false);\n  const [googleMapsUrl, setGoogleMapsUrl] = useState("");`
);

// Update DirectionsAndPath jsx
code = code.replace(
  /<DirectionsAndPath\s*origin=\{routeOrigin\}\s*locations=\{tourLocations\}\s*onRouteReady=\{setShowDirectionsPanel\}\s*\/>/m,
  `<DirectionsAndPath 
               origin={routeOrigin} 
               locations={tourLocations} 
               onRouteReady={setShowDirectionsPanel}
               onUrlGenerated={setGoogleMapsUrl}
            />`
);

// Update directions panel UI wrapper
const directionsPanelRegex = /\{\/\*\s*Right Side native directions panel\s*\*\/\}\s*<div\s*id="directions-panel"[\s\S]*?><\/div>/m;
const newDirectionsPanel = `{/* Right Side native directions panel */}
      <div 
        style={{
          position: 'absolute',
          top: '0',
          right: '0',
          width: '400px',
          height: '100%',
          background: '#fff',
          zIndex: 5,
          overflowY: 'hidden',
          display: showDirectionsPanel ? 'flex' : 'none',
          flexDirection: 'column',
          boxShadow: '-2px 0 10px rgba(0,0,0,0.5)'
        }}
      >
        {googleMapsUrl && (
          <div style={{ padding: '20px', background: '#f8f9fa', borderBottom: '1px solid #ddd' }}>
            <a 
              href={googleMapsUrl} 
              target="_blank" 
              rel="noreferrer"
              style={{
                display: 'block',
                textAlign: 'center',
                padding: '14px',
                background: '#1a73e8',
                color: '#fff',
                textDecoration: 'none',
                fontWeight: 'bold',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            >
              📱 Open in Google Maps App
            </a>
            <p style={{ fontSize: '13px', color: '#555', marginTop: '12px', textAlign: 'center', marginBottom: 0 }}>
              Send this route to your phone for live GPS tracking and voice navigation!
            </p>
          </div>
        )}
        <div id="directions-panel" style={{ flex: 1, overflowY: 'auto' }}></div>
      </div>`;

code = code.replace(directionsPanelRegex, newDirectionsPanel);

fs.writeFileSync('components/MapComponent.tsx', code);
