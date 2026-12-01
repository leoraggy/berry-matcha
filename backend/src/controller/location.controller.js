import Location from "../model/location.model.js";

export const getLocations = async (req, res) => {
  try {
    const locations = await Location.find();
    res.json(locations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createLocation = async (req, res) => {
  try {
    const location = new Location(req.body);
    const newLocation = await location.save();
    return res.status(201).json(newLocation);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const updateLocations = async (req, res) => {
  try {
    const location = await Location.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!location) {
      return res.status(404).json({ message: "Location not found." });
    }
    return res.json(location);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
