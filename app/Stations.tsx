import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { ComponentProps } from "react";
import { useNic } from "../hooks/use-nic";

import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import NearbyMap from "../components/nearby-map";

type IconName = ComponentProps<typeof Ionicons>["name"];

const NAV_ITEMS: {
  label: string;
  icon: IconName;
  iconOutline: IconName;
  route: string;
}[] = [
  {
    label: "Home",
    icon: "home",
    iconOutline: "home-outline",
    route: "/main",
  },
  {
    label: "Stations",
    icon: "location",
    iconOutline: "location-outline",
    route: "/Stations",
  },
  {
    label: "History",
    icon: "time",
    iconOutline: "time-outline",
    route: "/History",
  },
  {
    label: "Profile",
    icon: "person",
    iconOutline: "person-outline",
    route: "/ProfileScreen",
  },
];

export default function Stations() {
  const router = useRouter();
  const pathname = usePathname();
  const { nic } = useNic();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#E00000" />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Fuel Stations</Text>

          <Text style={styles.subtitle}>Find nearby fuel stations</Text>
        </View>

        {/* Google Maps */}
        <View style={styles.content}>
          <View style={styles.mapHeader}>
            <Ionicons name="location" size={23} color="#E00000" />

            <Text style={styles.mapTitle}>Nearby Stations</Text>
          </View>

          <View style={styles.mapFrame}>
            <NearbyMap />
          </View>
        </View>

        {/* Bottom Navigation */}
        <View style={styles.bottnav}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.route;

            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.navItem, isActive && styles.navItemActive]}
                activeOpacity={0.7}
                onPress={() => {
                  if (isActive) return;

                  router.push({
                    pathname: item.route as any,
                    params: {
                      nic: nic ?? "",
                    },
                  });
                }}
              >
                <Ionicons
                  name={isActive ? item.icon : item.iconOutline}
                  size={30}
                  color={isActive ? "#E00000" : "#FFFFFF"}
                />

                <Text
                  style={[styles.navText, isActive && styles.navTextActive]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#E00000",
  },

  container: {
    flex: 1,
    backgroundColor: "#E00000",
    paddingHorizontal: 20,
  },

  header: {
    height: 105,
    justifyContent: "center",
    paddingLeft: 10,
    paddingTop: 10,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
  },

  subtitle: {
    color: "#FFFFFF",
    fontSize: 15,
    marginTop: 5,
  },

  content: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    marginBottom: 10,
    overflow: "hidden",
    padding: 10,
  },

  mapHeader: {
    height: 45,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
  },

  mapTitle: {
    color: "#C90000",
    fontSize: 20,
    fontWeight: "700",
    marginLeft: 8,
  },

  mapFrame: {
    flex: 1,
    borderWidth: 3,
    borderColor: "#D00000",
    borderRadius: 15,
    overflow: "hidden",
  },

  bottnav: {
    height: 85,
    backgroundColor: "#E00000",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 3,
    paddingBottom: 5,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 18,
  },

  navItemActive: {
    backgroundColor: "#FFFFFF",
  },

  navText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },

  navTextActive: {
    color: "#E00000",
    fontWeight: "700",
  },
});
