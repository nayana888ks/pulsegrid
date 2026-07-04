const { Router } = require('express');
const { getRecentAlerts } = require('../controllers/alertsController');
const router = Router();
router.get('/', getRecentAlerts);
module.exports = router;
