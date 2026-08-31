const https = require('https');

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const data = JSON.stringify({
  textQuery: "Hearst Tower New York"
});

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

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    console.log(body);
  });
});

req.write(data);
req.end();
