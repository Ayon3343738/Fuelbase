import * as Location from "expo-location";
import { useEffect, useState } from "react";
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

export default function NearbyMap() {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [mapLocation, setMapLocation] = useState<Coordinates | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let subscription: Location.LocationSubscription | null = null;

    async function startTracking() {
      try {
        // Request permission
        const permission = await Location.requestForegroundPermissionsAsync();

        if (!active) return;

        if (permission.status !== "granted") {
          setError("Location permission was denied.");
          setLoading(false);
          return;
        }

        // Get initial location
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!active) return;

        const coordinates = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        };

        setLocation(coordinates);
        setMapLocation(coordinates);
        setLoading(false);

        // Track location while the app is open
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
          setError("Unable to get your location. Please try again.");
          setLoading(false);
        }
      }
    }

    startTracking();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);

  const recenterMap = () => {
    if (location) {
      setMapLocation(location);
    }
  };

  const mapUrl = mapLocation
    ? `https://www.google.com/maps/search/?api=1&query=${mapLocation.latitude},${mapLocation.longitude}`
    : "";

  return (
    <View style={styles.container}>
      {/* Live location details */}
      <View style={styles.locationInfo}>
        <View style={styles.statusRow}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>Live Location</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#E00000" />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <>
            <Text style={styles.coordinates}>
              Latitude: {location?.latitude.toFixed(6)}
            </Text>
            <Text style={styles.coordinates}>
              Longitude: {location?.longitude.toFixed(6)}
            </Text>

            <TouchableOpacity style={styles.button} onPress={recenterMap}>
              <Text style={styles.buttonText}>
                Show my current location on map
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Google Maps */}
      <View style={styles.mapFrame}>
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#E00000"
            style={styles.loader}
          />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : mapUrl ? (
          <WebView
            key={mapUrl}
            source={{ uri: mapUrl }}
            style={styles.map}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            originWhitelist={["*"]}
            onShouldStartLoadWithRequest={(request) => {
              const url = request.url.toLowerCase();

              // Prevent Google Maps from opening its Android app.
              if (url.startsWith("intent://")) {
                return false;
              }

              // Allow normal web pages inside the WebView.
              return url.startsWith("https://") || url.startsWith("http://");
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 12,
  },
  locationInfo: {
    backgroundColor: "#FFF5F5",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#16A34A",
    marginRight: 8,
  },
  liveText: {
    color: "#C90000",
    fontWeight: "700",
    fontSize: 16,
  },
  coordinates: {
    fontSize: 13,
    color: "#333333",
    marginBottom: 4,
  },
  button: {
    backgroundColor: "#E00000",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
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
  },
  errorText: {
    color: "#D00000",
    padding: 10,
  },
});
