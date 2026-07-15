const bcrypt = require('bcryptjs');
const User = require('../models/User');
const RefreshSession = require('../models/RefreshSession');
const { COOKIE_NAME, setRefreshCookie, clearRefreshCookie } = require('../utils/cookies');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  getRefreshExpiryDate,
} = require('../utils/tokens');

async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, password majburiy' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Bu email allaqachon ro\'yxatdan o\'tgan' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
    });
  } catch (err) {
    console.error('[register]', err);
    return res.status(500).json({ message: 'Server xatosi' });
  }
}
async function login(req, res) {
  try {
    const { email, password, deviceName } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email va password majburiy' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Email yoki parol noto\'g\'ri' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email yoki parol noto\'g\'ri' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await RefreshSession.create({
      userId: user._id,
      refreshTokenHash: hashToken(refreshToken),
      deviceName: deviceName || req.headers['user-agent'] || 'Unknown device',
      ip: req.ip,
      expiresAt: getRefreshExpiryDate(),
    });

    setRefreshCookie(res, refreshToken);

    return res.json({
      accessToken,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('[login]', err);
    return res.status(500).json({ message: 'Server xatosi' });
  }
}

async function refresh(req, res) {
  try {
    const incomingToken = req.cookies?.[COOKIE_NAME];
    if (!incomingToken) {
      return res.status(401).json({ message: 'Refresh token topilmadi' });
    }

    let payload;
    try {
      payload = verifyRefreshToken(incomingToken);
    } catch (e) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Refresh token yaroqsiz yoki muddati o\'tgan' });
    }

    const incomingHash = hashToken(incomingToken);
    const session = await RefreshSession.findOne({
      userId: payload.sub,
      refreshTokenHash: incomingHash,
      revokedAt: null,
    });

    if (!session) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Sessiya topilmadi, qaytadan login qiling' });
    }

    if (session.expiresAt < new Date()) {
      session.revokedAt = new Date();
      await session.save();
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Sessiya muddati tugagan' });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Foydalanuvchi topilmadi' });
    }
    const newRefreshToken = signRefreshToken(user);

    session.revokedAt = new Date(); 
    await session.save();

    await RefreshSession.create({
      userId: user._id,
      refreshTokenHash: hashToken(newRefreshToken),
      deviceName: session.deviceName, 
      ip: req.ip,
      expiresAt: getRefreshExpiryDate(),
    });

    const newAccessToken = signAccessToken(user);

    setRefreshCookie(res, newRefreshToken);

    return res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.error('[refresh]', err);
    return res.status(500).json({ message: 'Server xatosi' });
  }
}
async function logout(req, res) {
  try {
    const incomingToken = req.cookies?.[COOKIE_NAME];
    if (incomingToken) {
      const incomingHash = hashToken(incomingToken);
      await RefreshSession.updateOne(
        { refreshTokenHash: incomingHash, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
    clearRefreshCookie(res);
    return res.json({ message: 'Chiqish muvaffaqiyatli' });
  } catch (err) {
    console.error('[logout]', err);
    return res.status(500).json({ message: 'Server xatosi' });
  }
}
async function me(req, res) {
  const user = await User.findById(req.user.sub).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
  return res.json(user);
}

module.exports = { register, login, refresh, logout, me };
