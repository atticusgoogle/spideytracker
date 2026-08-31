const fs = require('fs');
const path = require('path');
const https = require('https');

const locationsCode = fs.readFileSync('data/locations.ts', 'utf8');
const arrayStr = locationsCode.substring(locationsCode.indexOf('['), locationsCode.lastIndexOf(']') + 1);
const locations = eval(arrayStr);

console.log("Found " + locations.length + " locations");

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
if (!API_KEY) {
  console.error("No API key found in process.env");
  process.exit(1);
}

const dir = 'public/images/satellite';
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

async function downloadAll() {
  for (const loc of locations) {
    const url = "https://maps.googleapis.com/maps/api/staticmap?center=" + loc.lat + "," + loc.lng + "&zoom=19&size=400x200&maptype=satellite&key=" + API_KEY;
    const dest = path.join(dir, loc.id + '.jpg');
    
    console.log("Downloading " + loc.name + " (" + loc.id + ")...");
    await new Promise((resolve, reject) => {
      https.get(url, (res) => {
        if (res.statusCode !== 200) {
           console.error("Failed to download " + loc.id + ": " + res.statusCode);
           resolve();
           return;
        }
        const file = fs.createWriteStream(dest);
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }).on('error', (err) => {
        console.error("Error on " + loc.id, err);
        resolve();
      });
    });
    // Sleep to avoid rate limits
    await new Promise(r => setTimeout(r, 200));
  }
  console.log("All downloaded.");
}

downloadAll();
