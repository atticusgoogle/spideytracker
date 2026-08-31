const fs = require('fs');
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Replace imports
code = code.replace(/import \{ APIProvider, Map, AdvancedMarker, useMap, useMapsLibrary \} from '@vis.gl\/react-google-maps';/, 
  "import { APIProvider, Map, Marker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';");

// Replace getMarkerColor with getMarkerIcon
const getMarkerColorRegex = /const getMarkerColor = \(era: string\) => \{[^]*?return "#d4af37";\n  \};/m;
const getMarkerIcon = `const getMarkerIcon = (era: string) => {
    const color = era.includes("Raimi") ? "#b00" : era.includes("Amazing") ? "#0055a4" : "#d4af37";
    const svg = \`<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="14" fill="\${color}" />
      <path d="M 8 12 Q 12 10 14 16 Q 10 18 8 12 Z" fill="white" />
      <path d="M 24 12 Q 20 10 18 16 Q 22 18 24 12 Z" fill="white" />
    </svg>\`;
    return \`data:image/svg+xml;charset=UTF-8,\${encodeURIComponent(svg)}\`;
  };`;

code = code.replace(getMarkerColorRegex, getMarkerIcon);

// Replace AdvancedMarker jsx with Marker jsx
const advancedMarkerRegex = /<AdvancedMarker\s+key=\{loc\.id\}\s+position=\{\{\s*lat:\s*loc\.lat,\s*lng:\s*loc\.lng\s*\}\}\s+onClick=\{\(\) => setSelectedLocation\(loc\)\}\s*>\s*<svg width="32" height="32" viewBox="0 0 32 32">\s*\{\/\* Custom Spidey Mask Marker \*\/\}\s*<circle cx="16" cy="16" r="14" fill=\{getMarkerColor\(loc\.era\)\} \/>\s*<path d="M 8 12 Q 12 10 14 16 Q 10 18 8 12 Z" fill="white" \/>\s*<path d="M 24 12 Q 20 10 18 16 Q 22 18 24 12 Z" fill="white" \/>\s*<\/svg>\s*<\/AdvancedMarker>/g;

code = code.replace(advancedMarkerRegex, `<Marker 
              key={loc.id} 
              position={{ lat: loc.lat, lng: loc.lng }}
              icon={getMarkerIcon(loc.era)}
              onClick={() => setSelectedLocation(loc)}
            />`);

fs.writeFileSync('components/MapComponent.tsx', code);
