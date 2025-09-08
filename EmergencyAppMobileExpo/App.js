import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, TextInput, ScrollView, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { Audio } from "expo-av";
import { StatusBar } from "expo-status-bar";

export default function App() {
  const [role, setRole] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [reports, setReports] = useState([]);
  const [prevReportCount, setPrevReportCount] = useState(0);

  // Teacher form states
  const [emergencyType, setEmergencyType] = useState("Trauma");
  const [location, setLocation] = useState("");
  const [gender, setGender] = useState("Male");
  const [status, setStatus] = useState("Conscious");
  const [injury, setInjury] = useState("None");
  const [description, setDescription] = useState("");

  // Load reports from AsyncStorage
  useEffect(() => {
    (async () => {
      const savedReports = await AsyncStorage.getItem("reports");
      if (savedReports) {
        const parsedReports = JSON.parse(savedReports);
        setReports(parsedReports);
        setPrevReportCount(parsedReports.length);
      }
    })();
  }, []);

  // Save reports to AsyncStorage whenever reports change
  useEffect(() => {
    AsyncStorage.setItem("reports", JSON.stringify(reports));
  }, [reports]);

  // Play emergency sound if new report and role is SERT
  useEffect(() => {
    if (role === "SERT Member" && reports.length > prevReportCount) {
      (async () => {
        try {
          const sound = new Audio.Sound();
          await sound.loadAsync({ uri: "https://www.soundjay.com/button/beep-07.wav" });
          await sound.playAsync();
        } catch (err) {
          console.log("Audio play failed:", err);
        }
      })();
    }
    setPrevReportCount(reports.length);
  }, [reports, role, prevReportCount]);

  const handleLogin = (selectedRole) => {
    setRole(selectedRole);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setRole("");
    setIsLoggedIn(false);
  };

  const handleSendSignal = () => {
    if (!location) {
      Alert.alert("Error", "Please select a location.");
      return;
    }

    const now = new Date();
    const newReport = {
      id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      emergencyType,
      location,
      gender,
      status,
      injury,
      description,
      response: null,
      feedback: "",
      dateSubmitted: now.toLocaleDateString(),
      timeSubmitted: now.toLocaleTimeString("en-GB", { hour12: false }),
    };

    setReports((prev) => [...prev, newReport]);
    Alert.alert("🚨 Distress Signal Sent!", JSON.stringify(newReport, null, 2));

    // Reset form
    setLocation("");
    setInjury("None");
    setDescription("");
  };

  const handleRespond = (id, action) => {
    setReports((prev) =>
      prev.map((report) =>
        report.id === id
          ? {
              ...report,
              response: action,
              feedback:
                action === "Respond"
                  ? "✅ SERT are on the way! Help is coming!"
                  : "❌ SERT unable to respond at this time.",
            }
          : report
      )
    );
    Alert.alert("📩 Feedback Sent", `SERT chose to "${action}" for report ID: ${id}`);
  };

  // ------------------- LOGIN PAGE -------------------
  if (!isLoggedIn) {
    return (
      <View style={styles.loginContainer}>
        <Text style={styles.loginTitle}>TIGBAUAN NHS - SCHOOL EMERGENCY RESPONSE TEAM</Text>
        <Text style={styles.loginSubtitle}>SCHOOL BASED - EMERGENCY ALERT SYSTEM</Text>
        <Text style={styles.loginHeader}>🚨 Emergency Alert App</Text>
        <Text style={{ marginBottom: 20 }}>Please choose your role to log in:</Text>

        <TouchableOpacity style={styles.sertButton} onPress={() => handleLogin("SERT Member")}>
          <Text style={styles.sertButtonText}>Log in as SERT Member</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.teacherButton} onPress={() => handleLogin("Teacher")}>
          <Text style={styles.teacherButtonText}>Log in as Teacher</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ------------------- SERT DASHBOARD -------------------
  if (role === "SERT Member") {
    return (
      <View style={styles.dashboardContainer}>
        <Text style={styles.dashboardTitle}>Welcome, SERT Member!</Text>
        <Text>📜 History of Submitted Reports:</Text>
        <ScrollView style={{ marginTop: 20 }}>
          {reports.length === 0 ? (
            <Text>No reports yet.</Text>
          ) : (
            reports.map((report) => (
              <View key={report.id} style={styles.reportCard}>
                <Text><Text style={styles.bold}>Type:</Text> {report.emergencyType}</Text>
                <Text><Text style={styles.bold}>Location:</Text> {report.location}</Text>
                <Text><Text style={styles.bold}>Gender:</Text> {report.gender}</Text>
                <Text><Text style={styles.bold}>Status:</Text> {report.status}</Text>
                <Text><Text style={styles.bold}>Injury:</Text> {report.injury}</Text>
                <Text><Text style={styles.bold}>Description:</Text> {report.description}</Text>
                <Text><Text style={styles.bold}>Date Submitted:</Text> {report.dateSubmitted}</Text>
                <Text><Text style={styles.bold}>Time Submitted:</Text> {report.timeSubmitted}</Text>
                <Text><Text style={styles.bold}>Response:</Text> {report.response || "⏳ Pending"}</Text>

                {!report.response && (
                  <View style={{ flexDirection: "row", marginTop: 10 }}>
                    <TouchableOpacity
                      style={[styles.respondButton, { backgroundColor: "green" }]}
                      onPress={() => handleRespond(report.id, "Respond")}
                    >
                      <Text style={styles.respondButtonText}>✅ Respond</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.respondButton, { backgroundColor: "red" }]}
                      onPress={() => handleRespond(report.id, "Unable to Respond")}
                    >
                      <Text style={styles.respondButtonText}>❌ Unable</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ------------------- TEACHER DASHBOARD -------------------
  if (role === "Teacher") {
    return (
      <ScrollView contentContainerStyle={styles.dashboardContainer}>
        <Text style={styles.dashboardTitle}>Welcome, Teacher</Text>
        <Text>Please fill out the incident report:</Text>

        <Text style={styles.label}>Type of Emergency:</Text>
        <Picker selectedValue={emergencyType} onValueChange={setEmergencyType} style={styles.picker}>
          <Picker.Item label="Trauma" value="Trauma" />
          <Picker.Item label="Medical" value="Medical" />
        </Picker>

        <Text style={styles.label}>Specific Location:</Text>
        <Picker selectedValue={location} onValueChange={setLocation} style={styles.picker}>
          <Picker.Item label="Select location" value="" />
          <Picker.Item label="SHS BLDG. (1st floor)" value="SHS BLDG. (1st floor)" />
          <Picker.Item label="SHS BLDG. (2nd floor)" value="SHS BLDG. (2nd floor)" />
          <Picker.Item label="SHS BLDG. (3rd floor)" value="SHS BLDG. (3rd floor)" />
          <Picker.Item label="SHS BLDG. (4th floor)" value="SHS BLDG. (4th floor)" />
          <Picker.Item label="UNPAINTED BLDG. (1st floor)" value="UNPAINTED BLDG. (1st floor)" />
          <Picker.Item label="UNPAINTED BLDG. (2nd floor)" value="UNPAINTED BLDG. (2nd floor)" />
          {/* Add remaining locations similarly */}
        </Picker>

        <Text style={styles.label}>Gender of Patient:</Text>
        <Picker selectedValue={gender} onValueChange={setGender} style={styles.picker}>
          <Picker.Item label="Male" value="Male" />
          <Picker.Item label="Female" value="Female" />
        </Picker>

        <Text style={styles.label}>Patient Status:</Text>
        <Picker selectedValue={status} onValueChange={setStatus} style={styles.picker}>
          <Picker.Item label="Conscious" value="Conscious" />
          <Picker.Item label="Unconscious" value="Unconscious" />
        </Picker>

        <Text style={styles.label}>Injury (if applicable):</Text>
        <Picker selectedValue={injury} onValueChange={setInjury} style={styles.picker}>
          <Picker.Item label="None" value="None" />
          <Picker.Item label="Abrasion" value="Abrasion" />
          <Picker.Item label="Laceration" value="Laceration" />
          <Picker.Item label="Avulsion" value="Avulsion" />
          <Picker.Item label="Amputation" value="Amputation" />
          <Picker.Item label="Incision" value="Incision" />
          <Picker.Item label="Puncture" value="Puncture" />
        </Picker>

        <Text style={styles.label}>Additional Description:</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Enter details"
          multiline
          style={styles.textarea}
        />

        <TouchableOpacity style={styles.sendButton} onPress={handleSendSignal}>
          <Text style={styles.sendButtonText}>🚨 SEND DISTRESS SIGNAL</Text>
        </TouchableOpacity>

        <ScrollView style={{ marginTop: 20 }}>
          {reports
            .filter((r) => r.feedback && r.response && r.response !== "Pending")
            .map((r) => (
              <Text key={r.id} style={{ color: "lime", marginTop: 10 }}>
                {r.feedback}
              </Text>
            ))}
        </ScrollView>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return null;
}

// ------------------- STYLES -------------------
const styles = StyleSheet.create({
  loginContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#121212" },
  loginTitle: { color: "orange", fontSize: 24, marginBottom: 10, textAlign: "center" },
  loginSubtitle: { color: "gray", marginBottom: 20, textAlign: "center" },
  loginHeader: { color: "orange", fontSize: 28, marginBottom: 20, textAlign: "center" },
  sertButton: { backgroundColor: "orange", padding: 12, margin: 10, borderRadius: 8 },
  sertButtonText: { color: "black", fontWeight: "bold", fontSize: 16 },
  teacherButton: { backgroundColor: "black", padding: 12, margin: 10, borderRadius: 8, borderWidth: 2, borderColor: "orange" },
  teacherButtonText: { color: "orange", fontWeight: "bold", fontSize: 16 },
  dashboardContainer: { flex: 1, padding: 20, backgroundColor: "#121212" },
  dashboardTitle: { color: "orange", fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  reportCard: { backgroundColor: "#1e1e1e", padding: 15, borderRadius: 10, marginBottom: 15 },
  bold: { fontWeight: "bold" },
  respondButton: { padding: 10, marginRight: 10, borderRadius: 6 },
  respondButtonText: { color: "white", fontWeight: "bold" },
  logoutButton: { backgroundColor: "gray", padding: 12, marginTop: 20, borderRadius: 8, alignItems: "center" },
  logoutButtonText: { color: "white", fontWeight: "bold" },
  label: { color: "white", marginTop: 10 },
  picker: { backgroundColor: "#1e1e1e", color: "white", marginBottom: 10 },
  textarea: { borderWidth: 1, borderColor: "#ccc", padding: 10, borderRadius: 5, backgroundColor: "#1e1e1e", color: "white", marginBottom: 10, height: 80 },
  sendButton: { backgroundColor: "red", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 10 },
  sendButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
