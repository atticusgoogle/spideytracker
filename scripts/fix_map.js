const fs = require('fs');

// 1. Fix globals.css for pac-container
let css = fs.readFileSync('app/globals.css', 'utf8');
if (!css.includes('.pac-container')) {
  css += `
/* Places Autocomplete Styles */
.pac-container {
  z-index: 99999 !important;
  background-color: #050A1F !important;
  border: 1px solid #00E5FF !important;
  font-family: 'Google Sans', sans-serif !important;
}
.pac-item {
  color: #E2E8F0 !important;
  border-top: 1px solid rgba(0, 229, 255, 0.1) !important;
}
.pac-item:hover {
  background-color: rgba(0, 229, 255, 0.2) !important;
}
.pac-item-query {
  color: #00E5FF !important;
}
.pac-matched {
  color: #F0131E !important;
}
`;
  fs.writeFileSync('app/globals.css', css);
}

// 2. Fix MapComponent.tsx
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Fix map clutter (hide POIs)
code = code.replace(
  /const mapStyle = \[/,
  `const mapStyle = [
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },`
);

// Fix Spider-Man mask icon
const oldIconRegex = /const getMarkerIcon = \(era: string\) => \{[\s\S]*?return \`data:image\/svg\+xml;charset=UTF-8,\$\{encodeURIComponent\(svg\)\}\`;\n  \};/;
const newIconCode = `const getMarkerIcon = (era: string) => {
    const color = era.includes("Raimi") ? "#F0131E" : era.includes("Amazing") ? "#00E5FF" : "#d4af37";
    const svg = \`<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="14" fill="\${color}" />
      <path d="M 8 12 Q 12 10 14 16 Q 10 18 8 12 Z" fill="white" />
      <path d="M 24 12 Q 20 10 18 16 Q 22 18 24 12 Z" fill="white" />
    </svg>\`;
    return \`data:image/svg+xml;charset=UTF-8,\${encodeURIComponent(svg)}\`;
  };`;
code = code.replace(oldIconRegex, newIconCode);

// Fix Custom Info Window scrolling (add maxHeight and flex limits)
code = code.replace(
  /style=\{\{\s*position:\s*'absolute',\s*top:\s*'20px',\s*right:\s*'20px',\s*width:\s*'380px',\s*zIndex:\s*10\s*\}\}/,
  `style={{ position: 'absolute', top: '20px', right: '20px', width: '380px', maxHeight: 'calc(100vh - 40px)', zIndex: 10, display: 'flex', flexDirection: 'column' }}`
);

fs.writeFileSync('components/MapComponent.tsx', code);
