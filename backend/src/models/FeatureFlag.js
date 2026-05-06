const mongoose = require('mongoose');

const featureFlagSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    key: {
      type: String,
      required: true,
      trim: true,
      match: /^[a-zA-Z0-9_.-]+$/,
    },
    enabled: { type: Boolean, default: false },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

featureFlagSchema.index({ organizationId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('FeatureFlag', featureFlagSchema);
