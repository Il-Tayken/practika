const express = require('express');
const router = express.Router();
const catchController = require('../controllers/catchController');

router.get('/', catchController.getAllCatches);
router.get('/voyage/:voyageId', catchController.getCatchesByVoyage);
router.post('/', catchController.createCatch);
router.put('/:id', catchController.updateCatch);
router.delete('/:id', catchController.deleteCatch);

module.exports = router;