// utils/phone.js
// Formats US phone numbers the same way everywhere: +1 (407)-111-1111

// Returns the 10-digit US number, or null if it isn't one.
// Accepts any typing style: 4071111111, 407-111-1111, (407) 111 1111, +1-407-111-1111 ...
function usDigits(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  return digits.length === 10 ? digits : null;
}

function formatPhone(value) {
  const d = usDigits(value);
  if (!d) return String(value || '').trim(); // leave anything else as typed
  return `+1 (${d.slice(0, 3)})-${d.slice(3, 6)}-${d.slice(6)}`;
}

module.exports = { usDigits, formatPhone };
