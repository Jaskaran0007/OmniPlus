"use client";

import { useState, useEffect } from "react";

// Haversine distance calculator in Kilometers
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function NearbyWorkers({ profession }) {
  const [location, setLocation] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formattedProfession = profession.charAt(0).toUpperCase() + profession.slice(1).replace(/-/g, ' ');

  useEffect(() => {
    // 1. Get User Location
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });

        try {
          // 2. Fetch Workers from Backend (Express on Port 5000)
          console.log(`[Frontend] Fetching workers for profession: ${profession}`);
          const res = await fetch(`http://localhost:5000/workers?profession=${profession}`);
          
          if (!res.ok) {
            throw new Error(`Server returned ${res.status}: Ensure backend is running.`);
          }
          
          const allWorkers = await res.json();
          
          if (allWorkers.length === 0) {
            setWorkers([]);
            setLoading(false);
            return;
          }

          // 3. Filter workers within 5km
          const nearby = allWorkers
            .map((worker) => {
              const distance = calculateDistance(latitude, longitude, worker.lat, worker.lng);
              return { ...worker, distance };
            })
            .filter((worker) => worker.distance <= 5)
            .sort((a, b) => a.distance - b.distance); // Sort closest first

          setWorkers(nearby);
        } catch (err) {
          console.error("[Frontend] API Error fetching workers:", err.message);
          setError("Failed to fetch workers from server. Please ensure the backend is running on port 5000.");
        } finally {
          setLoading(false);
        }
      },
      (geoErr) => {
        console.error("Geolocation error:", geoErr);
        setError("Please allow location access to find workers near you.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [profession]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-pulse">
        <div className="w-16 h-16 border-4 border-[#00A699]/30 border-t-[#00A699] rounded-full animate-spin mb-6"></div>
        <p className="text-[#00A699] font-semibold text-lg tracking-wide">Locating {formattedProfession}s around you...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-6 rounded-2xl max-w-xl mx-auto text-center mt-12">
        <p className="font-semibold text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="flex flex-col items-center mb-16 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
          <span className="text-[#00A699]">{formattedProfession}s</span> near you
        </h2>
        {location && (
          <div className="inline-flex items-center gap-2 bg-[#1F2833] border border-white/10 px-4 py-2 rounded-full text-sm text-gray-300 font-medium shadow-md">
            📍 Using your precise location
          </div>
        )}
      </div>

      {/* Workers Grid */}
      {workers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {workers.map((worker) => (
            <div 
              key={worker.id || worker._id} 
              className="bg-[#1F2833] rounded-[2rem] border border-white/5 p-8 shadow-2xl hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden group"
            >
              {/* Distance Badge */}
              <div className="absolute top-6 right-6 bg-[#00A699]/10 text-[#00A699] font-bold text-xs px-3 py-1.5 rounded-full border border-[#00A699]/20">
                {worker.distance.toFixed(1)} km away
              </div>

              {/* Avatar / Initial */}
              <div className="w-20 h-20 bg-gradient-to-tr from-[#00A699] to-teal-400 rounded-2xl flex items-center justify-center text-4xl font-extrabold text-white shadow-lg mb-6 transform -rotate-3 group-hover:rotate-0 transition-transform">
                {worker.name.charAt(0)}
              </div>

              {/* Details */}
              <h3 className="text-2xl font-bold text-white mb-2">{worker.name}</h3>
              <div className="flex items-center gap-1 text-yellow-500 text-sm font-bold mb-4">
                ⭐ {worker.rating}
              </div>

              <div className="space-y-3 mb-8 text-gray-300 text-sm font-medium">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">💼</span>
                  <span>{worker.experience} exp.</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#00A699]">₹</span>
                  <span><strong className="text-white text-base">₹{worker.pricePerHour}</strong> / hour</span>
                </div>
              </div>

              {/* Action */}
              <button className="w-full bg-white hover:bg-gray-100 text-[#00A699] font-extrabold text-sm uppercase tracking-widest py-4 rounded-xl transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                Book Now
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-[#1F2833] border border-white/5 py-16 px-6 rounded-[2rem] text-center max-w-2xl mx-auto shadow-2xl">
          <div className="text-6xl mb-6 opacity-80">🗺️</div>
          <h3 className="text-2xl font-bold text-white mb-2">No workers available nearby</h3>
          <p className="text-gray-400 text-lg">
            We couldn't find any {formattedProfession}s within 5km of your location. Try searching a wider area or booking in advance.
          </p>
        </div>
      )}
    </div>
  );
}
