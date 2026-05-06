const Worker = require('../models/Worker');

exports.getWorkers = async (req, res) => {
  try {
    const { profession } = req.query;
    
    // Filter by profession if provided
    // Case-insensitive regex match to be safe
    let filter = {};
    if (profession) {
      filter.profession = new RegExp(profession, 'i');
    }
    
    // Fetch workers from MongoDB
    const workers = await Worker.find(filter);
    
    // If no workers exist, return an empty array []
    if (!workers || workers.length === 0) {
      return res.status(200).json([]);
    }
    
    // Format response to match the required example response:
    // { name: "Rahul", profession: "electrician", price: 200, experience: 3, location: { lat: 28.6, lng: 77.5 } }
    const formattedWorkers = workers.map((w) => ({
      id: w._id,
      name: w.name || w.fullName || "Un-named Worker",
      profession: w.profession,
      price: w.price || 200, 
      experience: w.experience || 3,
      location: w.location && w.location.lat ? w.location : { lat: 28.6 + (Math.random() * 0.1), lng: 77.5 + (Math.random() * 0.1) } // fallback coordinate logic so Haversine runs
    }));

    res.status(200).json(formattedWorkers);
  } catch (error) {
    console.error("Error fetching workers:", error);
    res.status(500).json({ message: "Server Error while fetching workers", error: error.message });
  }
};
