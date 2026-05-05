const { buildMessage } = require('../src/utils/messageBuilder');

describe('buildMessage', () => {
  // Reemplazo básico de una variable
  test('reemplaza una variable correctamente', () => {
    // Arrange
    const template = 'Hola {{nombre_negocio}}, te contactamos de Huevos Point.';
    const variables = { nombre_negocio: 'La Panadería' };
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('Hola La Panadería, te contactamos de Huevos Point.');
  });

  // Reemplazo de múltiples variables
  test('reemplaza múltiples variables en una plantilla', () => {
    // Arrange
    const template = 'Hola {{nombre_negocio}}, somos de {{nombre_sucursal}}. El cajón cuesta ${{precio_cajon}}.';
    const variables = {
      nombre_negocio: 'Café Central',
      nombre_sucursal: 'Roosevelt',
      precio_cajon: '4500',
    };
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('Hola Café Central, somos de Roosevelt. El cajón cuesta $4500.');
  });

  // Variable no encontrada → [no disponible]
  test('reemplaza variable faltante con [no disponible]', () => {
    // Arrange
    const template = 'Tu dirección: {{direccion_prospecto}}';
    const variables = {};
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('Tu dirección: [no disponible]');
  });

  // Plantilla sin variables → devuelve igual
  test('devuelve la plantilla sin cambios si no tiene variables', () => {
    // Arrange
    const template = 'Mensaje sin variables.';
    const variables = { nombre: 'Test' };
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('Mensaje sin variables.');
  });

  // Plantilla vacía → string vacío
  test('devuelve string vacío para plantilla vacía', () => {
    // Arrange
    const template = '';
    const variables = { nombre: 'Test' };
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('');
  });

  // Variable con valor numérico
  test('maneja variables con valores numéricos', () => {
    // Arrange
    const template = 'Precio: ${{precio}}';
    const variables = { precio: 1200 };
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('Precio: $1200');
  });

  // Variable con valor null → [no disponible]
  test('reemplaza variable con valor null con [no disponible]', () => {
    // Arrange
    const template = 'Link: {{link_catalogo}}';
    const variables = { link_catalogo: null };
    // Act
    const result = buildMessage(template, variables);
    // Assert
    expect(result).toBe('Link: [no disponible]');
  });
});
