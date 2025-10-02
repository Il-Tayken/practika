const mongoose = require('mongoose');

const voyageSchema = new mongoose.Schema({
  vessel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vessel',
    required: true
  },
  captainName: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['planned', 'active', 'completed', 'cancelled'],
    default: 'planned'
  },
  fishingZone: {
    type: String,
    required: true
  },
  plannedDuration: {
    type: Number, // in days
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Voyage', voyageSchema);