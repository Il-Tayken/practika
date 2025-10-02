const express = require('express');
const router = express.Router();
const voyageController = require('../controllers/voyageController');

router.get('/', voyageController.getAllVoyages);
router.post('/', voyageController.createVoyage);
router.put('/:id', voyageController.updateVoyage);
router.put('/:id/complete', voyageController.completeVoyage);
router.get('/:id/stats', voyageController.getVoyageStats);

module.exports = router;