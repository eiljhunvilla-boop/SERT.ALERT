import React, { useState } from "react";
import { auth, db, serverTimestamp } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function Auth() {
  const [mode, setMode] = useState("login"); // login or register
  const [role, setRole] = useState("teacher"); // teacher or sert
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", cred.user.uid), {
        fullName,
        email,
        role,
        approved: role === "teacher" ? true : false,
        createdAt: serverTimestamp(),
      });
      alert("Account created!");
    } catch (err) {
      alert("Error: " + err.message);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      alert("Login failed: " + err.message);
    }
  }

  return (
    <div className="app">
      <h1 style={{ color: "orange" }}>
        TIGBAUAN NHS - SCHOOL EMERGENCY RESPONSE TEAM
      </h1>
      <h3 style={{ color: "gray" }}>SCHOOL BASED - EMERGENCY ALERT SYSTEM</h3>

      <div className="card" style={{ marginTop: "20px" }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <button onClick={() => setMode("login")}>Login</button>
          <button onClick={() => setMode("register")}>Register</button>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              required
            />
            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              required
            />
            <button type="submit">Log in</button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full Name"
              onChange={(e) => setFullName(e.target.value)}
              value={fullName}
              required
            />
            <input
              type="email"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              required
            />
            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              required
            />
            <div>
              <label>
                <input
                  type="radio"
                  checked={role === "teacher"}
                  onChange={() => setRole("teacher")}
                />
                Teacher
              </label>
              <label>
                <input
                  type="radio"
                  checked={role === "sert"}
                  onChange={() => setRole("sert")}
                />
                SERT Member
              </label>
            </div>
            <button type="submit">Register</button>
          </form>
        )}
      </div>
    </div>
  );
}
