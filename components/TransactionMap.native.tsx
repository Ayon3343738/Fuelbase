
import { useEffect, useState } from "react";
import {
  Modal,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Props = {
  visible: boolean;
  coordinates: Coordinates | null;
  onSelect: (coordinates: Coordinates) => void;
  onClose: () => void;
};

export default function TransactionMap({
  visible,
  coordinates,
  onSelect,
  onClose,
}: Props) {
  const [selectedLocation, setSelectedLocation] =
    useState<Coordinates | null>(coordinates);

  const [loading, setLoading] = useState(false);
  const [mapUrl, setMapUrl] = useState("");

  useEffect(() => {
    if (visible) {
      getCurrentLocation();
    }
  }, [visible]);

  const getCurrentLocation = async () => {
    try {
      setLoading(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission required",
          "Please allow location access to find your current location."
        );
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const point = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };

      setSelectedLocation(point);

      setMapUrl(
        `https://www.google.com/maps/search/?api=1&query=${point.latitude},${point.longitude}`
      );
    } catch (error) {
      console.log("Location error:", error);
      Alert.alert("Error", "Unable to get your current location.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedLocation) {
      Alert.alert("Location unavailable", "Unable to get your current location.");
      return;
    }

    onSelect(selectedLocation);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={{ flex: 1, backgroundColor: "white" }}>
        <View
          style={{
            padding: 18,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "bold" }}>
            Current Location
          </Text>

          <TouchableOpacity onPress={onClose}>
            <Text style={{ color: "red", fontSize: 18 }}>Close</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center" }}>
            <ActivityIndicator size="large" color="#CC0A0A" />
            <Text style={{ textAlign: "center", marginTop: 10 }}>
              Getting your current location...
            </Text>
          </View>
        ) : mapUrl ? (
          <WebView
            key={mapUrl}
            source={{ uri: mapUrl }}
            style={{ flex: 1 }}
            javaScriptEnabled
            domStorageEnabled
            originWhitelist={["*"]}
            onShouldStartLoadWithRequest={(request) => {
              const url = request.url.toLowerCase();

              if (url.startsWith("intent://")) {
                return false;
              }

              return (
                url.startsWith("https://") ||
                url.startsWith("http://")
              );
            }}
          />
        ) : (
          <View style={{ flex: 1, justifyContent: "center" }}>
            <Text style={{ textAlign: "center" }}>
              Location could not be loaded.
            </Text>

            <TouchableOpacity
              onPress={getCurrentLocation}
              style={{ padding: 15 }}
            >
              <Text style={{ color: "#CC0A0A", textAlign: "center" }}>
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ padding: 15 }}>
          {selectedLocation && (
            <Text style={{ textAlign: "center", marginBottom: 10 }}>
              Latitude: {selectedLocation.latitude.toFixed(5)}{"\n"}
              Longitude: {selectedLocation.longitude.toFixed(5)}
            </Text>
          )}

          <TouchableOpacity
            onPress={handleConfirm}
            disabled={!selectedLocation || loading}
            style={{
              backgroundColor: "#CC0A0A",
              padding: 15,
              borderRadius: 10,
              opacity: !selectedLocation || loading ? 0.5 : 1,
            }}
          >
            <Text
              style={{
                color: "white",
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              Confirm Location
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
