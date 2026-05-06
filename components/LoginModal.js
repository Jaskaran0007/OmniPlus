"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

// ─── Friendly error messages ──────────────────────────────────────────────────
const ERROR_MAP = {
  "auth/invalid-app-credential":
    "reCAPTCHA verification failed. Hard-refresh (Cmd+Shift+R) and try again.",
  "auth/too-many-requests":
    "Too many SMS requests. Please wait ~1 hour before retrying with this number.",
  "auth/invalid-phone-number": "Enter a valid 10-digit Indian mobile number.",
  "auth/invalid-verification-code": "Incorrect OTP. Please try again.",
  "auth/code-expired": "OTP expired. Please request a new one.",
  "auth/email-already-in-use": "This email is already registered. Try signing in.",
  "auth/user-not-found": "No account found with this email.",
  "auth/wrong-password": "Wrong password. Please try again.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/billing-not-enabled": "SMS requires Firebase Blaze plan. Use Google or Email instead.",
  "auth/captcha-check-failed": "reCAPTCHA check failed. Refresh and try again.",
  "auth/network-request-failed": "Network error. Check your connection and retry.",
  "auth/popup-closed-by-user": "Sign-in popup was closed. Please try again.",
};
const getErr = (e) =>
  ERROR_MAP[e?.code] || e?.message || "Something went wrong. Please try again.";

// ─── reCAPTCHA helpers ────────────────────────────────────────────────────────
// Using "normal" visible reCAPTCHA. Firebase's backend actively blocks invisible
// reCAPTCHA tokens on localhost for real OTP requests to prevent abuse.

