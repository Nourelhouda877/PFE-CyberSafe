/**
 * Form Validation Utilities (JavaScript)
 * Provides reusable validation functions for common form scenarios
 */

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} True if valid email
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password
 * @returns {Object} { isValid: boolean, feedback: string[] }
 */
export const validatePasswordStrength = (password) => {
  const feedback = [];

  if (password.length < 8) {
    feedback.push('Minimum 8 caractères requis');
  }
  if (!/[A-Z]/.test(password)) {
    feedback.push('Au moins une majuscule requise');
  }
  if (!/[a-z]/.test(password)) {
    feedback.push('Au moins une minuscule requise');
  }
  if (!/\d/.test(password)) {
    feedback.push('Au moins un chiffre requis');
  }

  return {
    isValid: feedback.length === 0,
    feedback,
  };
};

/**
 * Validate login form
 * @param {string} email - Email
 * @param {string} password - Password
 * @returns {Object} { isValid: boolean, errors: Array }
 */
export const validateLoginForm = (email, password) => {
  const errors = [];

  if (!email?.trim()) {
    errors.push({ field: 'email', message: 'Email requis' });
  } else if (!validateEmail(email)) {
    errors.push({ field: 'email', message: 'Format email invalide' });
  }

  if (!password?.trim()) {
    errors.push({ field: 'password', message: 'Mot de passe requis' });
  } else if (password.length < 6) {
    errors.push({ field: 'password', message: 'Minimum 6 caractères' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate registration form
 * @param {Object} data - Form data { email, password, confirmPassword, nom, prenom, age }
 * @returns {Object} { isValid: boolean, errors: Array }
 */
export const validateRegisterForm = (data) => {
  const errors = [];

  if (!data.email?.trim()) {
    errors.push({ field: 'email', message: 'Email requis' });
  } else if (!validateEmail(data.email)) {
    errors.push({ field: 'email', message: 'Format email invalide' });
  }

  if (!data.password?.trim()) {
    errors.push({ field: 'password', message: 'Mot de passe requis' });
  } else {
    const strength = validatePasswordStrength(data.password);
    if (!strength.isValid) {
      errors.push({
        field: 'password',
        message: strength.feedback.join(', '),
      });
    }
  }

  if (data.password !== data.confirmPassword) {
    errors.push({
      field: 'confirmPassword',
      message: 'Les mots de passe ne correspondent pas',
    });
  }

  if (data.age && (data.age < 5 || data.age > 120)) {
    errors.push({ field: 'age', message: 'Âge invalide' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate password reset form
 * @param {Object} data - Form data { code, newPassword, confirmPassword }
 * @returns {Object} { isValid: boolean, errors: Array }
 */
export const validatePasswordResetForm = (data) => {
  const errors = [];

  if (!data.code?.trim()) {
    errors.push({ field: 'code', message: 'Code de vérification requis' });
  }

  if (!data.newPassword?.trim()) {
    errors.push({ field: 'newPassword', message: 'Mot de passe requis' });
  } else {
    const strength = validatePasswordStrength(data.newPassword);
    if (!strength.isValid) {
      errors.push({
        field: 'newPassword',
        message: strength.feedback.join(', '),
      });
    }
  }

  if (data.newPassword !== data.confirmPassword) {
    errors.push({
      field: 'confirmPassword',
      message: 'Les mots de passe ne correspondent pas',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate profile update form
 * @param {Object} data - Form data { nom, prenom, email }
 * @returns {Object} { isValid: boolean, errors: Array }
 */
export const validateProfileForm = (data) => {
  const errors = [];

  if (!data.email?.trim()) {
    errors.push({ field: 'email', message: 'Email requis' });
  } else if (!validateEmail(data.email)) {
    errors.push({ field: 'email', message: 'Format email invalide' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Get error message for a specific field
 * @param {Array} errors - Array of error objects
 * @param {string} field - Field name
 * @returns {string|null} Error message or null
 */
export const getFieldError = (errors, field) => {
  const error = errors.find((e) => e.field === field);
  return error?.message || null;
};

/**
 * Check if field has error
 * @param {Array} errors - Array of error objects
 * @param {string} field - Field name
 * @returns {boolean} True if field has error
 */
export const hasFieldError = (errors, field) => {
  return errors.some((e) => e.field === field);
};

export default {
  validateEmail,
  validatePasswordStrength,
  validateLoginForm,
  validateRegisterForm,
  validatePasswordResetForm,
  validateProfileForm,
  getFieldError,
  hasFieldError,
};
