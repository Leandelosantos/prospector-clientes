export const buildWhatsAppLink = (normalizedPhone, message = '') => {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalizedPhone}?text=${encoded}`;
};
