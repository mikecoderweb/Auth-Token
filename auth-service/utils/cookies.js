const COOKIE_NAME = process.env.COOKIE_NAME || 'refreshToken';
const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7);

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'strict', 
    secure: process.env.NODE_ENV === 'production', 
    maxAge: REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    path: '/', 
  };
}

function setRefreshCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function clearRefreshCookie(res) {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: 0 });
}

module.exports = { COOKIE_NAME, setRefreshCookie, clearRefreshCookie };
