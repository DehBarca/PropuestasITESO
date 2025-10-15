import {
  showMessage,
  showLoader,
  hideLoader,
  toggleElementVisibility,
  isValidEmail,
  isEmptyString,
  API_ENDPOINTS,
  REDIRECT_DELAY_MS,
  fetchJSON,
} from './utils.js';

// ============================================
// CONSTANTS
// ============================================
const ERROR_MESSAGES = {
  REQUIRED_FIELDS: 'Todos los campos son requeridos',
  INVALID_EMAIL: 'Por favor ingrese un email válido',
  LOGIN_ERROR: 'Error al iniciar sesión',
  SERVER_ERROR: 'Error al conectar con el servidor',
};

const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Inicio de sesión exitoso',
};

// ============================================
// LOGIN LOGIC
// ============================================
async function performLogin(email, password) {
  try {
    const { response, data } = await fetchJSON(API_ENDPOINTS.AUTH_LOGIN, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.ok && data.success) {
      showMessage(SUCCESS_MESSAGES.LOGIN_SUCCESS);
      setTimeout(() => {
        window.location.href = '/HomeLoggedin.html';
      }, REDIRECT_DELAY_MS);
    } else {
      showMessage(data.message || ERROR_MESSAGES.LOGIN_ERROR, true);
    }
  } catch (error) {
    console.error('Login error:', error);
    showMessage(ERROR_MESSAGES.SERVER_ERROR, true);
  }
}

// ============================================
// VALIDATION
// ============================================
function validateLoginForm(email, password) {
  if (isEmptyString(email) || isEmptyString(password)) {
    showMessage(ERROR_MESSAGES.REQUIRED_FIELDS, true);
    return false;
  }

  if (!isValidEmail(email)) {
    showMessage(ERROR_MESSAGES.INVALID_EMAIL, true);
    return false;
  }

  return true;
}

// ============================================
// EVENT HANDLERS
// ============================================
async function handleLoginSubmit(event, form, loader) {
  event.preventDefault();

  const email = form.elements['email'].value.trim();
  const password = form.elements['password'].value;

  if (!validateLoginForm(email, password)) {
    return;
  }

  toggleElementVisibility(loader, form);

  try {
    await performLogin(email, password);
  } catch (error) {
    console.error('Error processing login:', error);
    showMessage(ERROR_MESSAGES.LOGIN_ERROR, true);
  } finally {
    toggleElementVisibility(form, loader);
  }
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formLogin');
  const loader = document.getElementById('loader');

  if (!form) {
    console.error('Login form not found');
    return;
  }

  form.addEventListener('submit', (event) => {
    handleLoginSubmit(event, form, loader);
  });
});
