const Vessel = require('../models/Vessel');

// Получить все суда
exports.getAllVessels = async (req, res) => {
  try {
    const vessels = await Vessel.find().sort({ createdAt: -1 });
    res.json(vessels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Получить судно по ID
exports.getVesselById = async (req, res) => {
  try {
    const vessel = await Vessel.findById(req.params.id);
    if (!vessel) {
      return res.status(404).json({ message: 'Судно не найдено' });
    }
    res.json(vessel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Создать новое судно
exports.createVessel = async (req, res) => {
  try {
    const vessel = new Vessel(req.body);
    const savedVessel = await vessel.save();
    res.status(201).json(savedVessel);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Обновить судно
exports.updateVessel = async (req, res) => {
  try {
    const vessel = await Vessel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!vessel) {
      return res.status(404).json({ message: 'Судно не найдено' });
    }
    res.json(vessel);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Удалить судно
exports.deleteVessel = async (req, res) => {
  try {
    const vessel = await Vessel.findByIdAndDelete(req.params.id);
    if (!vessel) {
      return res.status(404).json({ message: 'Судно не найдено' });
    }
    res.json({ message: 'Судно удалено' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};