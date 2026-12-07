import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
<<<<<<< HEAD
import React, { useState } from "react";
import {
  Alert,
  Image,
  SafeAreaView,
=======
import { useState } from "react";

import { doc, getDoc, getFirestore, writeBatch } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";

import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
>>>>>>> Ayon
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

<<<<<<< HEAD
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
=======
import { SafeAreaView } from "react-native-safe-area-context";
>>>>>>> Ayon

import { app } from "../firebase/firebaseConfig";

const db = getFirestore(app);
<<<<<<< HEAD
=======
const storage = getStorage(app);

const QUOTA_BY_VEHICLE_TYPE: Record<string, number> = {
  "Motor Cars": 20,
  "Three-Wheelers": 15,
  Motorcycles: 5,
  Buses: 200,
  Vans: 40,
  "Land Vehicles": 40,
  "Motor Lorry": 1,
  "Special Purpose Vehicles": 40,
};

// Information tooltip component
function InfoHint({ message }: { message: string }) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={hintStyles.wrapper}>
      <Pressable
        style={hintStyles.icon}
        onHoverIn={() => setVisible(true)}
        onHoverOut={() => setVisible(false)}
        onPress={() => setVisible((previous) => !previous)}
        accessibilityRole="button"
        accessibilityLabel="Show information"
      >
        <Text style={hintStyles.iconText}>!</Text>
      </Pressable>

      {visible && (
        <View style={hintStyles.tooltip}>
          <Text style={hintStyles.tooltipText}>{message}</Text>
        </View>
      )}
    </View>
  );
}
>>>>>>> Ayon

