const { normalizeArgentinePhone } = require('../src/utils/phoneNormalizer');

describe('normalizeArgentinePhone', () => {
  // Formato internacional completo con 9
  test('normaliza +54 9 11 1234-5678 al formato wa.me', () => {
    // Arrange
    const phone = '+54 9 11 1234-5678';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });

  // Formato con 011
  test('normaliza 011 1234-5678 al formato wa.me', () => {
    // Arrange
    const phone = '011 12345678';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });

  // Formato con 15
  test('normaliza 15-1234-5678 (CABA) al formato wa.me', () => {
    // Arrange
    const phone = '15-12345678';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });

  // Formato con paréntesis
  test('normaliza (011) 1234-5678 al formato wa.me', () => {
    // Arrange
    const phone = '(011) 12345678';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });

  // Solo dígitos con código de área
  test('normaliza 1112345678 (10 dígitos) al formato wa.me', () => {
    // Arrange
    const phone = '1112345678';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });

  // Número con espacios extra
  test('normaliza número con espacios extra', () => {
    // Arrange
    const phone = '  011  1234 5678  ';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });

  // Número inválido → null
  test('devuelve null para número inválido', () => {
    // Arrange
    const phone = '123';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBeNull();
  });

  // String vacío → null
  test('devuelve null para string vacío', () => {
    // Arrange
    const phone = '';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBeNull();
  });

  // Null → null
  test('devuelve null si recibe null', () => {
    // Arrange / Act / Assert
    expect(normalizeArgentinePhone(null)).toBeNull();
  });

  // Formato internacional sin 9 (54 + área + número)
  test('normaliza 54111234 5678 (sin el 9 intermedio) insertando el 9', () => {
    // Arrange
    const phone = '+54 11 1234 5678';
    // Act
    const result = normalizeArgentinePhone(phone);
    // Assert
    expect(result).toBe('5491112345678');
  });
});
