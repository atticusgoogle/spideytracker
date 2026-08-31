const fs = require('fs');
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

code = code.replace(/\{selectedLocation && \(\s*\)\}/, "");

fs.writeFileSync('components/MapComponent.tsx', code);