export default function Register() {
  const router = useRouter();

  const [nic, setNic] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [phone, setPhone] = useState("");
  const [fuelType, setFuelType] = useState("");
<<<<<<< HEAD
  const [qrImage, setQrImge] = useState("");

  const pickImage = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission good");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      setQrImge(result.assets[0].uri);
    }
  };

  const registerUser = async () => {
    if (
      !ownerName ||
      !nic ||
      !phone ||
      !vehicleNumber ||
=======
  const [qrImage, setQrImage] = useState("");
  const [loading, setLoading] = useState(false);

  const uriToBlob = (uri: string): Promise<Blob> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => resolve(xhr.response as Blob);
      xhr.onerror = () =>
        reject(new Error("Could not read the selected QR image."));
      xhr.responseType = "blob";
      xhr.open("GET", uri, true);
      xhr.send(null);
    });
  // Select the QR image from the device gallery
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow access to your photo library to select the QR image.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        setQrImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Image picker error:", error);

      Alert.alert(
        "Image selection failed",
        "Unable to select the QR image. Please try again.",
      );
    }
  };

  // Upload the selected image to Firebase Storage.
  // Return the permanent download URL, not the local image URI.
  const uploadQRImage = async (
    imageUri: string,
    nicValue: string,
  ): Promise<string> => {
    let blob: Blob | undefined;

    try {
      blob = await uriToBlob(imageUri);

      const imageRef = ref(storage, `qrImages/${nicValue}/${Date.now()}.jpg`);

      await uploadBytes(imageRef, blob, {
        contentType: blob.type || "image/jpeg",
      });

      return await getDownloadURL(imageRef);
    } finally {
      if (blob && typeof (blob as any).close === "function") {
        (blob as any).close();
      }
    }
  };

  // Register the user
  const registerUser = async () => {
    if (loading) return;

    const cleanNic = nic.trim().toUpperCase();
    const cleanOwnerName = ownerName.trim();
    const cleanPhone = phone.trim();
    const cleanVehicleNumber = vehicleNumber.trim().toUpperCase();

    if (
      !cleanOwnerName ||
      !cleanNic ||
      !cleanPhone ||
      !cleanVehicleNumber ||
>>>>>>> Ayon
      !vehicleType ||
      !fuelType ||
      !qrImage
    ) {
<<<<<<< HEAD
      Alert.alert("Please fill the fields");
      return;
    }

    const nicRegex = /^(\d{9}[VvXx]|\d{12})$/;

    if (!nicRegex.test(nic.trim())) {
      Alert.alert("Invalid NIC");
      return;
    }

    const phoneRegex = /07\d{8}$/;

    if (!phoneRegex.test(phone)) {
      Alert.alert("Invalid Phone number");
      return;
    }

    // Phone number - exactly 10 digits
    const vehicleRegex = /^[A-Z0-9 -]{4,9}$/;

    if (!vehicleRegex.test(vehicleNumber.trim())) {
      Alert.alert(
        "Invalid Vehicle Number",
=======
      Alert.alert(
        "Missing information",
        "Please fill in all fields and select the QR image.",
      );
      return;
    }

    const assignedQuota = QUOTA_BY_VEHICLE_TYPE[vehicleType];

    if (assignedQuota === undefined) {
      Alert.alert(
        "Invalid vehicle category",
        "Please select a valid vehicle category.",
      );
      return;
    }

    // NIC validation
    const nicRegex = /^(\d{9}[VvXx]|\d{12})$/;

    if (!nicRegex.test(cleanNic)) {
      Alert.alert("Invalid NIC", "Please enter a valid NIC number.");
      return;
    }

    // Sri Lankan mobile number validation
    const phoneRegex = /^07\d{8}$/;

    if (!phoneRegex.test(cleanPhone)) {
      Alert.alert(
        "Invalid phone number",
        "Enter a valid 10-digit mobile number starting with 07.",
      );
      return;
    }

    // Vehicle number validation
    const vehicleRegex = /^[A-Z0-9 -]{4,9}$/;

    if (!vehicleRegex.test(cleanVehicleNumber)) {
      Alert.alert(
        "Invalid vehicle number",
>>>>>>> Ayon
        "Vehicle number must be 4 to 9 characters and can contain letters, numbers, spaces, and hyphens (-).",
      );
      return;
    }

<<<<<<< HEAD
    // Vehicle number - 5 to 7 characters

    try {
      if ((await getDoc(doc(db, "nicIndex", nic))).exists()) {
        return Alert.alert("Error", "Nic issue");
      }

      if ((await getDoc(doc(db, "phoneIndex", phone))).exists()) {
        return Alert.alert("Error", "phone number issue");
      }

      if ((await getDoc(doc(db, "vehicleIndex", vehicleNumber))).exists()) {
        return Alert.alert("Error", "Vehicel number issue");
      }

      await setDoc(doc(db, "users", nic), {
        ownerName,
        nic,
        phone,
        vehicleNumber,
        vehicleType: vehicleType,
        fuelType,
        qrImage,
        createdAt: new Date(),
      });

      await setDoc(doc(db, "nicIndex", nic), { exist: true });
      await setDoc(doc(db, "phoneIndex", phone), { exist: true });
      await setDoc(doc(db, "vehicleIndex", vehicleNumber), { exist: true });
=======
    setLoading(true);

    try {
      // Check whether the NIC already exists
      const nicDoc = await getDoc(doc(db, "nicIndex", cleanNic));

      if (nicDoc.exists()) {
        Alert.alert(
          "Registration error",
          "This NIC number is already registered.",
        );
        return;
      }

      // Check whether the phone number already exists
      const phoneDoc = await getDoc(doc(db, "phoneIndex", cleanPhone));

      if (phoneDoc.exists()) {
        Alert.alert(
          "Registration error",
          "This phone number is already registered.",
        );
        return;
      }

      // Check whether the vehicle number already exists
      const vehicleDoc = await getDoc(
        doc(db, "vehicleIndex", cleanVehicleNumber),
      );

      if (vehicleDoc.exists()) {
        Alert.alert(
          "Registration error",
          "This vehicle number is already registered.",
        );
        return;
      }

      // Upload the QR image first and get its permanent URL
      const qrImageUrl = await uploadQRImage(qrImage, cleanNic);

      // Write profile + uniqueness indexes atomically
      const batch = writeBatch(db);

      batch.set(doc(db, "users", cleanNic), {
        ownerName: cleanOwnerName,
        nic: cleanNic,
        phone: cleanPhone,

        // Login + security rules match on this (+94 format)
        phoneE164: "+94" + cleanPhone.slice(1),

        vehicleNumber: cleanVehicleNumber,
        vehicleType,
        fuelType,
        qrImageUrl,
        remainingQuota: assignedQuota,
        createdAt: new Date(),
      });

      batch.set(doc(db, "nicIndex", cleanNic), { exist: true });
      batch.set(doc(db, "phoneIndex", cleanPhone), { exist: true });
      batch.set(doc(db, "vehicleIndex", cleanVehicleNumber), { exist: true });

      await batch.commit();
>>>>>>> Ayon

      Alert.alert("Registration okay");
      router.push("/Login");
    } catch (error) {
      console.log(error);
<<<<<<< HEAD
      Alert.alert("something wrong");
      Alert.alert("Firestore Error", JSON.stringify(error));
=======

      Alert.alert(
        "Registration failed",
        (error as any)?.message ?? "Please try again.",
      );
    } finally {
      setLoading(false);
>>>>>>> Ayon
    }
  };

  return (
    <SafeAreaView style={styles.contain}>
      <ScrollView
        contentContainerStyle={styles.innerContainer}
        showsVerticalScrollIndicator={false}
      >
<<<<<<< HEAD
=======
        {/* Back button */}
>>>>>>> Ayon
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={30} color="white" />
        </TouchableOpacity>

        <Text style={styles.head1}>
          Please Register with correct Phone number, NIC, Owner name, Vehicle
          type.
        </Text>

        <Text style={styles.title}>Vehicle Registration....</Text>

<<<<<<< HEAD
        <TextInput
          placeholder="Owners name"
          style={styles.input}
          placeholderTextColor={"#808080"}
          value={ownerName}
          onChangeText={(text) => setOwnerName(text.replace(/[^A-Za-z ]/g, ""))}
        />

        <TextInput
          placeholder="NIC number"
          style={styles.input}
          placeholderTextColor="#808080"
          value={nic}
          autoCapitalize="characters"
          onChangeText={(text) =>
            setNic(text.toUpperCase().replace(/[^A-Z0-9]/g, ""))
          }
        />
        <TextInput
          placeholder="Vehicle number"
          style={styles.input}
          placeholderTextColor="#808080"
          value={vehicleNumber}
          autoCapitalize="characters"
          maxLength={9}
          onChangeText={(text) =>
            setVehicleNumber(text.toUpperCase().replace(/[^A-Z0-9 -]/g, ""))
          }
        />

        <TextInput
          placeholder="Phone number"
          keyboardType="phone-pad"
          style={styles.input}
          placeholderTextColor={"#808080"}
          value={phone}
          onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ""))}
        />

        {/* vehicel category*/}
        <View style={styles.fuelRowT}>
          <Text style={styles.fueltypeT}>Vehicel category</Text>