function resetRecaptchaGlobal() {
  try {
    if (window.recaptchaVerifier) {
      window.recaptchaVerifier.clear();
      window.recaptchaVerifier = null;
    }
  } catch (_) {}
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function LoginModal({ isOpen, onClose, selectedService }) {
  const router = useRouter();

  const [tab, setTab] = useState("phone");
  const [phoneStep, setPhoneStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [confirmResult, setConfirmResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "unset";
      resetRecaptchaGlobal();
      return;
    }
    document.body.style.overflow = "hidden";
    setTab("phone");
    setPhoneStep(1);
    setPhone("");
    setOtp("");
    setEmail("");
    setPassword("");
    setError("");
    setLoading(false);
    setConfirmResult(null);

    return () => {
      document.body.style.overflow = "unset";
      resetRecaptchaGlobal();
    };
  }, [isOpen]);

  const onSuccess = () => {
    onClose();
    if (selectedService) router.push(`/service/${selectedService}`);
  };

  // ── Google Sign-In ─────────────────────────────────────────────────────────
  const handleGoogle = async () => {
    try {
      setLoading(true);
      setError("");
      await signInWithPopup(auth, googleProvider);
      onSuccess();
    } catch (e) {
      setError(getErr(e));
      setLoading(false);
    }
  };

  // ── Send OTP ───────────────────────────────────────────────────────────────
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (phone.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setError("");
    setLoading(true);
    
    // Guarantee clean slate for invisible reCAPTCHA
    resetRecaptchaGlobal();
    
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "normal",
          callback: () => { console.log("[OTP] reCAPTCHA Solved!"); }
        });
        await window.recaptchaVerifier.render();
      }
      
      console.log("[OTP] Calling signInWithPhoneNumber for +91" + phone);
      const result = await signInWithPhoneNumber(auth, `+91${phone}`, window.recaptchaVerifier);
      
      console.log("[OTP] ConfirmationResult received:", result?.verificationId);
      if (!result?.verificationId) {
        throw new Error("SMS may not have been sent — no verificationId returned.");
      }
      setConfirmResult(result);
      setPhoneStep(2);
    } catch (e) {
      console.error("[OTP] Error sending OTP:", e.code, e.message);
      setError(getErr(e));
      resetRecaptchaGlobal();
    } finally {
      setLoading(false);
    }
  };

  // ── Verify OTP ─────────────────────────────────────────────────────────────
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Enter the 6-digit OTP.");
      return;
    }
    if (!confirmResult) {
      setError("Session expired. Please go back and request a new OTP.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await confirmResult.confirm(otp);
      onSuccess();
    } catch (e) {
      console.error("verifyOTP:", e.code, e.message);
      setError(getErr(e));
      setLoading(false);
    }
  };

  // ── Back / Resend ──────────────────────────────────────────────────────────
  const handleBack = () => {
    setPhoneStep(1);
    setOtp("");
    setError("");
    setConfirmResult(null);
    resetRecaptchaGlobal();
  };

  // ── Email Auth ─────────────────────────────────────────────────────────────
  const handleEmail = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      if (isNewUser) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
      onSuccess();
    } catch (e) {
      setError(getErr(e));
      setLoading(false);
    }
  };

  const tabCls = (t) =>
    `flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
      tab === t ? "bg-[#00A699] text-white shadow-md" : "text-gray-400 hover:text-white"
    }`;

  return (
    <>
      <div 
        id="recaptcha-container"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[99999] scale-90 sm:scale-100 origin-bottom"
      ></div>

      <div
        className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-lg transition-opacity duration-200 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={isOpen ? onClose : undefined}
      >
        <div
          className="relative w-[95%] max-w-md bg-[#1F2833] rounded-[2rem] border border-white/10 shadow-2xl p-8 text-center"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all hover:rotate-90"
            aria-label="Close"
          >
            ✕
          </button>

          <h2 className="text-3xl font-extrabold text-white mb-1">Welcome to OmniPlus</h2>
          <p className="text-gray-400 text-sm mb-7">Sign in to book a service instantly</p>

          {/* Error banner */}
          {error && (
            <div className="mb-5 p-3 bg-[#FF5A5F]/10 border border-[#FF5A5F]/30 rounded-xl text-[#FF5A5F] text-sm text-left leading-relaxed">
              {error}
            </div>
          )}

          {/* Google */}
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 py-3.5 px-5 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all hover:scale-[1.02] active:scale-95 shadow-lg disabled:opacity-50 mb-5"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-gray-600 text-xs font-semibold uppercase tracking-widest">or</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          {/* Tab switcher */}
          <div className="flex gap-1 bg-black/20 p-1 rounded-2xl mb-6">
            <button
              className={tabCls("phone")}
              onClick={() => { setTab("phone"); setPhoneStep(1); setError(""); }}
            >
              📱 Phone OTP
            </button>
            <button
              className={tabCls("email")}
              onClick={() => { setTab("email"); setError(""); }}
            >
              ✉️ Email
            </button>
          </div>

          {/* ── Phone Step 1: Enter number ── */}
          {tab === "phone" && phoneStep === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="flex items-center bg-black/30 border border-white/10 rounded-2xl focus-within:border-[#00A699] transition-colors overflow-hidden">
                <span className="pl-4 pr-2 text-gray-300 font-bold text-base shrink-0 select-none">+91</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  className="flex-1 bg-transparent py-4 pr-4 text-white placeholder-gray-600 focus:outline-none text-base font-medium"
                  placeholder="Enter 10-digit mobile number"
                  required
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={loading || phone.length !== 10}
                className="w-full bg-[#00A699] hover:bg-[#008c82] disabled:opacity-40 text-white font-bold py-4 rounded-2xl text-base transition-all hover:scale-[1.02] active:scale-95 shadow-[0_8px_20px_-8px_#00A699] disabled:hover:scale-100"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending OTP…
                  </span>
                ) : "Send OTP →"}
              </button>
            </form>
          )}

          {/* ── Phone Step 2: Enter OTP ── */}
          {tab === "phone" && phoneStep === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-green-400 text-sm">
                ✅ OTP sent to <span className="font-semibold text-white">+91 {phone}</span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full bg-black/30 border border-white/10 rounded-2xl py-4 px-6 text-white placeholder-gray-600 focus:outline-none focus:border-[#00A699] transition-colors tracking-[0.5em] text-center text-2xl font-bold"
                placeholder="······"
                required
                autoFocus
              />
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-[#00A699] hover:bg-[#008c82] disabled:opacity-40 text-white font-bold py-4 rounded-2xl text-base transition-all hover:scale-[1.02] active:scale-95 shadow-[0_8px_20px_-8px_#00A699]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying…
                  </span>
                ) : "Verify & Continue ✓"}
              </button>
              <button
                type="button"
                onClick={handleBack}
                className="w-full text-sm text-gray-500 hover:text-white transition-colors"
              >
                ← Change number / Resend OTP
              </button>
            </form>
          )}

          {/* ── Email tab ── */}
          {tab === "email" && (
            <form onSubmit={handleEmail} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full bg-black/30 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder-gray-600 focus:outline-none focus:border-[#00A699] transition-colors text-base"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-black/30 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder-gray-600 focus:outline-none focus:border-[#00A699] transition-colors text-base"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#00A699] hover:bg-[#008c82] disabled:opacity-40 text-white font-bold py-4 rounded-2xl text-base transition-all hover:scale-[1.02] active:scale-95 shadow-[0_8px_20px_-8px_#00A699]"
              >
                {loading ? "Please wait…" : isNewUser ? "Create Account" : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => { setIsNewUser(!isNewUser); setError(""); }}
                className="w-full text-sm text-gray-500 hover:text-white transition-colors"
              >
                {isNewUser ? "Already have an account? Sign In" : "Don't have an account? Register"}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}