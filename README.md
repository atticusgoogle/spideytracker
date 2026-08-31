# Spider-Man NYC Filming Locations

A dynamic Spider-Man walking tour in NYC, built with Next.js and the Google Maps JavaScript API.

## Features
* **Custom Map Interface**: Cinematic NYC dark theme.
* **Animated Web Route**: Connects locations using a custom animated web line and a crawling Spider-Man symbol.
* **Smart Routing**: Uses the Haversine formula to find the closest 15 locations to your current position, and optimizes the route using the TSP feature of Google Maps Directions API.
* **Custom UI**: Non-intrusive bottom-sheet style location cards.

## Setup
1. Open this directory in your terminal: \`cd ~/spiderman-tour\`
2. Install dependencies: \`npm install\` (or \`bun install\` / \`yarn\`)
3. Set your Google Maps API Key in \`.env.local\` (or edit \`components/MapComponent.tsx\`).
4. Run the development server: \`npm run dev\`

Enjoy your Spidey tour!
