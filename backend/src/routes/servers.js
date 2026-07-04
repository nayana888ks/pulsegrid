const { Router } = require('express');
const { getAllServers, getServerHistory } = require('../controllers/serversController');
const router = Router();
router.get('/', getAllServers);
router.get('/:id/history', getServerHistory);
module.exports = router;
