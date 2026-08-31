const fs = require('fs');
const https = require('https');
require('dotenv').config({ path: '.env.local' });

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const locationsToFix = [
  { id: 'new-4', lat: 40.7103386, lng: -73.8550753 },    // Aunt May's House
  { id: 'raimi-5', lat: 40.7218009, lng: -73.99225419999999 }, // Peter Parker's Apartment
  { id: 'mcu-4', lat: 40.7515203, lng: -73.99393289999999 },   // Penn Station
  { id: 'asm-2', lat: 40.7827303, lng: -73.97264679999999 }    // Gwen Stacy's Apartment
];

function downloadStreetView(loc) {
  const url = `https://maps.googleapis.com/maps/api/streetview?size=600x400&location=${loc.lat},${loc.lng}&key=${API_KEY}`;
  const dest = `public/images/places/${loc.id}.jpg`;
  
  return new Promise((resolve) => {
    https.get(url, (res) => {
      if (res.statusCode === 200) {
        const file = fs.createWriteStream(dest);
        res.pipe(file);
        file.on('finish', () => { file.close(); console.log(`Downloaded ${loc.id}`); resolve(true); });
      } else {
        console.error(`Failed ${loc.id} with status ${res.statusCode}`);
        resolve(false);
      }
    }).on('error', (e) => {
      console.error(e);
      resolve(false);
    });
  });
}

async function run() {
  for (const loc of locationsToFix) {
    await downloadStreetView(loc);
  }
}

run();
