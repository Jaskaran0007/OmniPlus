"use client";

import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroBackground}></div>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className={`${styles.badge} animate-in`}>The Everything App for Local Services</div>
        
        <h1 className={`${styles.title} animate-in delay-100`}>
          Your On-Demand <span className="heading-gradient">Super App</span>
        </h1>
        
        <p className={`${styles.subtitle} animate-in delay-200`}>
          Connect instantly with top-rated mechanics, cleaners, electricians, and barbers in your neighborhood. Book in seconds.
        </p>

        <div className={`${styles.searchContainer} animate-in delay-300`}>
          <input 
            type="text" 
            placeholder="Find a Professional e.g., 'Electrician'" 
            className={styles.searchInput}
          />
          <button className={styles.searchButton}>
            Search
          </button>
        </div>

        <div className={`${styles.popularSearches} animate-in delay-300`}>
          <span>Popular:</span>
          <span className={styles.tag}>Home Cleaning</span>
          <span className={styles.tag}>Plumbing</span>
          <span className={styles.tag}>Auto Repair</span>
          <span className={styles.tag}>Haircut</span>
        </div>
      </div>
    </section>
  );
}
