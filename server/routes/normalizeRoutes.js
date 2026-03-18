const express = require('express');
const router = express.Router();
const normalizeController = require('../controllers/normalizeController');

router.post('/parse', normalizeController.parseInput);
router.post('/keys', normalizeController.findKeys);
router.post('/full', normalizeController.normalize);

module.exports = router;