=======
        {/* Owner name */}
        <TextInput
          placeholder="Owners name"
          style={styles.input}
          placeholderTextColor="#808080"
          value={ownerName}
          onChangeText={(text) => setOwnerName(text.replace(/[^A-Za-z ]/g, ""))}
          editable={!loading}
        />

        {/* NIC number */}
        <View style={styles.inputWithInfo}>
          <TextInput
            placeholder="NIC number"
            style={styles.input}
            placeholderTextColor="#808080"
            value={nic}
            autoCapitalize="characters"
            onChangeText={(text) =>
              setNic(text.toUpperCase().replace(/[^A-Z0-9]/g, ""))
            }
            editable={!loading}
          />
          <InfoHint message="!!! Enter your correct Sri Lankan NIC number. You can use the old format with 9 digits followed by V or X, or the new 12-digit format. Incorrect NIC information may prevent registration." />
        </View>

        {/* Vehicle number */}
        <View style={styles.inputWithInfo}>
          <TextInput
            placeholder="Vehicle number"
            style={styles.input}
            placeholderTextColor="#808080"
            value={vehicleNumber}
            autoCapitalize="characters"
            maxLength={9}
            onChangeText={(text) =>
              setVehicleNumber(text.toUpperCase().replace(/[^A-Z0-9 -]/g, ""))
            }
            editable={!loading}
          />
          <InfoHint message="!!! Enter your correct vehicle registration number as shown on your vehicle registration documents. Check the letters, numbers and spacing carefully." />
        </View>

        {/* Phone number */}
        <View style={styles.inputWithInfo}>
          <TextInput
            placeholder="Phone number"
            keyboardType="phone-pad"
            style={styles.input}
            placeholderTextColor="#808080"
            value={phone}
            maxLength={10}
            onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ""))}
            editable={!loading}
          />
          <InfoHint message="!!! Enter a valid Sri Lankan mobile number with 10 digits, starting with 07. Make sure this is the phone number you intend to use for login." />
        </View>

        {/* Vehicle category */}
        <View style={styles.fuelRowT}>
          <View style={styles.optionHeading}>
            <Text style={styles.fueltypeT}>Vehicle category</Text>

            <InfoHint message="!!! Please select the correct vehicle category. Your fuel quota is assigned according to this selection. An incorrect selection may affect your quota and tracking data." />
          </View>
