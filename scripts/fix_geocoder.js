const fs = require('fs');
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// 1. Fix the Geocoder and autocomplete logic
code = code.replace(
  /const geocodingLib = useMapsLibrary\('geocoding'\);\n/,
  ''
);

const oldHandleRegex = /const handleGenerate = \(\) => \{[\s\S]*?\}\s*\};\s*/;
const newHandle = `const handleGenerate = () => {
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
             setExactOrigin({ lat: loc.lat(), lng: loc.lng() });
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
  `;
code = code.replace(oldHandleRegex, newHandle);

// 2. Add the address back to the Info Window
const satelliteRegex = /ESTABLISHING UPLINK\.\.\.<\/div>\n\s*\)\}\n\s*<\/div>/;
const satelliteReplacement = `ESTABLISHING UPLINK...</div>
                )}
              </div>
              {placeData.address && (
                <div style={{ fontSize: '11px', color: '#00E5FF', letterSpacing: '1px', marginTop: '-5px', textAlign: 'right' }}>
                  // {placeData.address.toUpperCase()}
                </div>
              )}`;
code = code.replace(satelliteRegex, satelliteReplacement);

fs.writeFileSync('components/MapComponent.tsx', code);
