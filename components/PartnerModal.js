"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import styles from './PartnerModal.module.css';

// Safe global reset for Recaptcha
function resetRecaptchaGlobal() {
  try {
    if (window.recaptchaVerifier) {
      window.recaptchaVerifier.clear();
      window.recaptchaVerifier = null;
    }
  } catch (_) {}
}

export default function PartnerModal({ isOpen, onClose }) {
  const router = useRouter();
  
  // Multi-step Registration State
  const [step, setStep] = useState(1); 
  // 1: Phone, 2: OTP, 3: Details
  
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmResult, setConfirmResult] = useState(null);
  
  const [formData, setFormData] = useState({ fullName: '', profession: '', aadhaarNumber: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setStep(1); // Reset to first step on open
    } else {
      document.body.style.overflow = 'unset';
      // Reset form on close
      setStep(1);
      setPhone('');
      setOtp('');
      setConfirmResult(null);
      setFormData({ fullName: '', profession: '', aadhaarNumber: '' });
      setMessage({ type: '', text: '' });
      resetRecaptchaGlobal();
    }
    return () => {
      document.body.style.overflow = 'unset';
      resetRecaptchaGlobal();
    };
  }, [isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ── Step 1: Send OTP ────────────────────────────
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (phone.length !== 10) {
      setMessage({ type: 'error', text: 'Enter a valid 10-digit mobile number.' });
      return;
    }
    setMessage({ type: '', text: '' });
    setLoading(true);

    resetRecaptchaGlobal();

    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "partner-recaptcha-container", {
          size: "normal",
          callback: () => { console.log("[Partner] reCAPTCHA Solved!"); }
        });
        await window.recaptchaVerifier.render();
      }

      console.log("[Partner OTP] Sending to +91" + phone);
      const result = await signInWithPhoneNumber(auth, `+91${phone}`, window.recaptchaVerifier);
      
      if (!result?.verificationId) {
        throw new Error("Failed to send SMS.");
      }
      setConfirmResult(result);
      setStep(2); // Move to OTP verification step
    } catch (e) {
      console.error("OTP Error:", e);
      setMessage({ type: 'error', text: e.message || "Failed to send OTP. Try again." });
      resetRecaptchaGlobal();
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ────────────────────────────
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setMessage({ type: 'error', text: 'Enter the 6-digit OTP.' });
      return;
    }
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      await confirmResult.confirm(otp);
      // Success! Move to profile details
      setMessage({ type: 'success', text: 'Phone verified successfully.' });
      setTimeout(() => {
        setMessage({ type: '', text: '' });
        setStep(3);
      }, 1000);
    } catch (e) {
      console.error("verifyOTP Error:", e);
      setMessage({ type: 'error', text: "Invalid OTP. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Submit Registration ────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Include the verified phone number in the payload
      const payload = { ...formData, phone: `+91${phone}` };

      const response = await fetch('/api/worker/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Registration successful! Redirecting to Dashboard...' });
        setTimeout(() => {
          onClose(); // Close modal on success
          router.push(`/worker/dashboard?name=${encodeURIComponent(formData.fullName)}`);
        }, 1500);
      } else {
        setMessage({ type: 'error', text: data.message || 'Registration failed' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred. Please try again later.' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* reCAPTCHA Container (hidden when not in step 1, but must exist in DOM) */}
      <div 
        id="partner-recaptcha-container"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[99999] scale-90 sm:scale-100 origin-bottom"
        style={{ display: step === 1 ? 'block' : 'none' }}
      ></div>

      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.modal} onClick={e => e.stopPropagation()}>
          <button className={styles.closeButton} onClick={onClose} disabled={loading}>×</button>
          
          <h2 className={styles.title}>Join as a Professional</h2>
          <p className={styles.subtitle}>
            {step === 1 ? "Enter your phone number to start." : 
             step === 2 ? "Verify your phone number." : 
             "Complete your professional profile."}
          </p>
          
          {message.text && (
            <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '5px', backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da', color: message.type === 'success' ? '#155724' : '#721c24' }}>
              {message.text}
            </div>
          )}

          {/* Step 1: Phone Input */}
          {step === 1 && (
            <form onSubmit={handleSendOTP}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Mobile Number</label>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', overflow: 'hidden' }}>
                  <span style={{ padding: '0 10px', color: '#9ca3af', fontWeight: 'bold' }}>+91</span>
                  <input 
                    type="tel" 
                    placeholder="Enter 10-digit number" 
                    className={styles.input}
                    style={{ border: 'none', borderRadius: '0', flex: 1 }}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    disabled={loading}
                    autoFocus
                  />
                </div>
              </div>
              <button type="submit" className={styles.submitButton} disabled={loading || phone.length !== 10}>
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          )}

          {/* Step 2: OTP Input */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Enter 6-digit OTP</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  placeholder="······" 
                  className={styles.input}
                  style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.5rem', fontWeight: 'bold' }}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  disabled={loading}
                  autoFocus
                />
              </div>
              <button type="submit" className={styles.submitButton} disabled={loading || otp.length !== 6}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button 
                type="button" 
                onClick={() => { setStep(1); setOtp(''); setMessage({ type: '', text: '' }); resetRecaptchaGlobal(); }}
                style={{ width: '100%', background: 'transparent', border: 'none', color: '#9ca3af', marginTop: '1rem', cursor: 'pointer', fontSize: '0.875rem' }}
              >
                ← Change Number
              </button>
            </form>
          )}

          {/* Step 3: Registration Profile */}
          {step === 3 && (
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Full Name</label>
                <input 
                  type="text" 
                  name="fullName"
                  placeholder="e.g. Ramesh Kumar" 
                  className={styles.input}
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  disabled={loading}
                  autoFocus
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Select Profession</label>
                <select className={styles.select} name="profession" required value={formData.profession} onChange={handleChange} disabled={loading}>
                  <option value="" disabled>Choose a service</option>
                  <option value="electrician">Electrician</option>
                  <option value="plumber">Plumber</option>
                  <option value="barber">Barber</option>
                  <option value="maid">Maid</option>
                  <option value="chef">Chef</option>
                  <option value="cleaner">Bathroom Cleaner</option>
                  <option value="helper">Helper / Labor</option>
                  <option value="ride">Cab/Auto Driver</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Aadhaar Card Number</label>
                <input 
                  type="text" 
                  name="aadhaarNumber"
                  placeholder="12-digit Aadhaar number" 
                  pattern="[0-9]{12}"
                  maxLength="12"
                  className={styles.input}
                  required
                  value={formData.aadhaarNumber}
                  onChange={handleChange}
                  disabled={loading}
                />
                <small style={{color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block', fontSize: '0.8rem'}}>
                  For identity verification purposes only.
                </small>
              </div>
              
              <button type="submit" className={styles.submitButton} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Registration'}
              </button>
            </form>
          )}

        </div>
      </div>
    </>
  );
}
