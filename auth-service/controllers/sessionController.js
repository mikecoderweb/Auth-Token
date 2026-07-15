const RefreshSession = require('../models/RefreshSession');
async function listSessions(req, res) {
  try {
    const sessions = await RefreshSession.find({ userId: req.user.sub })
      .select('deviceName ip createdAt expiresAt revokedAt')
      .sort({ createdAt: -1 });

    return res.json(
      sessions.map((s) => ({
        id: s._id,
        deviceName: s.deviceName,
        ip: s.ip,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        revokedAt: s.revokedAt,
        active: !s.revokedAt && s.expiresAt > new Date(),
      }))
    );
  } catch (err) {
    console.error('[listSessions]', err);
    return res.status(500).json({ message: 'Server xatosi' });
  }
}
async function revokeSession(req, res) {
  try {
    const session = await RefreshSession.findOne({ _id: req.params.id, userId: req.user.sub });
    if (!session) {
      return res.status(404).json({ message: 'Sessiya topilmadi' });
    }
    if (!session.revokedAt) {
      session.revokedAt = new Date();
      await session.save();
    }
    return res.json({ message: 'Sessiya bekor qilindi' });
  } catch (err) {
    console.error('[revokeSession]', err);
    return res.status(500).json({ message: 'Server xatosi' });
  }
}

module.exports = { listSessions, revokeSession };
