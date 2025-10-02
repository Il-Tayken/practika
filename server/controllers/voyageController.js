const Voyage = require('../models/Voyage');
const Catch = require('../models/Catch');

// Получить все рейсы с информацией о судне
exports.getAllVoyages = async (req, res) => {
  try {
    const voyages = await Voyage.find()
      .populate('vessel')
      .sort({ startDate: -1 });
    res.json(voyages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Создать новый рейс
exports.createVoyage = async (req, res) => {
  try {
    const voyage = new Voyage(req.body);
    const savedVoyage = await voyage.save();
    await savedVoyage.populate('vessel');
    res.status(201).json(savedVoyage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Обновить рейс
exports.updateVoyage = async (req, res) => {
  try {
    const voyage = await Voyage.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('vessel');
    
    if (!voyage) {
      return res.status(404).json({ message: 'Рейс не найден' });
    }
    res.json(voyage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Завершить рейс
exports.completeVoyage = async (req, res) => {
  try {
    const voyage = await Voyage.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'completed',
        endDate: new Date()
      },
      { new: true }
    ).populate('vessel');
    
    if (!voyage) {
      return res.status(404).json({ message: 'Рейс не найден' });
    }
    res.json(voyage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Получить статистику по рейсу
exports.getVoyageStats = async (req, res) => {
  try {
    const catches = await Catch.find({ voyage: req.params.id });
    const totalWeight = catches.reduce((sum, catchItem) => sum + catchItem.weight, 0);
    const totalValue = catches.reduce((sum, catchItem) => sum + (catchItem.weight * catchItem.pricePerKg), 0);
    
    res.json({
      totalCatches: catches.length,
      totalWeight,
      totalValue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};