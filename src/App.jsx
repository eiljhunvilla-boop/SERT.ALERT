import React, { useState, useEffect } from "react";

export default function App() {
  const [role, setRole] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Shared state for reports (loaded from localStorage)
  const [reports, setReports] = useState([]);
  const [prevReportCount, setPrevReportCount] = useState(0);

  useEffect(() => {
    const savedReports = localStorage.getItem("reports");
    if (savedReports) {
      const parsedReports = JSON.parse(savedReports);
      setReports(parsedReports);
      setPrevReportCount(parsedReports.length);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("reports", JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "reports") {
        const updatedReports = JSON.parse(e.newValue || "[]");
        setReports(updatedReports);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Play emergency sound on SERT side
  useEffect(() => {
    if (role === "SERT Member" && reports.length > prevReportCount) {
      const audio = new Audio("https://www.soundjay.com/button/beep-07.wav");
      audio.play().catch((err) => console.log("Audio play failed:", err));
    }
    setPrevReportCount(reports.length);
  }, [reports, role, prevReportCount]);

  // Teacher form states
  const [emergencyType, setEmergencyType] = useState("Trauma");
  const [location, setLocation] = useState("");
  const [gender, setGender] = useState("Male");
  const [status, setStatus] = useState("Conscious");
  const [injury, setInjury] = useState("None");
  const [description, setDescription] = useState("");

  const handleLogin = (selectedRole) => {
    setRole(selectedRole);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setRole("");
    setIsLoggedIn(false);
  };

  const handleSendSignal = () => {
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
      dateSubmitted: now.toLocaleDateString(), // e.g., 9/8/2025
      timeSubmitted: now.toLocaleTimeString("en-GB", { hour12: false }), // military time
    };

    setReports((prev) => [...prev, newReport]);

    alert(
      "🚨 Distress Signal Sent!\n\n" + JSON.stringify(newReport, null, 2)
    );

    setLocation("");
    setInjury("None");
    setDescription("");
  };

  // SERT responds to a report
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

    alert(
      `📩 Feedback sent to Teacher:\nSERT chose to "${action}" for report ID: ${id}`
    );
  };

  // Login Page
  if (!isLoggedIn) {
    return (
      <div
        style={{
          backgroundColor: "#121212",
          color: "white",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "20px",
        }}
      >
        <h1 style={{ color: "orange", fontSize: "2rem", marginBottom: "10px" }}>
          TIGBAUAN NHS - SCHOOL EMERGENCY RESPONSE TEAM
        </h1>
        <h3 style={{ color: "gray", marginBottom: "40px" }}>
          SCHOOL BASED - EMERGENCY ALERT SYSTEM
        </h3>
        <h2 style={{ color: "orange", fontSize: "2.5rem" }}>
          🚨 Emergency Alert App
        </h2>
        <p style={{ marginBottom: "20px" }}>Please choose your role to log in:</p>

        <button
          style={{
            backgroundColor: "orange",
            color: "black",
            padding: "12px 24px",
            margin: "10px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1.1rem",
            fontWeight: "bold",
          }}
          onClick={() => handleLogin("SERT Member")}
        >
          Log in as SERT Member
        </button>

        <button
          style={{
            backgroundColor: "black",
            color: "orange",
            padding: "12px 24px",
            margin: "10px",
            border: "2px solid orange",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1.1rem",
            fontWeight: "bold",
          }}
          onClick={() => handleLogin("Teacher")}
        >
          Log in as Teacher
        </button>
      </div>
    );
  }

  // SERT Dashboard
  if (role === "SERT Member") {
    return (
      <div
        style={{
          backgroundColor: "#121212",
          color: "white",
          minHeight: "100vh",
          textAlign: "center",
          padding: "40px",
        }}
      >
        <h1 style={{ color: "orange" }}>Welcome, SERT Member!</h1>
        <p>📜 History of Submitted Reports:</p>

        {reports.length === 0 ? (
          <p style={{ marginTop: "20px" }}>No reports yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {reports.map((report) => (
              <li
                key={report.id}
                style={{
                  background: "#1e1e1e",
                  margin: "15px 0",
                  padding: "15px",
                  borderRadius: "10px",
                  textAlign: "left",
                }}
              >
                <p>
                  <strong>Type:</strong> {report.emergencyType}
                </p>
                <p>
                  <strong>Location:</strong> {report.location}
                </p>
                <p>
                  <strong>Gender:</strong> {report.gender}
                </p>
                <p>
                  <strong>Status:</strong> {report.status}
                </p>
                <p>
                  <strong>Injury:</strong> {report.injury}
                </p>
                <p>
                  <strong>Description:</strong> {report.description}
                </p>
                <p>
                  <strong>Date Submitted:</strong> {report.dateSubmitted}
                </p>
                <p>
                  <strong>Time Submitted:</strong> {report.timeSubmitted}
                </p>
                <p>
                  <strong>Response:</strong> {report.response ? report.response : "⏳ Pending"}
                </p>

                {!report.response && (
                  <div>
                    <button
                      style={{
                        backgroundColor: "green",
                        color: "white",
                        padding: "8px 16px",
                        margin: "5px",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                      onClick={() => handleRespond(report.id, "Respond")}
                    >
                      ✅ Respond
                    </button>

                    <button
                      style={{
                        backgroundColor: "red",
                        color: "white",
                        padding: "8px 16px",
                        margin: "5px",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                      onClick={() => handleRespond(report.id, "Unable to Respond")}
                    >
                      ❌ Unable to Respond
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        <button
          style={{
            backgroundColor: "gray",
            color: "white",
            padding: "10px 20px",
            marginTop: "20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
          onClick={handleLogout}
        >
          Log Out
        </button>
      </div>
    );
  }

  // Teacher Dashboard
  if (role === "Teacher") {
    return (
      <div
        style={{
          backgroundColor: "#121212",
          color: "white",
          minHeight: "100vh",
          textAlign: "center",
          padding: "40px",
        }}
      >
        <h1 style={{ color: "orange" }}>Welcome, Teacher</h1>
        <p>Please fill out the incident report:</p>

        {/* Emergency Type */}
        <div style={{ marginBottom: "15px" }}>
          <label>Type of Emergency: </label>
          <select value={emergencyType} onChange={(e) => setEmergencyType(e.target.value)}>
            <option>Trauma</option>
            <option>Medical</option>
          </select>
        </div>

        {/* Specific Location Dropdown */}
        <div style={{ marginBottom: "15px" }}>
          <label>Specific Location: </label>
          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">Select location</option>
            <option>SHS BLDG. (1st floor)</option>
            <option>SHS BLDG. (2nd floor)</option>
            <option>SHS BLDG. (3rd floor)</option>
            <option>SHS BLDG. (4th floor)</option>
            <option>UNPAINTED BLDG. (1st floor)</option>
            <option>UNPAINTED BLDG. (2nd floor)</option>
            <option>UNPAINTED BLDG. (3rd floor)</option>
            <option>UNPAINTED BLDG. (4th floor)</option>
            <option>TWO STOREY BUILDING (GROUND FLOOR - STE)</option>
            <option>TWO STOREY BUILDING (2ND FLOOR - SPJ)</option>
            <option>TWO STOREY BUILDING (2ND FLOOR - SPA)</option>
            <option>DUYAN TEEN CENTER</option>
            <option>SCIENCE BLDG.</option>
            <option>ADMIN. PRINCIPAL'S OFFICE</option>
            <option>MINI FOREST</option>
            <option>GRANDSTAND</option>
            <option>GARANASIUM</option>
            <option>OLD GYM</option>
            <option>TENNIS COURT</option>
            <option>TLE BUILDING</option>
            <option>CANTEEN 1</option>
            <option>CANTEEN 2</option>
            <option>TLE BLDG (GROUND FLOOR)</option>
            <option>TLE BLDG (2ND FLOOR)</option>
            <option>DANCE STUDIO</option>
            <option>TLE BLDG. VELEZ HALL</option>
            <option>BAHAY NI KUYA</option>
            <option>CLINIC</option>
          </select>
        </div>

        {/* Gender */}
        <div style={{ marginBottom: "15px" }}>
          <label>Gender of Patient: </label>
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option>Male</option>
            <option>Female</option>
          </select>
        </div>

        {/* Status */}
        <div style={{ marginBottom: "15px" }}>
          <label>Patient Status: </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Conscious</option>
            <option>Unconscious</option>
          </select>
        </div>

        {/* Injury */}
        <div style={{ marginBottom: "15px" }}>
          <label>Injury (if applicable): </label>
          <select value={injury} onChange={(e) => setInjury(e.target.value)}>
            <option>None</option>
            <option>Abrasion</option>
            <option>Laceration</option>
            <option>Avulsion</option>
            <option>Amputation</option>
            <option>Incision</option>
            <option>Puncture</option>
          </select>
        </div>

        {/* Description */}
        <div style={{ marginBottom: "15px" }}>
          <label>Additional Description: </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter details"
            rows="3"
            style={{ width: "80%" }}
          />
        </div>

        {/* Send Button */}
        <button
          style={{
            backgroundColor: "red",
            color: "white",
            padding: "16px 32px",
            marginTop: "20px",
            border: "none",
            borderRadius: "10px",
            cursor: "pointer",
            fontSize: "1.5rem",
            fontWeight: "bold",
          }}
          onClick={handleSendSignal}
        >
          🚨 SEND DISTRESS SIGNAL
        </button>

        {reports
          .filter((r) => r.feedback && r.response && r.response !== "Pending") 
          .map((r) => (
            <p key={r.id} style={{ color: "lime", marginTop: "15px" }}>
              {r.feedback}
            </p>
          ))}

        <br />
        <button
          style={{
            backgroundColor: "gray",
            color: "white",
            padding: "10px 20px",
            marginTop: "20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
          onClick={handleLogout}
        >
          Log Out
        </button>
      </div>
    );
  }

  return null;
}
