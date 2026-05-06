const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createFlag,
  listFlags,
  updateFlag,
  deleteFlag,
  checkFlag,
} = require('../controllers/featureFlagController');

const router = express.Router();

// All flag routes require authentication
router.use(authMiddleware);

// Org admin CRUD
router.post('/', roleMiddleware('org_admin'), createFlag);
router.get('/', roleMiddleware('org_admin'), listFlags);
router.patch('/:id', roleMiddleware('org_admin'), updateFlag);
router.delete('/:id', roleMiddleware('org_admin'), deleteFlag);

// End user (and admins) can check
router.post('/check', roleMiddleware('end_user', 'org_admin'), checkFlag);

module.exports = router;
