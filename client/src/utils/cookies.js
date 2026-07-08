/**
 * Sets a cookie in the document.
 * @param {string} name - Name of the cookie.
 * @param {string} value - Value of the cookie.
 * @param {number} days - Lifespan of the cookie in days.
 */
export const setCookie = (name, value, days = 1) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

/**
 * Gets a cookie by name from the document.
 * @param {string} name - Name of the cookie to retrieve.
 * @returns {string} Value of the cookie, or empty string if not found.
 */
export const getCookie = (name) => {
  return document.cookie.split(';').reduce((r, v) => {
    const parts = v.split('=');
    if (parts.length < 2) return r;
    const cookieName = parts[0].trim();
    return cookieName === name ? decodeURIComponent(parts[1].trim()) : r;
  }, '');
};

/**
 * Deletes a cookie by name from the document.
 * @param {string} name - Name of the cookie to delete.
 */
export const deleteCookie = (name) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};
