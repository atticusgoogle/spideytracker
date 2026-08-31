const fs = require('fs');
let code = fs.readFileSync('data/locations.ts', 'utf8');

// Add to interface
code = code.replace(/movieImage:\s*string;/, "movieImage: string;\n  satelliteImage?: string;");

// Add to objects
const arrayStr = code.substring(code.indexOf('['), code.lastIndexOf(']') + 1);
const locations = eval(arrayStr);

locations.forEach(loc => {
  loc.satelliteImage = "/images/satellite/" + loc.id + ".jpg";
});

const newArrayStr = JSON.stringify(locations, null, 2);
code = code.substring(0, code.indexOf('[')) + newArrayStr + ";\n";

fs.writeFileSync('data/locations.ts', code);
