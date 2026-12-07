<<<<<<< HEAD

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLOURS = {
  yellow: "#FFC107",
  yellowLight: "#FFF3CD",
  yellowDark: "#B8860B",
  red: "#E53935",
  redLight: "#FDE8E7",
  redDark: "#8E1C1C",
  white: "#FFFFFF",
};

export default function HoomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.cardLabel}>Hello name</Text>

        <View style={[styles.card, styles.cardquata]}>
          <View style={styles.quata12}>
            <Text style={styles.cardLabel}>Remaining Quata</Text>

            <Text style={styles.quataValue}>20.00L</Text>
          </View>

          <View style={styles.quatawrap}>
            <Ionicons name="water" size={26} color={COLOURS.yellow} />
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.card, styles.cardquata]}
          onPress={() => router.push("/Login")}
        >
          <Text style={styles.tranlab}>Add transaction</Text>
        </TouchableOpacity>

        <View style={styles.space} />

        <View style={styles.botnav}>
          <NavButton
            icon="home"
            label="Home"
            active
            onPress={() => router.push("/Login")}
          />

          <NavButton
            icon="location"
            label="Maps"
            active
            onPress={() => router.push("/Login")}
          />

          <NavButton
            icon="pie-chart"
            label="Transactions"
            active
            onPress={() => router.push("/Login")}
          />

          <NavButton
            icon="person"
            label="Profile"
            active
            onPress={() => router.push("/ProfileScreen")}
          />
=======
import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Change these routes to match your real files in the app folder
const NAV_ITEMS = [
  { label: "Home", icon: "home", route: "/" },
  { label: "Stations", icon: "location", route: "/Stations" },
  { label: "History", icon: "time", route: "/History" },
  { label: "Profile", icon: "person", route: "/ProfileScreen" },
];

export default function MainScreen() {
  const router = useRouter();
  const pathname = usePathname();

  const username = "name";
  const remainingQuata = 20.0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#E00000" />
      <View style={styles.contain}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {username}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.quotacard}>
            <Text style={styles.quatatitle}>Remaining Quota</Text>
            <Text>{remainingQuata.toFixed(2)}L</Text>
          </View>

          <TouchableOpacity
            style={styles.trancard}
            activeOpacity={0.8}
            onPress={() => router.push("/Login")}
          >
            <Text style={styles.tranText}>Add Transaction</Text>
            <View style={styles.tranIcon}>
              <Ionicons name="swap-horizontal" size={40} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.bottnav}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.route;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.navItem, isActive && styles.navItemActive]}
                activeOpacity={0.7}
                onPress={() => {
                  if (!isActive) router.push(item.route);
                }}
              >
                <Ionicons
                  name={isActive ? item.icon : `${item.icon}-outline`}
                  size={36}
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
>>>>>>> Ayon
        </View>
      </View>
    </SafeAreaView>
  );
}
<<<<<<< HEAD
function NavButton({
  icon,
  label,
  active = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: String;
  active?: boolean;
  onPress: () => void;
}) {
  const color = active ? COLOURS.red : COLOURS.yellowDark;

  return (
    <TouchableOpacity
      style={styles.navButton}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={22} color={color} />

      <Text
        style={[styles.navLabel, { color: color }]}
        numberOfLines={1}
      ></Text>
    </TouchableOpacity>
  );
}
=======
>>>>>>> Ayon

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
<<<<<<< HEAD
    backgroundColor: COLOURS.white,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: COLOURS.redDark,
  },
  card: {
    borderRadius: 16,
    padding: 38,
    marginBottom: 16,
=======
    backgroundColor: "#E00000",
  },
  contain: {
    flex: 1,
    backgroundColor: "#E00000",
    paddingHorizontal: 20,
  },
  header: {
    height: 120,
    justifyContent: "center",
    paddingLeft: 25,
    paddingTop: 15,
  },
  greeting: {
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "700",
  },
  content: {
    flex: 1,
    paddingTop: 65,
  },
  quotacard: {
    backgroundColor: "#FFFFFF",
    height: 145,
    borderRadius: 25,
    paddingHorizontal: 30,
    justifyContent: "center",
    marginBottom: 25,
  },
  quatatitle: {
    color: "#C90000",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 7,
  },
  trancard: {
    backgroundColor: "#FFFFFF",
    height: 145,
    borderRadius: 25,
    paddingHorizontal: 30,
>>>>>>> Ayon
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
<<<<<<< HEAD
  cardquata: {
    backgroundColor: COLOURS.yellowLight,
    borderWidth: 1,
    borderColor: COLOURS.yellow,
  },
  quata12: {
    fontSize: 25,
    color: COLOURS.yellowDark,
    marginBottom: 6,
  },
  cardLabel: {
    fontSize: 30,
    color: COLOURS.yellowDark,
    marginBottom: 35,
    marginTop: 10,
  },
  quatawrap: {
    flexShrink: 1,
  },
  quataValue: {
    fontSize: 25,
    fontWeight: "800",
    color: COLOURS.yellowDark,
  },
  tranlab: {
    fontSize: 25,
    fontWeight: "600",
    color: COLOURS.redDark,
  },
  space: {
    flex: 1,
  },
  botnav: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLOURS.yellowLight,
  },
  navLabel: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
  },
  navButton: {
    flex: 1,
    alignItems: "center",
=======
  tranText: {
    color: "#C90000",
    fontSize: 26,
    fontWeight: "700",
    flexShrink: 1,
  },
  tranIcon: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: "#E00000",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  bottnav: {
    height: 95,
    backgroundColor: "#E00000",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
    paddingBottom: 5,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 18,
  },
  navItemActive: {
    backgroundColor: "#FFFFFF", // white pill behind the active tab
  },
  navText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  navTextActive: {
    color: "#E00000",
    fontWeight: "700",
>>>>>>> Ayon
  },
});
