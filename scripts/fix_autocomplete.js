const fs = require('fs');

let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Add geocoding lib
code = code.replace(
  /const placesLib = useMapsLibrary\('places'\);/,
  `const placesLib = useMapsLibrary('places');\n  const geocodingLib = useMapsLibrary('geocoding');`
);

// Replace handleGenerate
const oldHandle = /const handleGenerate = \(\) => \{[\s\S]*?\}\s*\};\s*/;
const newHandle = `const handleGenerate = () => {
    if (exactOrigin) {
      setRouteOrigin(exactOrigin);
      setSelectedLocation(null);
    } else if (startAddress && geocodingLib) {
      const geocoder = new geocodingLib.Geocoder();
      geocoder.geocode({ address: startAddress }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
           setRouteOrigin({ lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() });
           setExactOrigin({ lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() });
           setSelectedLocation(null);
        } else {
           alert("SYSTEM ERROR: Could not locate that address. Please try again.");
        }
      });
    }
  };
  `;
code = code.replace(oldHandle, newHandle);

// Replace disabled condition on the button
code = code.replace(
  /disabled=\{tourLocations\.length === 0 \|\| !exactOrigin\}/,
  `disabled={tourLocations.length === 0 || startAddress.trim() === ""}`
);

fs.writeFileSync('components/MapComponent.tsx', code);
