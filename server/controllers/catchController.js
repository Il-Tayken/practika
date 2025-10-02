const Catch = require('../models/Catch');
const Voyage = require('../models/Voyage');

// Получить все уловы с информацией о рейсе и судне
exports.getAllCatches = async (req, res) => {
  try {
    const catches = await Catch.find()
      .populate('voyage')
      .populate('vessel')
      .sort({ catchDate: -1 });
    res.json(catches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Получить уловы по рейсу
exports.getCatchesByVoyage = async (req, res) => {
  try {
    const catches = await Catch.find({ voyage: req.params.voyageId })
      .populate('voyage')
      .populate('vessel')
      .sort({ catchDate: -1 });
    res.json(catches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Создать новый улов
exports.createCatch = async (req, res) => {
  try {
    // Проверяем, существует ли рейс
    const voyage = await Voyage.findById(req.body.voyage);
    if (!voyage) {
      return res.status(404).json({ message: 'Рейс не найден' });
    }
    
    const catchItem = new Catch(req.body);
    const savedCatch = await catchItem.save();
    await savedCatch.populate('voyage');
    await savedCatch.populate('vessel');
    
    res.status(201).json(savedCatch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Обновить улов
exports.updateCatch = async (req, res) => {
  try {
    const catchItem = await Catch.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('voyage')
    .populate('vessel');
    
    if (!catchItem) {
      return res.status(404).json({ message: 'Улов не найден' });
    }
    res.json(catchItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Удалить улов
exports.deleteCatch = async (req, res) => {
  try {
    const catchItem = await Catch.findByIdAndDelete(req.params.id);
    if (!catchItem) {
      return res.status(404).json({ message: 'Улов не найден' });
    }
    res.json({ message: 'Улов удален' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};