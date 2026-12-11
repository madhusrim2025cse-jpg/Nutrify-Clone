export function decodeJwt(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }

  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );

    const parsed = JSON.parse(jsonPayload);
    return {
      id: parsed.id || parsed._id || parsed.sub || '',
      email: parsed.email || '',
      role: parsed.role || 'user',
      exp: parsed.exp,
      iat: parsed.iat,
    };
  } catch {
    return null;
  }
}

export function isTokenExpired(decoded) {
  if (!decoded || !decoded.exp) {
    return false;
  }
  return decoded.exp * 1000 < Date.now();
}

