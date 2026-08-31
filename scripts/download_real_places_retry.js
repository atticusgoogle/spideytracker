const fs = require('fs');
const path = require('path');
const https = require('https');

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const locationsCode = fs.readFileSync('data/locations.ts', 'utf8');
const arrayStr = locationsCode.substring(locationsCode.indexOf('['), locationsCode.lastIndexOf(']') + 1);
const locations = eval(arrayStr);

const dir = 'public/images/places';

async function searchPlace(searchQuery) {
  const data = JSON.stringify({ textQuery: searchQuery });
  const options = {
    hostname: 'places.googleapis.com',
    path: '/v1/places:searchText',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': 'places.photos',
      'Content-Length': data.length
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (json.places && json.places[0] && json.places[0].photos && json.places[0].photos[0]) {
            resolve(json.places[0].photos[0].name);
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    });
    req.on('error', () => resolve(null));
    req.write(data);
    req.end();
  });
}

async function downloadPhoto(photoName, dest) {
  const url = "https://places.googleapis.com/v1/" + photoName + "/media?maxHeightPx=400&maxWidthPx=400&key=" + API_KEY;
  
  return new Promise((resolve) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
         https.get(res.headers.location, (res2) => {
           const file = fs.createWriteStream(dest);
           res2.pipe(file);
           file.on('finish', () => { file.close(); resolve(true); });
         }).on('error', () => resolve(false));
         return;
      }
      if (res.statusCode !== 200) {
         resolve(false);
         return;
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(true); });
    }).on('error', () => resolve(false));
  });
}

async function run() {
  for (const loc of locations) {
    // Only try to find ones that we might have missed or fell back to satellite for
    // Let's just blindly re-download for EVERY location using the NAME instead of the address.
    const queriesToTry = [
      loc.name + ", New York City",
      loc.name,
      loc.searchQuery
    ];

    let photoName = null;
    for (const q of queriesToTry) {
      if (!q) continue;
      console.log("Searching: " + q);
      photoName = await searchPlace(q);
      if (photoName) break;
      await new Promise(r => setTimeout(r, 200));
    }
    
    if (photoName) {
      const dest = path.join(dir, loc.id + '.jpg');
      console.log("Downloading photo for: " + loc.id);
      await downloadPhoto(photoName, dest);
    } else {
      console.log("Still no photo found for: " + loc.id);
    }
    await new Promise(r => setTimeout(r, 200));
  }
  console.log("All done.");
}

run();
