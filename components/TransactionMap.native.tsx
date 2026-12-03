
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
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

type Props = {
  visible: boolean;
  coordinates: Coordinates | null;
  onSelect: (coordinates: Coordinates, placeName?: string) => void;
  onClose: () => void;
};

// Same Google Maps API key used by the Stations page.
const GOOGLE_MAPS_JS_API_KEY =
  "AIzaSyBN-68VFiDJRIceU4UIsDR3J1Kvc3B47D8";

// Default map centre: Sri Lanka.
const SRI_LANKA_CENTER: Coordinates = {
  latitude: 7.8731,
  longitude: 80.7718,
};

function createMapHtml(initialLocation: Coordinates) {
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
    let selectedMarker;
    let infoWindow;
    let stationMarkers = [];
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
        message: "Google Maps authentication failed. Check the API key and enabled APIs."
      });
    };

    function selectLocation(position, name) {
      const lat = Number(position.lat);
      const lng = Number(position.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      if (selectedMarker) {
        selectedMarker.map = null;
      }

      const pin = new google.maps.marker.PinElement({
        background: "#F59E0B",
        borderColor: "#FFFFFF",
        glyphColor: "#FFFFFF",
        glyphText: "S",
        scale: 1.2
      });

      selectedMarker = new google.maps.marker.AdvancedMarkerElement({
        map: map,
        position: { lat, lng },
        title: name || "Selected Location"
      });

      selectedMarker.append(pin);

      map.panTo({ lat, lng });

      sendMessage({
        type: "selected",
        latitude: lat,
        longitude: lng,
        name: name || ""
      });
    }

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
          zoom: 14,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false
        });

        infoWindow = new InfoWindow();

        // Blue marker: user's current location.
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
          title: "Your current location"
        });

        userMarker.append(userPin);

        // Update GPS position.
        window.updateUserLocation = function(lat, lng) {
          userPosition = {
            lat: Number(lat),
            lng: Number(lng)
          };

          userMarker.position = userPosition;
        };

        // Search nearby fuel stations.
        window.findNearbyStations = async function() {
          try {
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

            if (!places || places.length === 0) {
              sendMessage({ type: "empty" });
              map.panTo(userPosition);
              map.setZoom(14);
              return;
            }

            const bounds = new google.maps.LatLngBounds();
            bounds.extend(userPosition);

            places.forEach(place => {
              if (!place.location) return;

              const position = {
                lat: place.location.lat(),
                lng: place.location.lng()
              };

              const stationName =
                place.displayName || "Fuel Station";

              const fuelPin = new PinElement({
                background: "#D00000",
                borderColor: "#FFFFFF",
                glyphColor: "#FFFFFF",
                glyphText: "F"
              });

              const marker = new AdvancedMarkerElement({
                map: map,
                position: position,
                title: stationName
              });

              marker.append(fuelPin);

              marker.addEventListener("gmp-click", () => {
                const content = document.createElement("div");

                const name = document.createElement("strong");
                name.textContent = stationName;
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

                // Selecting a station sends its name and coordinates
                // back to the React Native screen.
                selectLocation(position, stationName);
              });

              stationMarkers.push(marker);
              bounds.extend(position);
            });

            map.fitBounds(bounds, 60);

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

        // Tapping anywhere else on the map selects that location.
        map.addListener("click", event => {
          if (!event.latLng) return;

          selectLocation({
            lat: event.latLng.lat(),
            lng: event.latLng.lng()
          }, "Selected Map Location");
        });

        sendMessage({ type: "ready" });

      } catch (error) {
        sendMessage({
          type: "error",
          message: String(error)
        });
      }
    }

    window.showUserLocation = function() {
      map.panTo(userPosition);
      map.setZoom(15);
    };
  </script>

  <script>
    (g => {
      var h, a, k,
      p = "The Google Maps JavaScript API",
      c = "google",
      l = "importLibrary",
      q = "__ib__",
      m = document,
      b = window;

      b = b[c] || (b[c] = {});
      var d = b.maps || (b.maps = {});
      var r = new Set();
      var e = new URLSearchParams();

      var u = () => h || (h = new Promise(async (f, n) => {
        a = m.createElement("script");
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

      d[l] = (f, ...n) =>
        r.add(f) && u().then(() => d[l](f, ...n));

    })({
      key: ${JSON.stringify(GOOGLE_MAPS_JS_API_KEY)},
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

export default function TransactionMap({
  visible,
  coordinates,
  onSelect,
  onClose,
}: Props) {
  const webViewRef = useRef<WebView>(null);

  const [initialLocation, setInitialLocation] =
    useState<Coordinates | null>(null);

  const [currentLocation, setCurrentLocation] =
    useState<Coordinates | null>(null);

  const [selectedLocation, setSelectedLocation] =
    useState<Coordinates | null>(null);

  const [selectedName, setSelectedName] = useState("");

  const [mapReady, setMapReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");

  // Get GPS location whenever the map opens.
  useEffect(() => {
    if (!visible) return;

    let active = true;
    let subscription: Location.LocationSubscription | null = null;

    setLoading(true);
    setMapReady(false);
    setSearching(false);
    setSelectedLocation(null);
    setSelectedName("");
    setMessage("Getting your current location...");

    async function getLocation() {
      try {
        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (!active) return;

        if (permission.status !== "granted") {
          // Still show a Sri Lanka map if permission is denied.
          setInitialLocation(SRI_LANKA_CENTER);
          setLoading(false);
          setMessage(
            "Location permission denied. Showing Sri Lanka. Allow location access to show your live position."
          );
          return;
        }

        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!active) return;

        const position = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        };

        setCurrentLocation(position);
        setInitialLocation(position);
        setLoading(false);
        setMessage("Your current location is shown in blue.");

        const watcher = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 10,
            timeInterval: 5000,
          },
          newPosition => {
            if (!active) return;

            const updated = {
              latitude: newPosition.coords.latitude,
              longitude: newPosition.coords.longitude,
            };

            setCurrentLocation(updated);
          }
        );

        if (active) {
          subscription = watcher;
        } else {
          watcher.remove();
        }

      } catch (error) {
        console.error("Transaction map location error:", error);

        if (active) {
          // Do not leave the user with a blank map.
          setInitialLocation(SRI_LANKA_CENTER);
          setLoading(false);
          setMessage(
            "Could not get GPS location. Showing Sri Lanka instead."
          );
        }
      }
    }

    getLocation();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [visible]);

  const mapHtml = useMemo(() => {
    if (!initialLocation) return "";
    return createMapHtml(initialLocation);
  }, [initialLocation]);

  // Keep the map's blue marker updated as GPS changes.
  useEffect(() => {
    if (!currentLocation || !mapReady) return;

    webViewRef.current?.injectJavaScript(
      `window.updateUserLocation(${currentLocation.latitude}, ${currentLocation.longitude}); true;`
    );
  }, [currentLocation, mapReady]);

  // Automatically search for stations when the map is ready.
  useEffect(() => {
    if (!mapReady) return;

    const timer = setTimeout(() => {
      webViewRef.current?.injectJavaScript(
        "window.findNearbyStations(); true;"
      );
    }, 800);

    return () => clearTimeout(timer);
  }, [mapReady]);

  function findNearbyStations() {
    if (!mapReady || searching) return;

    setSearching(true);
    setMessage("Searching for nearby fuel stations...");

    webViewRef.current?.injectJavaScript(
      "window.findNearbyStations(); true;"
    );
  }

  function showMyLocation() {
    if (!mapReady) return;

    if (currentLocation) {
      webViewRef.current?.injectJavaScript(
        "window.showUserLocation(); true;"
      );
    } else {
      setMessage(
        "Live location is unavailable. Please allow location permission."
      );
    }
  }

  function handleWebMessage(event: any) {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === "ready") {
        setMapReady(true);
      }

      if (data.type === "selected") {
        setSelectedLocation({
          latitude: Number(data.latitude),
          longitude: Number(data.longitude),
        });

        setSelectedName(data.name || "Selected Map Location");
        setMessage(
          data.name
            ? `Selected: ${data.name}`
            : "Map location selected. Press Confirm Location."
        );
      }

      if (data.type === "searching") {
        setSearching(true);
        setMessage("Searching nearby fuel stations...");
      }

      if (data.type === "results") {
        setSearching(false);
        setMessage(
          `${data.count} fuel stations found. Tap a red marker to select one.`
        );
      }

      if (data.type === "empty") {
        setSearching(false);
        setMessage(
          "No nearby fuel stations found. You can still tap the map to select a location."
        );
      }

      if (data.type === "error") {
        setSearching(false);
        setMessage(data.message || "Unable to load fuel stations.");
      }

    } catch (error) {
      console.error("Transaction map message error:", error);
    }
  }

  function confirmLocation() {
    if (!selectedLocation) {
      setMessage("Please tap a fuel station or a location on the map first.");
      return;
    }

    onSelect(
      selectedLocation,
      selectedName || "Selected Map Location"
    );

    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>
            Select Fuel Station Location
          </Text>

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.locationButton}
            onPress={showMyLocation}
            disabled={!mapReady}
          >
            <Text style={styles.buttonText}>
              My Location
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.stationButton}
            onPress={findNearbyStations}
            disabled={!mapReady || searching}
          >
            <Text style={styles.buttonText}>
              {searching ? "Searching..." : "Find Stations"}
            </Text>
          </TouchableOpacity>
        </View>

        {!!message && (
          <Text style={styles.message}>{message}</Text>
        )}

        <View style={styles.mapFrame}>
          {loading || !initialLocation ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color="#D00000" />
              <Text>Getting your location...</Text>
            </View>
          ) : (
            <WebView
              key={initialLocation.latitude + "," + initialLocation.longitude}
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
              onHttpError={() => {
                setMessage("Google Maps network error.");
              }}
              onShouldStartLoadWithRequest={request => {
                return !request.url.startsWith("intent://");
              }}
            />
          )}
        </View>

        <Text style={styles.instruction}>
          Blue marker = your location · Red markers = fuel stations ·
          Orange marker = selected location
        </Text>

        <TouchableOpacity
          onPress={confirmLocation}
          style={[
            styles.confirmButton,
            !selectedLocation && styles.disabledButton,
          ]}
          disabled={!selectedLocation}
        >
          <Text style={styles.confirmText}>
            Confirm Location
          </Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: 35,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  header: {
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222222",
  },
  closeText: {
    color: "#D00000",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  locationButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: 9,
    backgroundColor: "#1677FF",
    alignItems: "center",
    justifyContent: "center",
  },
  stationButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: 9,
    backgroundColor: "#D00000",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },
  message: {
    fontSize: 12,
    color: "#444444",
    marginBottom: 8,
  },
  mapFrame: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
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
  instruction: {
    fontSize: 11,
    color: "#555555",
    textAlign: "center",
    paddingVertical: 9,
  },
  confirmButton: {
    backgroundColor: "#CC0A0A",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#999999",
  },
  confirmText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
});
