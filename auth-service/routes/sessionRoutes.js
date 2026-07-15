const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/auth');
const { listSessions, revokeSession } = require('../controllers/sessionController');

router.get('/', requireAuth, listSessions);
router.delete('/:id', requireAuth, revokeSession);

module.exports = router;
