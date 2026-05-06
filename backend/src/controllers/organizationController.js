const Organization = require('../models/Organization');

exports.createOrganization = async (req, res) => {
  try {
    const { name, slug } = req.body || {};
    if (!name || !slug) {
      return res.status(400).json({ message: 'name and slug are required' });
    }
    const normalizedSlug = String(slug).toLowerCase().trim();
    if (!/^[a-z0-9-]+$/.test(normalizedSlug)) {
      return res
        .status(400)
        .json({ message: 'slug must contain only lowercase letters, digits, and hyphens' });
    }
    const existing = await Organization.findOne({ slug: normalizedSlug });
    if (existing) {
      return res.status(409).json({ message: 'Organization slug already exists' });
    }
    const org = await Organization.create({ name: name.trim(), slug: normalizedSlug });
    res.status(201).json(org);
  } catch (err) {
    console.error('createOrganization error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listOrganizations = async (_req, res) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    res.json(orgs);
  } catch (err) {
    console.error('listOrganizations error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Public endpoint used by signup screen to populate org dropdown.
exports.listPublicOrganizations = async (_req, res) => {
  try {
    const orgs = await Organization.find().select('name slug').sort({ name: 1 });
    res.json(orgs);
  } catch (err) {
    console.error('listPublicOrganizations error', err);
    res.status(500).json({ message: 'Server error' });
  }
};
