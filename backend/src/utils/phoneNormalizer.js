/**
 * Normaliza un teléfono argentino al formato requerido por wa.me/ (ej: 5491112345678).
 * El formato wa.me no lleva el 9 después del 54 para celulares CABA/GBA.
 */
const normalizeArgentinePhone = (phone) => {
  if (!phone || typeof phone !== 'string') return null;

  const digits = phone.replace(/\D/g, '');

  if (!digits) return null;

  // Formato internacional completo: +54 9 11 XXXX-XXXX → 5491112345678
  // Puede venir como 549111234567 (12 dígitos con 9) o 54111234567 (11 dígitos sin 9)
  if (digits.startsWith('549') && digits.length === 13) {
    return digits; // ya está en formato correcto: 5491112345678
  }

  if (digits.startsWith('54') && digits.length === 12) {
    // 54 + área(2) + número(8) → insertar 9 después del 54
    return '549' + digits.slice(2);
  }

  // Formato 011 XXXX-XXXX o (011) XXXX-XXXX: 0 (troncal) + 11 (área CABA) + 8 dígitos
  if (digits.startsWith('011') && digits.length === 11) {
    return '549' + digits.slice(1); // quita '0', mantiene área '11' + 8 dígitos
  }

  // Formato 15-XXXX-XXXX (prefijo celular CABA + 8 dígitos)
  if (digits.startsWith('15') && digits.length === 10) {
    return '54911' + digits.slice(2); // área CABA siempre es 11
  }

  // Formato 11XXXXXXXX (código de área 11 + 8 dígitos, 10 dígitos totales)
  if (digits.startsWith('11') && digits.length === 10) {
    return '549' + digits; // agrega 54 + 9 delante
  }

  // Solo 8 dígitos — número local sin código de área (asumimos CABA, área 11)
  if (digits.length === 8) {
    return '54911' + digits;
  }

  return null;
};

module.exports = { normalizeArgentinePhone };
