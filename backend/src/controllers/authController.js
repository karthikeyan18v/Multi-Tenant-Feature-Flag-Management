const User = require('../models/User');
const Organization = require('../models/Organization');
const generateToken = require('../utils/generateToken');

// Unified login: tries super admin first (env-based), then DB users.
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // 1. Super admin via env
    if (
      normalizedEmail === String(process.env.SUPER_ADMIN_EMAIL || '').toLowerCase() &&
      password === process.env.SUPER_ADMIN_PASSWORD
    ) {
      const token = generateToken({
        sub: 'super_admin',
        role: 'super_admin',
        email: normalizedEmail,
      });
      return res.json({
        token,
        user: { email: normalizedEmail, role: 'super_admin' },
      });
    }

    // 2. Regular user
    const user = await User.findOne({ email: normalizedEmail }).populate('organizationId', 'name slug');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken({
      sub: user._id.toString(),
      role: user.role,
      organizationId: user.organizationId._id.toString(),
      email: user.email,
    });

    return res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        organization: {
          id: user.organizationId._id,
          name: user.organizationId.name,
          slug: user.organizationId.slug,
        },
      },
    });
  } catch (err) {
    console.error('login error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Self-signup for org_admin or end_user. Org chosen by slug.
exports.signup = async (req, res) => {
  try {
    const { email, password, role, organizationSlug } = req.body || {};
    if (!email || !password || !role || !organizationSlug) {
      return res
        .status(400)
        .json({ message: 'email, password, role, organizationSlug are required' });
    }
    if (!['org_admin', 'end_user'].includes(role)) {
      return res.status(400).json({ message: 'role must be org_admin or end_user' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const org = await Organization.findOne({ slug: String(organizationSlug).toLowerCase() });
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      role,
      organizationId: org._id,
    });

    const token = generateToken({
      sub: user._id.toString(),
      role: user.role,
      organizationId: org._id.toString(),
      email: user.email,
    });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        organization: { id: org._id, name: org.name, slug: org.slug },
      },
    });
  } catch (err) {
    console.error('signup error', err);
    res.status(500).json({ message: 'Server error' });
  }
};
