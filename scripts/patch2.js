const fs = require('fs');
let code = fs.readFileSync('components/MapComponent.tsx', 'utf8');

// Fix MapId and Styles conflict
code = code.replace(/mapId="SPIDERMAN_TOUR_MAP"\n\s*/g, '');

// Update PlacePhotoFetcher to new API
const newPlacePhotoFetcher = `function PlacePhotoFetcher({ location, onPlaceDataFetched }: { location: Location, onPlaceDataFetched: (data: {url: string | null, address: string | null}) => void }) {
  const placesLibrary = useMapsLibrary('places');

  useEffect(() => {
    if (!placesLibrary || !location) {
      onPlaceDataFetched({url: null, address: null});
      return;
    }

    async function fetchPlace() {
      try {
        const { Place } = placesLibrary;
        const { places } = await Place.searchByText({
          textQuery: location.searchQuery,
          fields: ['photos', 'formattedAddress'],
          locationBias: { lat: location.lat, lng: location.lng }
        });
        
        let url = null;
        let address = null;
        if (places && places.length > 0) {
          const p = places[0];
          if (p.photos && p.photos.length > 0) {
            url = p.photos[0].getURI({ maxWidth: 400 });
          }
          if (p.formattedAddress) {
            address = p.formattedAddress;
          }
        }
        onPlaceDataFetched({url, address});
      } catch (e) {
        console.error("Place API error", e);
        onPlaceDataFetched({url: null, address: null});
      }
    }

    fetchPlace();
  }, [placesLibrary, location, onPlaceDataFetched]);

  return null;
}`;

code = code.replace(/function PlacePhotoFetcher\(\{[^]*?return null;\n\}/m, newPlacePhotoFetcher);

// Update Directions to catch errors and fallback to DRIVING if WALKING fails
const newDirectionsRoute = `
    const request = {
      origin: new google.maps.LatLng(origin.lat, origin.lng),
      destination: new google.maps.LatLng(destination.lat, destination.lng),
      waypoints: waypoints,
      optimizeWaypoints: true,
      travelMode: google.maps.TravelMode.WALKING
    };

    directionsService.route(request, (result, status) => {
      if (status === google.maps.DirectionsStatus.OK && result) {
        const route = result.routes[0];
        const path = route.overview_path;
        setPathCoordinates(path);
      } else if (status === 'ZERO_RESULTS') {
        // Fallback to driving if walking is too far or impossible
        request.travelMode = google.maps.TravelMode.DRIVING;
        directionsService.route(request, (result2, status2) => {
          if (status2 === google.maps.DirectionsStatus.OK && result2) {
             setPathCoordinates(result2.routes[0].overview_path);
          } else {
             alert("Google Maps could not calculate a route between these locations. Try picking closer points.");
          }
        });
      } else {
        alert("Route generation failed: " + status);
      }
    });
`;

code = code.replace(/directionsService\.route\(\{\n\s*origin:[^]*?\}\);/m, newDirectionsRoute);

fs.writeFileSync('components/MapComponent.tsx', code);
