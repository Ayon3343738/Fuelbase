import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

type Coordinates = {
  latitude: number;
  longitude: number;
};

// Create a separate key for Maps JavaScript API + Places API (New).
const GOOGLE_MAPS_JS_API_KEY = "AIzaSyBN-68VFiDJRIceU4UIsDR3J1Kvc3B47D8";

function createMapHtml(initialLocation: Coordinates, apiKey: string) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    html, body, #map {
      height: 100%;
      width: 100%;
      margin: 0;
      padding: 0;
    }
  </style>
</head>

<body>
  <div id="map"></div>

  <script>
    let map;
    let userMarker;
    let infoWindow;
    let stationMarkers = [];
    let searchActive = false;

    let userPosition = {
      lat: ${initialLocation.latitude},
      lng: ${initialLocation.longitude}
    };

    function sendMessage(data) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
      }
    }

    window.gm_authFailure = function () {
      sendMessage({
        type: "error",
        message: "Google Maps authentication failed. Check your API key and enabled APIs."
      });
    };

    async function initMap() {
      try {
        const [
          { Map, InfoWindow },
          { AdvancedMarkerElement, PinElement },
          { Place, SearchNearbyRankPreference }
        ] = await Promise.all([
          google.maps.importLibrary("maps"),
          google.maps.importLibrary("marker"),
          google.maps.importLibrary("places")
        ]);

        map = new Map(document.getElementById("map"), {
          center: userPosition,
          zoom: 15,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false
        });

        infoWindow = new InfoWindow();

        // Blue marker for the user's live location.
        const userPin = new PinElement({
          background: "#1677FF",
          borderColor: "#FFFFFF",
          glyphColor: "#FFFFFF",
          glyphText: "U",
          scale: 1.2
        });

        userMarker = new AdvancedMarkerElement({
          map: map,
          position: userPosition,
          title: "Your live location"
        });

        userMarker.append(userPin);

        // Update the user's marker whenever GPS changes.
        window.updateUserLocation = function (lat, lng) {
          userPosition = {
            lat: Number(lat),
            lng: Number(lng)
          };

          userMarker.position = userPosition;

          if (!searchActive) {
            map.panTo(userPosition);
          }
        };

        // Show only the user's location again.
        window.showUserLocation = function () {
          searchActive = false;

          stationMarkers.forEach(marker => {
            marker.map = null;
          });

          stationMarkers = [];
          map.panTo(userPosition);
          map.setZoom(15);
        };

        // Search nearby petrol stations without removing user marker.
        window.findNearbyStations = async function () {
          try {
            searchActive = true;
            sendMessage({ type: "searching" });

            stationMarkers.forEach(marker => {
              marker.map = null;
            });

            stationMarkers = [];

            const { places } = await Place.searchNearby({
              fields: [
                "displayName",
                "location",
                "formattedAddress"
              ],

              locationRestriction: {
                center: userPosition,
                radius: 10000
              },

              includedPrimaryTypes: ["gas_station"],
              maxResultCount: 20,
              rankPreference: SearchNearbyRankPreference.DISTANCE
            });

            const bounds = new google.maps.LatLngBounds();
            bounds.extend(userPosition);

            if (!places || places.length === 0) {
              map.panTo(userPosition);
              map.setZoom(15);

              sendMessage({
                type: "empty"
              });

              return;
            }

            places.forEach(place => {
              if (!place.location) return;

              // Red marker for fuel stations.
              const fuelPin = new PinElement({
                background: "#D00000",
                borderColor: "#FFFFFF",
                glyphColor: "#FFFFFF",
                glyphText: "F"
              });

              const marker = new AdvancedMarkerElement({
                map: map,
                position: place.location,
                title: place.displayName || "Fuel Station"
              });

              marker.append(fuelPin);

              // Show station details when marker is tapped.
              marker.addEventListener("gmp-click", () => {
                const content = document.createElement("div");

                const name = document.createElement("strong");
                name.textContent =
                  place.displayName || "Fuel Station";

                content.appendChild(name);

                if (place.formattedAddress) {
                  const address = document.createElement("p");
                  address.textContent = place.formattedAddress;
                  content.appendChild(address);
                }

                infoWindow.setContent(content);
                infoWindow.open({
                  map: map,
                  anchor: marker
                });
              });

              stationMarkers.push(marker);
              bounds.extend(place.location);
            });

            // Include both the user and stations in the map view.
            bounds.extend(userPosition);
            map.fitBounds(bounds, 65);

            sendMessage({
              type: "results",
              count: stationMarkers.length
            });

          } catch (error) {
            sendMessage({
              type: "error",
              message: String(error)
            });
          }
        };

        sendMessage({ type: "ready" });

      } catch (error) {
        sendMessage({
          type: "error",
          message: String(error)
        });
      }
    }
  </script>

  <script>
    (g => {
      var h, a, k, p = "The Google Maps JavaScript API",
      c = "google", l = "importLibrary", q = "__ib__",
      m = document, b = window;

      b = b[c] || (b[c] = {});
      var d = b.maps || (b.maps = {});
      var r = new Set();
      var e = new URLSearchParams();

      var u = () => h || (h = new Promise(async (f, n) => {
        await (a = m.createElement("script"));
        e.set("libraries", [...r] + "");

        for (k in g) {
          e.set(
            k.replace(/[A-Z]/g, t => "_" + t[0].toLowerCase()),
            g[k]
          );
        }

        e.set("callback", c + ".maps." + q);
        a.src = "https://maps.googleapis.com/maps/api/js?" + e;

        d[q] = f;
        a.onerror = () => n(Error(p + " could not load."));

        m.head.append(a);
      }));

      d[l] = (f, ...n) => r.add(f) && u().then(() => d[l](f, ...n));

    })({
      key: ${JSON.stringify(apiKey)},
      v: "weekly"
    });
  </script>

  <script>
    initMap();
  </script>
