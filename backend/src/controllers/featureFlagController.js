const FeatureFlag = require('../models/FeatureFlag');

const KEY_REGEX = /^[a-zA-Z0-9_.-]+$/;

exports.createFlag = async (req, res) => {
  try {
    const { key, enabled, description } = req.body || {};
    if (!key || !KEY_REGEX.test(key)) {
      return res.status(400).json({
        message: 'key is required and may contain only letters, digits, _, ., -',
      });
    }
    const orgId = req.user.organizationId;
    const exists = await FeatureFlag.findOne({ organizationId: orgId, key });
    if (exists) {
      return res.status(409).json({ message: 'Flag with this key already exists' });
    }
    const flag = await FeatureFlag.create({
      organizationId: orgId,
      key: key.trim(),
      enabled: !!enabled,
      description: description || '',
    });
    res.status(201).json(flag);
  } catch (err) {
    console.error('createFlag error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listFlags = async (req, res) => {
  try {
    const flags = await FeatureFlag.find({ organizationId: req.user.organizationId }).sort({
      createdAt: -1,
    });
    res.json(flags);
  } catch (err) {
    console.error('listFlags error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateFlag = async (req, res) => {
  try {
    const { id } = req.params;
    const update = {};
    if (typeof req.body.enabled === 'boolean') update.enabled = req.body.enabled;
    if (typeof req.body.description === 'string') update.description = req.body.description;

    const flag = await FeatureFlag.findOneAndUpdate(
      { _id: id, organizationId: req.user.organizationId },
      update,
      { new: true }
    );
    if (!flag) return res.status(404).json({ message: 'Flag not found' });
    res.json(flag);
  } catch (err) {
    console.error('updateFlag error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteFlag = async (req, res) => {
  try {
    const { id } = req.params;
    const flag = await FeatureFlag.findOneAndDelete({
      _id: id,
      organizationId: req.user.organizationId,
    });
    if (!flag) return res.status(404).json({ message: 'Flag not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('deleteFlag error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// End user check: body { key } -> { key, enabled }. Always returns 200; unknown keys -> enabled:false.
exports.checkFlag = async (req, res) => {
  try {
    const { key } = req.body || {};
    if (!key || !KEY_REGEX.test(key)) {
      return res.status(400).json({ message: 'Valid key is required' });
    }
    const flag = await FeatureFlag.findOne({
      organizationId: req.user.organizationId,
      key: key.trim(),
    });
    res.json({
      key: key.trim(),
      enabled: !!(flag && flag.enabled),
      found: !!flag,
    });
  } catch (err) {
    console.error('checkFlag error', err);
    res.status(500).json({ message: 'Server error' });
  }
};
