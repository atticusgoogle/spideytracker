const fs = require('fs');
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Replace the placeData state
code = code.replace(/const \[placeData, setPlaceData\] = useState[\s\S]*?\n/, "");

// Remove the PlacePhotoFetcher component call
code = code.replace(/<PlacePhotoFetcher location=\{selectedLocation\} onPlaceDataFetched=\{setPlaceData\} \/>/g, "");

// Update the img rendering for LIVE SATELLITE
const oldImg = /{placeData\.url \? \([\s\S]*?\) : \([\s\S]*?ESTABLISHING UPLINK\.\.\.<\/div>\s*\)}/;
const newImg = `<img src={selectedLocation.satelliteImage} alt="Live Satellite" style={{ width: '100%', height: 'auto', display: 'block' }} />`;

code = code.replace(oldImg, newImg);

// Remove the address display since we don't fetch formatted address anymore (it's already handled by coordinates anyway)
const oldAddress = /{placeData\.address && \([\s\S]*?<\/div>\s*\)}/;
code = code.replace(oldAddress, "");

fs.writeFileSync('components/MapComponent.tsx', code);