</body>
</html>
`;
}

export default function NearbyMap() {
  const webViewRef = useRef<WebView>(null);

  const [location, setLocation] = useState<Coordinates | null>(null);
  const [initialLocation, setInitialLocation] = useState<Coordinates | null>(
    null,
  );

  const [mapReady, setMapReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let subscription: Location.LocationSubscription | null = null;

    async function startLocation() {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();

        if (!active) return;

        if (permission.status !== "granted") {
          setError("Please allow location permission.");
          setLoading(false);
          return;
        }

        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!active) return;

        const coordinates = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        };

        setLocation(coordinates);
        setInitialLocation(coordinates);
        setLoading(false);
        setMessage("Your live location is shown on the map.");

        const watcher = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 10,
            timeInterval: 5000,
          },
          (newLocation) => {
            if (!active) return;

            setLocation({
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            });
          },
        );

        if (active) {
          subscription = watcher;
        } else {
          watcher.remove();
        }
      } catch (err) {
        console.error("Location error:", err);

        if (active) {
          setError("Unable to get your current location.");
          setLoading(false);
        }
      }
    }

    startLocation();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);

  // Create the map once, using the initial GPS coordinates.
  const mapHtml = useMemo(() => {
    if (!initialLocation) return "";

    return createMapHtml(initialLocation, GOOGLE_MAPS_JS_API_KEY);
  }, [initialLocation]);

  // Keep the blue marker updated as the user moves.
  useEffect(() => {
    if (!location || !mapReady) return;

    webViewRef.current?.injectJavaScript(
      "window.updateUserLocation(" +
        location.latitude +
        "," +
        location.longitude +
        "); true;",
    );
  }, [location, mapReady]);

  const showUserLocation = () => {
    if (!location || !mapReady) return;

    setSearching(false);
    setMessage("Showing your current live location.");

    webViewRef.current?.injectJavaScript("window.showUserLocation(); true;");
  };

  const findNearbyStations = () => {
    if (!location || !mapReady || searching) return;

    setSearching(true);
    setMessage("Searching nearby fuel stations...");

    webViewRef.current?.injectJavaScript("window.findNearbyStations(); true;");
  };

  const handleWebMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === "ready") {
        setMapReady(true);
      }

      if (data.type === "searching") {
        setSearching(true);
        setMessage("Searching within 5 km...");
      }

      if (data.type === "results") {
        setSearching(false);
        setMessage(
          data.count +
            " fuel stations found. Your location is still marked in blue.",
        );
      }

      if (data.type === "empty") {
        setSearching(false);
        setMessage("No fuel stations found within 5 km.");
      }

      if (data.type === "error") {
        setSearching(false);
        setMessage(data.message || "Unable to search stations.");
      }
    } catch (err) {
      console.error("Map message error:", err);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={showUserLocation}
          disabled={!mapReady || !location}
        >
          <Text style={styles.buttonText}>My Live Location</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.stationButton}
          onPress={findNearbyStations}
          disabled={!mapReady || !location || searching}
        >
          <Text style={styles.buttonText}>
            {searching ? "Searching..." : "Find Fuel Stations"}
          </Text>
        </TouchableOpacity>
      </View>

      {!!message && <Text style={styles.message}>{message}</Text>}

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#E00000" />
          <Text>Getting your live location...</Text>
        </View>
      ) : error ? (
        <View style={styles.loader}>
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : initialLocation ? (
        <View style={styles.mapFrame}>
          <WebView
            ref={webViewRef}
            source={{
              html: mapHtml,
              baseUrl: "https://localhost/",
            }}
            style={styles.map}
            originWhitelist={["*"]}
            javaScriptEnabled
            domStorageEnabled
            onMessage={handleWebMessage}
            onError={() => {
              setMessage("Google Maps could not load.");
            }}
            onShouldStartLoadWithRequest={(request) => {
              return !request.url.startsWith("intent://");
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 12,
  },

  buttonRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },

  locationButton: {
    flex: 1,
    backgroundColor: "#1677FF",
    minHeight: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },

  stationButton: {
    flex: 1,
    backgroundColor: "#D00000",
    minHeight: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
    textAlign: "center",
  },

  message: {
    color: "#444444",
    fontSize: 12,
    marginBottom: 8,
  },

  mapFrame: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#D00000",
    borderRadius: 12,
    overflow: "hidden",
  },

  map: {
    flex: 1,
  },

  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  error: {
    color: "#D00000",
    textAlign: "center",
  },
});
