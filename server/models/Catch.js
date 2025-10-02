const mongoose = require('mongoose');

// Цены за кг для разных видов рыбы
const FISH_PRICES = {
  'salmon': 450,
  'cod': 320,
  'herring': 180,
  'mackerel': 280,
  'tuna': 800,
  'halibut': 650,
  'crab': 1200,
  'shrimp': 950
};

const catchSchema = new mongoose.Schema({
  voyage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Voyage',
    required: true
  },
  vessel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vessel',
    required: true
  },
  fishType: {
    type: String,
    required: true,
    enum: Object.keys(FISH_PRICES)
  },
  weight: {
    type: Number, // in kg
    required: true,
    min: 0
  },
  quality: {
    type: String,
    enum: ['premium', 'standard', 'commercial'],
    default: 'standard'
  },
  catchDate: {
    type: Date,
    default: Date.now
  },
  pricePerKg: {
    type: Number,
    default: function() {
      return FISH_PRICES[this.fishType] || 300;
    }
  }
}, {
  timestamps: true
});

// Виртуальное поле для общей стоимости
catchSchema.virtual('totalValue').get(function() {
  return this.weight * this.pricePerKg;
});

// Ensure virtual fields are serialized
catchSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Catch', catchSchema);