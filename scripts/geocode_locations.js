const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const locations = [
  { id: "raimi-1", query: "535 W 116th St, New York, NY 10027" },
  { id: "raimi-2", query: "476 5th Ave, New York, NY 10018" },
  { id: "raimi-3", query: "175 5th Ave, New York, NY 10010" },
  { id: "raimi-4", query: "233 Bleecker St, New York, NY 10014" },
  { id: "raimi-5", query: "187 Chrystie St, New York, NY 10002" },
  { id: "asm-1", query: "300 W 57th St, New York, NY 10019" },
  { id: "asm-2", query: "15 W 81st St, New York, NY 10024" },
  { id: "asm-3", query: "Delancey St & Clinton St, New York, NY 10002" },
  { id: "asm-4", query: "Brooklyn Bridge, New York, NY 10038" },
  { id: "asm-5", query: "14th St to 17th St, New York, NY 10003" }, // Union Square
  { id: "mcu-1", query: "4 South St, New York, NY 10004" },
  { id: "mcu-2", query: "31st St & Astoria Blvd, Astoria, NY 11102" },
  { id: "mcu-3", query: "Washington Square, New York, NY 10012" },
  { id: "mcu-4", query: "W 33rd St & 8th Ave, New York, NY 10001" },
  { id: "mcu-5", query: "177 Bleecker St, New York, NY 10012" },
  { id: "new-1", query: "Broadway & 7th Ave (W 42nd to W 47th St), New York, NY 10036" },
  { id: "new-2", query: "E 59th St & 2nd Ave, New York, NY 10022" },
  { id: "new-3", query: "405 Lexington Ave, New York, NY 10174" },
  { id: "new-4", query: "88-39 69th Rd, Forest Hills, NY 11375" },
  { id: "new-5", query: "727 Manhattan Ave, Brooklyn, NY 11222" },
  { id: "new-6", query: "999 Jamaica Ave, Brooklyn, NY 11208" },
  { id: "new-7", query: "Alexander Hamilton Bridge, New York, NY 10033" },
  { id: "new-8", query: "490 Riverside Dr, New York, NY 10027" },
  { id: "new-9", query: "Bow Bridge, Central Park, New York, NY 10024" },
  { id: "new-10", query: "5 Tudor City Pl, New York, NY 10017" }
];

async function run() {
  for (let loc of locations) {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(loc.query)}&key=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        loc.lat = data.results[0].geometry.location.lat;
        loc.lng = data.results[0].geometry.location.lng;
        console.log(`${loc.id} -> ${loc.lat}, ${loc.lng}`);
      } else {
        console.log(`Failed for ${loc.query}`);
      }
    } catch (e) {
      console.log(`Error for ${loc.query}`);
    }
  }
  fs.writeFileSync('geocoded_coords.json', JSON.stringify(locations, null, 2));
}

run();
