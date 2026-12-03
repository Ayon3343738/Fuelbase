
import { useEffect, useRef, useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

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

// Same API key used by nearby-map.tsx
const GOOGLE_MAPS_JS_API_KEY =
  "AIzaSyBN-68VFiDJRIceU4UIsDR3J1Kvc3B47D8";

// Fallback map centre when GPS is unavailable.
const DEFAULT_POSITION = {
  lat: 7.8731,
  lng: 80.7718,
};

export default function TransactionMap({
  visible,
  coordinates,
  onSelect,
  onClose,
}: Props) {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const selectedMarkerRef = useRef<any>(null);
  const stationMarkersRef = useRef<any[]>([]);
  const watchIdRef = useRef<number | null>(null);

  const [selected, setSelected] = useState<Coordinates | null>(coordinates);
  const [selectedName, setSelectedName] = useState("");
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setSelected(coordinates);
      setSelectedName("");
    }
  }, [visible, coordinates]);

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;
    let map: any = null;

    const initializeMap = async () => {
      try {
        setLoading(true);
        setError("");
        setMessage("Preparing map...");

        // Get the user's location if permission is available.
        // GPS is optional: the user can still select a location manually.
        let userPosition = coordinates
          ? {
              lat: coordinates.latitude,
              lng: coordinates.longitude,
            }
          : DEFAULT_POSITION;

        let hasUserLocation = false;

        if (navigator.geolocation) {
          try {
            setMessage("Getting your current location...");

            const position = await new Promise<GeolocationPosition>(
              (resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                  enableHighAccuracy: true,
                  timeout: 15000,
                  maximumAge: 5000,
                });
              }
            );

            if (cancelled) return;

            userPosition = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };

            hasUserLocation = true;
          } catch (locationError) {
            console.warn(
              "Current location unavailable. Manual selection is still available.",
              locationError
            );

            setMessage(
              "GPS unavailable. You can still select a location manually."
            );
          }
        } else {
          setMessage(
            "Location services are not supported. Select a location manually."
          );
        }

        if (cancelled) return;

        setMessage("Loading Google Maps...");

        // Load Google Maps if it has not already been loaded.
        let google = (window as any).google;

        if (!google?.maps?.importLibrary) {
          let script = document.querySelector<HTMLScriptElement>(
            'script[data-transaction-google-maps="true"]'
          );

          if (!script) {
            script = document.createElement("script");
            script.dataset.transactionGoogleMaps = "true";
            script.src =
              "https://maps.googleapis.com/maps/api/js?key=" +
              GOOGLE_MAPS_JS_API_KEY +
              "&v=weekly";
            script.async = true;
            document.head.appendChild(script);
          }

          await new Promise<void>((resolve, reject) => {
            if ((window as any).google?.maps?.importLibrary) {
              resolve();
              return;
            }

            script!.addEventListener("load", () => resolve(), {
              once: true,
            });

            script!.addEventListener(
              "error",
              () => reject(new Error("Google Maps could not load. Check the API key.")),
              { once: true }
            );
          });

          // Read Google Maps again AFTER the script has loaded.
          google = (window as any).google;
        }

        if (!google?.maps?.importLibrary) {
          throw new Error("Google Maps failed to initialize.");
        }

        if (cancelled || !mapElement.current) return;

        setMessage("Preparing the map...");

        const [
          { Map, InfoWindow },
          { AdvancedMarkerElement, PinElement },
          { Place, SearchNearbyRankPreference },
        ] = await Promise.all([
          google.maps.importLibrary("maps"),
          google.maps.importLibrary("marker"),
          google.maps.importLibrary("places"),
        ]);

        if (cancelled || !mapElement.current) return;

        map = new Map(mapElement.current, {
          center: userPosition,
          zoom: 15,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });

        mapRef.current = map;

        const infoWindow = new InfoWindow();

        // Blue marker for the user's current location.
        const userPin = new PinElement({
          background: "#1677FF",
          borderColor: "#FFFFFF",
          glyphColor: "#FFFFFF",
          glyphText: "U",
          scale: 1.2,
        });

        const userMarker = new AdvancedMarkerElement({
          map: hasUserLocation ? map : null,
          position: userPosition,
          title: "Your current location",
        });

        userMarker.append(userPin);
        userMarkerRef.current = userMarker;

        // Orange marker for the selected location.
        const selectedPin = new PinElement({
          background: "#FF9800",
          borderColor: "#FFFFFF",
          glyphColor: "#FFFFFF",
          glyphText: "S",
        });

        const selectedMarker = new AdvancedMarkerElement({
          map: null,
          title: "Selected location",
        });

        selectedMarker.append(selectedPin);
        selectedMarkerRef.current = selectedMarker;

        const updateSelection = (
          point: Coordinates,
          placeName = ""
        ) => {
          setSelected(point);
          setSelectedName(placeName);

          selectedMarker.position = {
            lat: point.latitude,
            lng: point.longitude,
          };

          selectedMarker.map = map;
        };

        // Restore an existing selection.
        if (coordinates) {
          updateSelection(coordinates);
        }

        // Allow manual selection by tapping the map.
        map.addListener("click", (event: any) => {
          if (!event.latLng) return;

          updateSelection({
            latitude: event.latLng.lat(),
            longitude: event.latLng.lng(),
          });

          infoWindow.close();
        });

        // Search for nearby fuel stations only when GPS is available.
        if (hasUserLocation) {
          try {
            setSearching(true);
            setMessage("Searching nearby fuel stations...");

            const { places } = await Place.searchNearby({
              fields: [
                "displayName",
                "location",
                "formattedAddress",
              ],
              locationRestriction: {
                center: userPosition,
                radius: 10000,
              },
              includedPrimaryTypes: ["gas_station"],
              maxResultCount: 20,
              rankPreference: SearchNearbyRankPreference.DISTANCE,
            });

            if (cancelled) return;

            if (!places || places.length === 0) {
              setMessage("No fuel stations found within 10 km.");
            } else {
              places.forEach((place: any) => {
                if (!place.location) return;

                const lat =
                  typeof place.location.lat === "function"
                    ? place.location.lat()
                    : place.location.lat;

                const lng =
                  typeof place.location.lng === "function"
                    ? place.location.lng()
                    : place.location.lng;

                if (lat == null || lng == null) return;

                // Red marker for each fuel station.
                const fuelPin = new PinElement({
                  background: "#D00000",
                  borderColor: "#FFFFFF",
                  glyphColor: "#FFFFFF",
                  glyphText: "F",
                });

                const marker = new AdvancedMarkerElement({
                  map,
                  position: { lat, lng },
                  title: place.displayName || "Fuel Station",
                });

                marker.append(fuelPin);

                // Selecting a station marker selects its coordinates.
                marker.addEventListener("gmp-click", () => {
                  updateSelection(
                    {
                      latitude: lat,
                      longitude: lng,
                    },
                    place.displayName || "Fuel Station"
                  );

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
                    map,
                    anchor: marker,
                  });
                });

                stationMarkersRef.current.push(marker);
              });

              setMessage(
                `${stationMarkersRef.current.length} fuel stations found. Tap a red marker to select one.`
              );
            }
          } catch (searchError) {
            console.error("Fuel station search error:", searchError);
            setMessage(
              "Unable to search nearby fuel stations. You can still select a location manually."
            );
          } finally {
            setSearching(false);
          }
        } else {
          setMessage(
            "GPS unavailable. Tap the map to select a location manually."
          );
        }

        if (cancelled) return;

        // Keep the blue marker updated as the user moves.
        if (hasUserLocation && navigator.geolocation) {
          watchIdRef.current = navigator.geolocation.watchPosition(
            (newPosition) => {
              if (cancelled) return;

              const updatedPosition = {
                lat: newPosition.coords.latitude,
                lng: newPosition.coords.longitude,
              };

              userMarker.position = updatedPosition;
              userPosition = updatedPosition;
            },
            (locationError) => {
              console.warn("Live location update error:", locationError);
            },
            {
              enableHighAccuracy: true,
              maximumAge: 5000,
            }
          );
        }

        setLoading(false);
      } catch (err: any) {
        console.error("Transaction map error:", err);

        if (!cancelled) {
          setError(
            err.message || "Unable to load the map."
          );
          setLoading(false);
          setSearching(false);
        }
      }
    };

    initializeMap();

    return () => {
      cancelled = true;

      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }

      stationMarkersRef.current.forEach((marker) => {
        marker.map = null;
      });

      stationMarkersRef.current = [];

      if (userMarkerRef.current) {
        userMarkerRef.current.map = null;
      }

      if (selectedMarkerRef.current) {
        selectedMarkerRef.current.map = null;
      }

      if (map) {
        map.unbindAll?.();
      }

      mapRef.current = null;
      userMarkerRef.current = null;
      selectedMarkerRef.current = null;
    };
  }, [visible]);

  const confirmLocation = () => {
    if (!selected) {
      alert("Please select a fuel station or tap a location on the map.");
      return;
    }

    onSelect(selected, selectedName || undefined);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.5)",
          padding: 15,
        }}
      >
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 12,
            padding: 15,
            height: "85%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              Select Fuel Station Location
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: "#CC0A0A", fontSize: 17 }}>
                Close
              </Text>
            </TouchableOpacity>
          </View>

          {/* Keep the map container mounted while loading. */}
          <View
            style={{
              flex: 1,
              width: "100%",
              minHeight: 300,
              overflow: "hidden",
            }}
          >
            <View
              ref={mapElement as any}
              style={{
                flex: 1,
                width: "100%",
                minHeight: 300,
              }}
            />
          </View>

          {!!loading && (
            <Text style={{ marginTop: 8, color: "#444" }}>
              Loading map and location...
            </Text>
          )}

          {!!error && (
            <Text
              style={{
                color: "#CC0A0A",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              {error}
            </Text>
          )}

          <Text style={{ marginVertical: 10, color: "#444" }}>
            {selectedName
              ? `Selected: ${selectedName}`
              : selected
                ? `Latitude: ${selected.latitude.toFixed(6)} | Longitude: ${selected.longitude.toFixed(6)}`
                : "Tap a red fuel station marker or tap the map to select a location."}
          </Text>

          {!!message && (
            <Text
              style={{
                color: "#444",
                fontSize: 12,
                marginBottom: 8,
              }}
            >
              {searching ? "Searching..." : message}
            </Text>
          )}

          <TouchableOpacity
            onPress={confirmLocation}
            style={{
              backgroundColor: "#CC0A0A",
              padding: 14,
              borderRadius: 10,
            }}
          >
            <Text
              style={{
                color: "white",
                textAlign: "center",
                fontWeight: "bold",
                fontSize: 17,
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
