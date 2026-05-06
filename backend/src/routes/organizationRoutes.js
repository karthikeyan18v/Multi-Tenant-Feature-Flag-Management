const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createOrganization,
  listOrganizations,
  listPublicOrganizations,
} = require('../controllers/organizationController');

const router = express.Router();

// Public — used by signup form to pick an org
router.get('/public', listPublicOrganizations);

// Super admin only
router.post('/', authMiddleware, roleMiddleware('super_admin'), createOrganization);
router.get('/', authMiddleware, roleMiddleware('super_admin'), listOrganizations);

module.exports = router;
