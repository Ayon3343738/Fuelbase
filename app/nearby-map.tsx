import { StyleSheet, View } from "react-native";
import MapView from "react-native-maps";

export default function NearbyMap() {
  return (
    <View style={styles.container}>
      <View style={styles.mapFrame}>
        <MapView style={styles.map} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 15,
  },

  mapFrame: {
    flex: 1,
    borderWidth: 3,
    borderColor: "#D00000",
    borderRadius: 12,
    overflow: "hidden",
  },

  map: {
    flex: 1,
  },
});