>>>>>>> Ayon

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Motor Cars")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Motor Cars" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Motor cars</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Three-Wheelers")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Three-Wheelers" && (
                <View style={styles.innerT} />
              )}
            </View>
            <Text style={styles.textRT}>Three-Wheelers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Motorcycles")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Motorcycles" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Motorcycles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Buses")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Buses" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Buses</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Vans")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Vans" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Vans</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Land Vehicles")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Land Vehicles" && (
                <View style={styles.innerT} />
              )}
            </View>
            <Text style={styles.textRT}>Land Vehicles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Motor Lorry")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Motor Lorry" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Motor Lorry</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setVehicleType("Special Purpose Vehicles")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {vehicleType === "Special Purpose Vehicles" && (
                <View style={styles.innerT} />
              )}
            </View>
            <Text style={styles.textRT}>Special Purpose Vehicles</Text>
          </TouchableOpacity>
        </View>

<<<<<<< HEAD
        {/* Fuel Type */}
        <View style={styles.fuelRowT}>
          <Text style={styles.fueltypeT}>Fuel Type</Text>
=======
        {/* Fuel type */}
        <View style={styles.fuelRowT}>
          <View style={styles.optionHeading}>
            <Text style={styles.fueltypeT}>Fuel Type</Text>

            <InfoHint message="!!! Please select the correct fuel type for your vehicle: Petrol or Diesel. An incorrect selection may affect your fuel records." />
          </View>
>>>>>>> Ayon

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setFuelType("Petrol")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {fuelType === "Petrol" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Petrol</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rowT}
            onPress={() => setFuelType("Diesel")}
<<<<<<< HEAD
=======
            disabled={loading}
>>>>>>> Ayon
          >
            <View style={styles.outerT}>
              {fuelType === "Diesel" && <View style={styles.innerT} />}
            </View>
            <Text style={styles.textRT}>Diesel</Text>
          </TouchableOpacity>
        </View>

<<<<<<< HEAD
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          {qrImage ? (
            <Image source={{ uri: qrImage }} style={styles.carImage} />
          ) : (
            <>
              <Ionicons name="image-outline" size={40} color="#666" />
              <Text>Select The QR </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.button2} onPress={registerUser}>
          <Text style={styles.buttonText}>Register</Text>
=======
        {/* QR image selection */}
        <View style={styles.qrUploadWrapper}>
          <TouchableOpacity
            style={styles.imageButton}
            onPress={pickImage}
            disabled={loading}
          >
            {qrImage ? (
              <Image
                source={{ uri: qrImage }}
                style={styles.carImage}
                resizeMode="contain"
              />
            ) : (
              <>
                <Ionicons name="image-outline" size={40} color="#666" />
                <Text>Select The QR</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.qrInfoIcon}>
            <InfoHint message="!!! Upload the correct QR code image associated with your vehicle. Make sure the image is clear, complete and readable." />
          </View>
        </View>

        {/* Register button */}
        <TouchableOpacity
          style={[styles.button2, loading && styles.buttonDisabled]}
          onPress={registerUser}
          disabled={loading}
        >
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#8B0000" />
              <Text style={styles.buttonText}> Registering...</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Register</Text>
          )}
