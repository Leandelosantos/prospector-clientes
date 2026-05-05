/**
 * Reemplaza variables {{nombre}} en una plantilla con los valores del objeto variables.
 * Variables no encontradas se reemplazan con [no disponible].
 * @param {string} template - Texto con placeholders {{variable}}
 * @param {Object} variables - Mapa de variable → valor
 * @returns {string}
 */
const buildMessage = (template, variables) => {
  if (!template || typeof template !== 'string') return '';

  return template.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    const value = variables[key];
    return value !== undefined && value !== null ? String(value) : '[no disponible]';
  });
};

module.exports = { buildMessage };
