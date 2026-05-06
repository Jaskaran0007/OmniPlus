"use client";

import { useState } from 'react';
import PartnerModal from './PartnerModal';

export default function PartnerRegistration() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div style={{ textAlign: 'center', padding: '2rem 0 6rem' }}>
        <button 
          onClick={() => setIsOpen(true)}
          style={{
            background: 'transparent',
            color: 'var(--primary)',
            border: '2px solid var(--primary)',
            padding: '1rem 2.5rem',
            borderRadius: '3rem',
            fontWeight: '600',
            fontSize: '1rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 8px 24px rgba(255, 90, 95, 0.15)'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'var(--primary)';
            e.target.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'transparent';
            e.target.style.color = 'var(--primary)';
          }}
        >
          Register as a Professional / Partner
        </button>
      </div>

      <PartnerModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
