"use client";
import React, { useState, useEffect } from "react";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function TestOTP() {
  const [phone, setPhone] = useState("+919999999999");
  const [status, setStatus] = useState("Idle");

  useEffect(() => {
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "test-btn", {
          size: "invisible",
          callback: () => console.log("Solved!"),
        });
        window.recaptchaVerifier.render();
      }
    } catch (e) {
      console.error("Init Error", e);
    }
  }, []);

  const handleSend = async () => {
    setStatus("Sending...");
    try {
      const result = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
      console.log("Success:", result);
      setStatus("Success! " + result.verificationId);
    } catch (err) {
      console.error("Fail:", err);
      setStatus("Error: " + err.code + " | " + err.message);
    }
  };

  return (
    <div style={{ padding: "50px", color: "white" }}>
      <h1>Test Firebase OTP</h1>
      <input 
        value={phone} 
        onChange={(e) => setPhone(e.target.value)} 
        style={{ color: "black", padding: "10px", paddingRight: "50px", display: "block", marginBottom: "20px" }}
      />
      <button 
        id="test-btn" 
        onClick={handleSend} 
        style={{ padding: "10px 20px", background: "green", color: "white" }}
      >
        Send OTP
      </button>
      <p style={{ marginTop: "20px" }}>Status: {status}</p>
    </div>
  );
}
