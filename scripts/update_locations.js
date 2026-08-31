const fs = require('fs');

const geocoded = JSON.parse(fs.readFileSync('geocoded_coords.json', 'utf8'));
const geoMap = {};
geocoded.forEach(g => {
  if (g.lat !== undefined) {
    geoMap[g.id] = { lat: g.lat, lng: g.lng, query: g.query };
  }
});

let fileContent = `export interface Location {
  id: string;
  name: string;
  searchQuery: string;
  lat: number;
  lng: number;
  era: string;
  movie: string;
  description: string;
  quote: string;
  movieImage: string;
}

export const locations: Location[] = [
  {
    "id": "raimi-1",
    "name": "Columbia University",
    "searchQuery": "${geoMap['raimi-1'].query}",
    "lat": ${geoMap['raimi-1'].lat},
    "lng": ${geoMap['raimi-1'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "The site of the science field trip where Peter Parker is bitten by the genetically altered spider.",
    "quote": "Go web, go!",
    "movieImage": "/images/raimi_1_columbia.jpg"
  },
  {
    "id": "raimi-2",
    "name": "New York Public Library",
    "searchQuery": "${geoMap['raimi-2'].query}",
    "lat": ${geoMap['raimi-2'].lat},
    "lng": ${geoMap['raimi-2'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "Uncle Ben drops Peter off and delivers his legendary speech.",
    "quote": "With great power comes great responsibility.",
    "movieImage": "/images/raimi_2_library.jpg"
  },
  {
    "id": "raimi-3",
    "name": "The Flatiron Building",
    "searchQuery": "${geoMap['raimi-3'].query}",
    "lat": ${geoMap['raimi-3'].lat},
    "lng": ${geoMap['raimi-3'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "The exterior of the Daily Bugle, run by J. Jonah Jameson.",
    "quote": "I want pictures of Spider-Man!",
    "movieImage": "/images/raimi_3_flatiron.jpg"
  },
  {
    "id": "raimi-4",
    "name": "Joe's Pizza (Original Location)",
    "searchQuery": "${geoMap['raimi-4'].query}",
    "lat": ${geoMap['raimi-4'].lat},
    "lng": ${geoMap['raimi-4'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man 2 (2004)",
    "description": "The parlor where Peter struggles to hold down his delivery job.",
    "quote": "Pizza time.",
    "movieImage": "/images/raimi_4_pizza.jpg"
  },
  {
    "id": "raimi-5",
    "name": "Peter Parker's Apartment",
    "searchQuery": "${geoMap['raimi-5'].query}",
    "lat": ${geoMap['raimi-5'].lat},
    "lng": ${geoMap['raimi-5'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man 2 (2004)",
    "description": "Mr. Ditkovich's rundown apartment building.",
    "quote": "You'll get your rent when you fix this damn door!",
    "movieImage": "/images/raimi_5_apartment.jpg"
  },
  {
    "id": "asm-1",
    "name": "Hearst Tower",
    "searchQuery": "${geoMap['asm-1'].query}",
    "lat": ${geoMap['asm-1'].lat},
    "lng": ${geoMap['asm-1'].lng},
    "era": "Amazing Spider-Man",
    "movie": "The Amazing Spider-Man (2012)",
    "description": "The distinctive glass building used as the exterior and lobby of Oscorp Tower.",
    "quote": "I'm the guy who created you.",
    "movieImage": "/images/asm_1_hearst.jpg"
  },
  {
    "id": "asm-2",
    "name": "Gwen Stacy's Apartment",
    "searchQuery": "${geoMap['asm-2'].query}",
    "lat": ${geoMap['asm-2'].lat},
    "lng": ${geoMap['asm-2'].lng},
    "era": "Amazing Spider-Man",
    "movie": "The Amazing Spider-Man (2012)",
    "description": "The luxury building across from the Natural History Museum where Peter and Gwen kiss.",
    "quote": "Easy, bug boy.",
    "movieImage": "/images/asm_2_gwen.jpg"
  },
  {
    "id": "asm-3",
    "name": "Williamsburg Bridge",
    "searchQuery": "${geoMap['asm-3'].query}",
    "lat": ${geoMap['asm-3'].lat},
    "lng": ${geoMap['asm-3'].lng},
    "era": "Amazing Spider-Man",
    "movie": "The Amazing Spider-Man (2012)",
    "description": "The site of the fiery battle where Spidey saves a young boy from the Lizard.",
    "quote": "Put on the mask.",
    "movieImage": "/images/asm_3_williamsburg.jpg"
  },
  {
    "id": "asm-4",
    "name": "The Brooklyn Bridge",
    "searchQuery": "${geoMap['asm-4'].query}",
    "lat": ${geoMap['asm-4'].lat},
    "lng": ${geoMap['asm-4'].lng},
    "era": "Amazing Spider-Man",
    "movie": "The Amazing Spider-Man 2 (2014)",
    "description": "Where Peter romantically spells out 'I LOVE YOU' with his webbing for Gwen.",
    "quote": "You're my path.",
    "movieImage": "/images/asm_4_brooklyn.jpg"
  },
  {
    "id": "asm-5",
    "name": "Union Square Park",
    "searchQuery": "${geoMap['asm-5'].query}",
    "lat": ${geoMap['asm-5'].lat},
    "lng": ${geoMap['asm-5'].lng},
    "era": "Amazing Spider-Man",
    "movie": "The Amazing Spider-Man 2 (2014)",
    "description": "The site of Peter and Gwen's emotional reunion before they are attacked by Electro.",
    "quote": "You're Spider-Man, and I love that.",
    "movieImage": "/images/asm_5_union_square.jpg"
  },
  {
    "id": "mcu-1",
    "name": "Staten Island Ferry Terminal",
    "searchQuery": "${geoMap['mcu-1'].query}",
    "lat": ${geoMap['mcu-1'].lat},
    "lng": ${geoMap['mcu-1'].lng},
    "era": "MCU",
    "movie": "Spider-Man: Homecoming (2017)",
    "description": "The launching point for the massive boat-splitting battle between Spider-Man and the Vulture.",
    "quote": "If you're nothing without the suit, then you shouldn't have it.",
    "movieImage": "/images/mcu_1_ferry.jpg"
  },
  {
    "id": "mcu-2",
    "name": "Astoria Boulevard Station",
    "searchQuery": "${geoMap['mcu-2'].query}",
    "lat": ${geoMap['mcu-2'].lat},
    "lng": ${geoMap['mcu-2'].lng},
    "era": "MCU",
    "movie": "Spider-Man: Homecoming (2017)",
    "description": "Featured during a classic Spidey patrol montage set to the Ramones.",
    "quote": "Do a flip!",
    "movieImage": "/images/mcu_2_astoria.jpg"
  },
  {
    "id": "mcu-3",
    "name": "Washington Square Park",
    "searchQuery": "${geoMap['mcu-3'].query}",
    "lat": ${geoMap['mcu-3'].lat},
    "lng": ${geoMap['mcu-3'].lng},
    "era": "MCU",
    "movie": "Avengers: Infinity War (2018)",
    "description": "The backdrop for the skirmish with Cull Obsidian, where Peter swings out of his school bus.",
    "quote": "Hey man, what's up Mr. Stark?",
    "movieImage": "/images/mcu_3_washington_square.jpg"
  },
  {
    "id": "mcu-4",
    "name": "Penn Station Subway Entrance",
    "searchQuery": "${geoMap['mcu-4'].query}",
    "lat": ${geoMap['mcu-4'].lat},
    "lng": ${geoMap['mcu-4'].lng},
    "era": "MCU",
    "movie": "Spider-Man: No Way Home (2021)",
    "description": "The exact spot where J. Jonah Jameson drops the bombshell identity reveal.",
    "quote": "Spider-Man's name is Peter Parker!",
    "movieImage": "/images/mcu_4_penn_station.jpg"
  },
  {
    "id": "mcu-5",
    "name": "The Sanctum Sanctorum (Exterior)",
    "searchQuery": "${geoMap['mcu-5'].query}",
    "lat": ${geoMap['mcu-5'].lat},
    "lng": ${geoMap['mcu-5'].lng},
    "era": "MCU",
    "movie": "Spider-Man: No Way Home (2021)",
    "description": "The Bleecker Street neighborhood where Doctor Strange lives, heavily featured as a safe house.",
    "quote": "Please, call me Stephen.",
    "movieImage": "/images/mcu_5_sanctum.jpg"
  },
  {
    "id": "new-1",
    "name": "Times Square",
    "searchQuery": "${geoMap['new-1'].query}",
    "lat": ${geoMap['new-1'].lat},
    "lng": ${geoMap['new-1'].lng},
    "era": "Multiple",
    "movie": "Spider-Man (2002) / The Amazing Spider-Man 2 (2014)",
    "description": "Site of the World Unity Festival attack and the massive showdown against Electro.",
    "quote": "It's my birthday. Now it's time for me to light my candles!",
    "movieImage": "/images/new_1_times_square.jpg"
  },
  {
    "id": "new-2",
    "name": "Roosevelt Island Tramway",
    "searchQuery": "${geoMap['new-2'].query}",
    "lat": ${geoMap['new-2'].lat},
    "lng": ${geoMap['new-2'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "The Green Goblin forces Spider-Man to choose between saving MJ or a tram full of kids.",
    "quote": "Let die the woman you love... or suffer the little children!",
    "movieImage": "/images/new_2_roosevelt_island.jpg"
  },
  {
    "id": "new-3",
    "name": "The Chrysler Building",
    "searchQuery": "${geoMap['new-3'].query}",
    "lat": ${geoMap['new-3'].lat},
    "lng": ${geoMap['new-3'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "Peter perches atop one of the building's eagle gargoyles to mourn Uncle Ben.",
    "quote": "Whatever life holds in store for me, I will never forget these words.",
    "movieImage": "/images/new_3_chrysler.jpg"
  },
  {
    "id": "new-4",
    "name": "Aunt May & Uncle Ben's House",
    "searchQuery": "${geoMap['new-4'].query}",
    "lat": ${geoMap['new-4'].lat},
    "lng": ${geoMap['new-4'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "The quintessential Parker family home located in Forest Hills, Queens.",
    "quote": "You are not Superman, you know.",
    "movieImage": "/images/new_4_aunt_may.jpg"
  },
  {
    "id": "new-5",
    "name": "Peter Pan Donut & Pastry Shop",
    "searchQuery": "${geoMap['new-5'].query}",
    "lat": ${geoMap['new-5'].lat},
    "lng": ${geoMap['new-5'].lng},
    "era": "MCU",
    "movie": "Spider-Man: No Way Home (2021)",
    "description": "The retro diner where MJ works at the bittersweet conclusion of the film.",
    "quote": "I'll see you around.",
    "movieImage": "/images/new_5_peter_pan.jpg"
  },
  {
    "id": "new-6",
    "name": "Midtown High School",
    "searchQuery": "${geoMap['new-6'].query}",
    "lat": ${geoMap['new-6'].lat},
    "lng": ${geoMap['new-6'].lng},
    "era": "MCU",
    "movie": "Spider-Man: Homecoming (2017)",
    "description": "The historic Brooklyn building that served as the exterior for Peter's high school.",
    "quote": "I'm just Peter Parker.",
    "movieImage": "/images/new_6_midtown_high.jpg"
  },
  {
    "id": "new-7",
    "name": "Alexander Hamilton Bridge",
    "searchQuery": "${geoMap['new-7'].query}",
    "lat": ${geoMap['new-7'].lat},
    "lng": ${geoMap['new-7'].lng},
    "era": "MCU",
    "movie": "Spider-Man: No Way Home (2021)",
    "description": "The setting for the chaotic traffic jam where Doc Ock makes his grand entrance.",
    "quote": "Hello, Peter.",
    "movieImage": "/images/new_7_alexander_hamilton.jpg"
  },
  {
    "id": "new-8",
    "name": "Riverside Church",
    "searchQuery": "${geoMap['new-8'].query}",
    "lat": ${geoMap['new-8'].lat},
    "lng": ${geoMap['new-8'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man 2 (2004)",
    "description": "Where Mary Jane abandons John Jameson at the altar in her wedding dress.",
    "quote": "I can't survive without you.",
    "movieImage": "/images/new_8_riverside_church.jpg"
  },
  {
    "id": "new-9",
    "name": "Bow Bridge",
    "searchQuery": "${geoMap['new-9'].query}",
    "lat": ${geoMap['new-9'].lat},
    "lng": ${geoMap['new-9'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man 3 (2007)",
    "description": "A classic Central Park landmark featured during romantic moments between Peter and Mary Jane.",
    "quote": "I'm gonna ask her to marry me.",
    "movieImage": "/images/new_9_bow_bridge.jpg"
  },
  {
    "id": "new-10",
    "name": "Tudor City Apartments",
    "searchQuery": "${geoMap['new-10'].query}",
    "lat": ${geoMap['new-10'].lat},
    "lng": ${geoMap['new-10'].lng},
    "era": "Sam Raimi",
    "movie": "Spider-Man (2002)",
    "description": "The gothic brick exterior used for Norman and Harry Osborn's lavish penthouse.",
    "quote": "Avenge me!",
    "movieImage": "/images/new_10_tudor_city.jpg"
  }
];
`;

fs.writeFileSync('data/locations.ts', fileContent);
