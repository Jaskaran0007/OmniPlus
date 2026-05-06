"use client";

import { useState } from 'react';
import styles from './ServiceGrid.module.css';
import LoginModal from './LoginModal';
import { 
  Zap, Wrench, Scissors, Sparkles, 
  Utensils, Droplets, Package, Car 
} from 'lucide-react';

const SERVICES = [
  { id: 'electrician', name: 'Electrician', icon: Zap },
  { id: 'plumber', name: 'Plumber', icon: Wrench },
  { id: 'barber', name: 'Barber', icon: Scissors },
  { id: 'maid', name: 'Maid', icon: Sparkles },
  { id: 'chef', name: 'Chef', icon: Utensils },
  { id: 'cleaner', name: 'Bathroom Cleaner', icon: Droplets },
  { id: 'helper', name: 'Helper / Labor', icon: Package },
  { id: 'ride', name: 'Ride', icon: Car, highlight: true }
];

export default function ServiceGrid() {
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const handleServiceClick = (serviceId) => {
    setSelectedService(serviceId);
    setLoginModalOpen(true);
  };

  return (
    <>
      <section className={styles.section}>
        <div className="container">
          <div className={styles.header}>
            <h2 className={`${styles.title} heading-gradient`}>Service Categories</h2>
            <p className={styles.subtitle}>Tap on any service to book instantly.</p>
          </div>
          
          <div className={styles.grid}>
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div 
                  key={service.id} 
                  className={`${styles.card} ${service.highlight ? styles.highlightCard : ''} glass-panel`} 
                  onClick={() => handleServiceClick(service.id)}
                >
                  <div className={styles.iconWrapper}>
                    <Icon size={32} />
                  </div>
                  <h3 className={styles.name}>{service.name}</h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Always-present recaptcha anchor — must NEVER be conditionally rendered */}
      <div id="omniplus-recaptcha" className="fixed bottom-0 right-0 z-0 opacity-0 pointer-events-none"></div>

      {/* Modal — conditionally rendered, but recaptcha lives outside it above */}
      {isLoginModalOpen && (
        <LoginModal 
          isOpen={isLoginModalOpen} 
          onClose={() => setLoginModalOpen(false)} 
          selectedService={selectedService}
        />
      )}
    </>
  );
}