>>>>>>> Ayon
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contain: {
    flex: 1,
    backgroundColor: "#8B0000",
  },

  innerContainer: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 50,
  },

  head1: {
    paddingHorizontal: 20,
    fontWeight: "bold",
    fontSize: 15,
    marginTop: 5,
    textAlign: "center",
    fontFamily: "serif",
    color: "#fff",
    lineHeight: 30,
  },

  title: {
    color: "#FFA500",
    fontWeight: "bold",
    fontSize: 25,
    padding: 10,
  },

  input: {
    fontSize: 15,
    height: 50,
    width: "85%",
    borderRadius: 10,
    backgroundColor: "#fff",
    marginTop: 20,
    paddingHorizontal: 15,
    fontStyle: "italic",
  },

  fuelRowT: {
    width: "100%",
    paddingLeft: 40,
    marginTop: 25,
  },

  fueltypeT: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
<<<<<<< HEAD
    marginBottom: 15,
  },
=======
    marginBottom: 0,
  },

  optionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

>>>>>>> Ayon
  rowT: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
<<<<<<< HEAD
=======

>>>>>>> Ayon
  outerT: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
<<<<<<< HEAD
=======

>>>>>>> Ayon
  innerT: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#FFA500",
  },
<<<<<<< HEAD
=======

>>>>>>> Ayon
  textRT: {
    color: "#fff",
    fontSize: 18,
    marginLeft: 10,
  },
<<<<<<< HEAD
=======

>>>>>>> Ayon
  button2: {
    backgroundColor: "#FFA500",
    paddingVertical: 20,
    paddingHorizontal: 100,
    borderRadius: 8,
    elevation: 3,
  },
<<<<<<< HEAD
=======

  buttonDisabled: {
    opacity: 0.7,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

>>>>>>> Ayon
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#8B0000",
    textAlign: "center",
  },
<<<<<<< HEAD
=======

>>>>>>> Ayon
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    zIndex: 100,
  },
<<<<<<< HEAD
=======

>>>>>>> Ayon
  carImage: {
    width: "100%",
    height: 180,
    borderRadius: 15,
  },
<<<<<<< HEAD
  imageButton: {
    width: "85%",
=======

  imageButton: {
    width: "100%",
>>>>>>> Ayon
    height: 180,
    backgroundColor: "#fff",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
<<<<<<< HEAD
    marginTop: 20,
    marginBottom: 20,
  },
  imagePreivie: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
=======
    marginTop: 0,
    marginBottom: 0,
    overflow: "hidden",
  },

  qrUploadWrapper: {
    width: "85%",
    position: "relative",
    marginTop: 20,
    marginBottom: 20,
  },

  qrInfoIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 100,
  },
  inputWithInfo: {
    width: "85%",
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    position: "relative",
    zIndex: 10,
  },

  inputField: {
    flex: 1,
    fontSize: 15,
    height: 50,
    borderRadius: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingRight: 45,
    fontStyle: "italic",
  },
});

// Tooltip styles
const hintStyles = StyleSheet.create({
  wrapper: {
    position: "relative",
    marginLeft: 9,
    zIndex: 100,
  },

  icon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FFA500",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  iconText: {
    color: "#8B0000",
    fontSize: 15,
    fontWeight: "900",
  },

  tooltip: {
    position: "absolute",
    bottom: 30,
    left: -10,
    width: 240,
    backgroundColor: "#333333",
    padding: 12,
    borderRadius: 8,
    zIndex: 999,
    elevation: 8,
  },

  tooltipText: {
    color: "#FFFFFF",
    fontSize: 12,
    lineHeight: 19,
    fontWeight: "500",
>>>>>>> Ayon
  },
});
