// ============================================
// CONSTANTS
// ============================================
export const TOAST_DURATION_MS = 3000;
export const REDIRECT_DELAY_MS = 1500;
export const DEBOUNCE_DELAY_MS = 300;
export const ITEMS_PER_PAGE = 6;

export const API_ENDPOINTS = {
  AUTH_LOGIN: '/api/auth/login',
  AUTH_LOGOUT: '/api/auth/logout',
  USERS: '/api/users',
  USERS_ME: '/api/users/me',
  PROPUESTAS: '/api/propuestas',
  COMENTARIOS: '/api/comentarios',
};

export const ALERT_TYPES = {
  SUCCESS: 'success',
  DANGER: 'danger',
  WARNING: 'warning',
  INFO: 'info',
};

export const DEFAULT_PLACEHOLDER_IMAGE = 'https://via.placeholder.com/150';

// ============================================
// URL UTILITIES
// ============================================
export function getPageNumber() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('page');
}

export function updateURL(page) {
  const newUrl = new URL(window.location.href);
  newUrl.searchParams.set('page', page);
  window.history.pushState({}, '', newUrl);
}

export function getQueryParam(paramName) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(paramName);
}

// ============================================
// UI UTILITIES
// ============================================
export function showMessage(message, isError = false) {
  const alertType = isError ? ALERT_TYPES.DANGER : ALERT_TYPES.SUCCESS;
  const toast = document.createElement('div');
  toast.className = `alert alert-${alertType} position-fixed bottom-0 end-0 m-3`;
  toast.style.zIndex = '9999';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, TOAST_DURATION_MS);
}

export function showLoader(loaderElement) {
  if (loaderElement) {
    loaderElement.style.display = 'block';
  }
}

export function hideLoader(loaderElement) {
  if (loaderElement) {
    loaderElement.style.display = 'none';
  }
}

export function toggleElementVisibility(showElement, hideElement) {
  if (showElement) {
    showElement.style.display = 'block';
  }
  if (hideElement) {
    hideElement.style.display = 'none';
  }
}

// ============================================
// VALIDATION UTILITIES
// ============================================
export function isValidEmail(email) {
  if (!email || typeof email !== 'string') {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function isEmptyString(value) {
  return !value || value.trim() === '';
}

export function validateRequiredFields(fields) {
  for (const [fieldName, fieldValue] of Object.entries(fields)) {
    if (isEmptyString(fieldValue)) {
      return {
        isValid: false,
        message: `El campo ${fieldName} es requerido`,
      };
    }
  }
  return { isValid: true };
}

// ============================================
// AUTH UTILITIES
// ============================================
export async function getCurrentUser() {
  try {
    const response = await fetch(API_ENDPOINTS.USERS_ME, {
      credentials: 'include',
    });
    const data = await response.json();
    
    if (data.success && data.user) {
      return data.user;
    }
    return null;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
}

export function redirectToLogin() {
  window.location.href = '/login.html';
}

export function redirectToHome() {
  window.location.href = '/HomeLoggedin.html';
}

// ============================================
// HTTP UTILITIES
// ============================================
export async function fetchJSON(url, options = {}) {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, mergedOptions);
    const data = await response.json();
    return { response, data };
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}

// ============================================
// DEBOUNCE UTILITY
// ============================================
export function debounce(func, delay = DEBOUNCE_DELAY_MS) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// ============================================
// DOM UTILITIES
// ============================================
export function createElement(tag, className = '', innerHTML = '') {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (innerHTML) {
    element.innerHTML = innerHTML;
  }
  return element;
}

export function removeElement(element) {
  if (element && element.parentNode) {
    element.parentNode.removeChild(element);
  }
}

// ============================================
// DATE UTILITIES
// ============================================
export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
