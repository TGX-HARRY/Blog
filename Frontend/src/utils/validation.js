/**
 * Validates an email address format
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(String(email).trim());
}

/**
 * Calculates password strength
 * @param {string} password
 * @returns {{ score: number, label: string, color: string, feedback: string[] }}
 */
export function getPasswordStrength(password = '') {
  const feedback = [];
  let score = 0;

  if (!password) {
    return { score: 0, label: 'Empty', color: 'bg-stone-200', feedback: ['Password is required'] };
  }

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('At least 8 characters');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('At least one uppercase letter');
  }

  if (/[0-9]/.test(password)) {
    score += 1;
  } else {
    feedback.push('At least one number');
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score += 1;
  } else {
    feedback.push('At least one special character');
  }

  switch (score) {
    case 1:
      return { score: 1, label: 'Weak', color: 'bg-rose-500', feedback };
    case 2:
      return { score: 2, label: 'Fair', color: 'bg-amber-500', feedback };
    case 3:
      return { score: 3, label: 'Good', color: 'bg-blue-500', feedback };
    case 4:
      return { score: 4, label: 'Strong', color: 'bg-emerald-500', feedback: ['Strong password!'] };
    default:
      return { score: 0, label: 'Very Weak', color: 'bg-rose-400', feedback };
  }
}

/**
 * Validates post form data
 * @param {object} data
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validatePost(data) {
  const errors = {};

  if (!data.title || !data.title.trim()) {
    errors.title = 'Title is required';
  } else if (data.title.trim().length < 5) {
    errors.title = 'Title must be at least 5 characters';
  }

  if (!data.excerpt || !data.excerpt.trim()) {
    errors.excerpt = 'Excerpt is required';
  } else if (data.excerpt.trim().length < 20) {
    errors.excerpt = 'Excerpt should be at least 20 characters for good readability';
  }

  if (!data.content || !data.content.trim()) {
    errors.content = 'Article content is required';
  }

  if (!data.categories || data.categories.length === 0) {
    errors.categories = 'Please select at least one category';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
