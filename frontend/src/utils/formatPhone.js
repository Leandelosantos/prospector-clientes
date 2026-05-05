export const formatPhoneDisplay = (phone) => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('549') && digits.length === 13) {
    const number = digits.slice(5);
    return `+54 9 11 ${number.slice(0, 4)}-${number.slice(4)}`;
  }
  return phone;
};
