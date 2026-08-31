const fs = require('fs');
const path = require('path');

const srcDir = '/Users/atticusk/Desktop/pics';
const destDir = 'public/images';

const fileMap = {
  'donuts.jpg': 'new_5_peter_pan.jpg',
  'midtown high school.webp': 'new_6_midtown_high.webp',
  'roosevelt.jpg': 'new_2_roosevelt.jpg',
  'times square.webp': 'new_1_times_square.webp',
  'tudor.avif': 'new_10_tudor_city.avif',
  'union sq.jpg': 'asm_5_union_square.jpg'
};

for (const src of Object.keys(fileMap)) {
  const dest = fileMap[src];
  const srcPath = path.join(srcDir, src);
  const destPath = path.join(destDir, dest);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log("Copied " + src + " to " + dest);
  } else {
    console.error("NOT FOUND: " + srcPath);
  }
}

// Now update locations.ts
let code = fs.readFileSync('data/locations.ts', 'utf8');

// Update extensions for midtown high, times square, tudor
code = code.replace(/\/images\/new_6_midtown_high\.jpg/g, '/images/new_6_midtown_high.webp');
code = code.replace(/\/images\/new_1_times_square\.jpg/g, '/images/new_1_times_square.webp');
code = code.replace(/\/images\/new_10_tudor_city\.jpg/g, '/images/new_10_tudor_city.avif');

fs.writeFileSync('data/locations.ts', code);
