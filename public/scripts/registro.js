import {
  showMessage,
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
  REGISTRATION_ERROR: 'Error al registrarse',
  SERVER_ERROR: 'Error al conectar con el servidor',
};

const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Registro exitoso',
};

const USER_ROLE = {
  DEFAULT: 'user',
};

// ============================================
// REGISTRATION LOGIC
// ============================================
async function performRegistration(nombre, email, password) {
  try {
    const { response, data } = await fetchJSON(API_ENDPOINTS.USERS, {
      method: 'POST',
      body: JSON.stringify({
        user: nombre,
        email: email.toLowerCase(),
        password: password,
        role: USER_ROLE.DEFAULT,
      }),
    });

    if (response.ok && data.success) {
      showMessage(SUCCESS_MESSAGES.REGISTRATION_SUCCESS);
      setTimeout(() => {
        window.location.href = 'login.html';
      }, REDIRECT_DELAY_MS);
    } else {
      showMessage(data.message || ERROR_MESSAGES.REGISTRATION_ERROR, true);
    }
  } catch (error) {
    console.error('Registration error:', error);
    showMessage(ERROR_MESSAGES.SERVER_ERROR, true);
  }
}

// ============================================
// VALIDATION
// ============================================
function validateRegistrationForm(nombre, email, password) {
  if (isEmptyString(nombre) || isEmptyString(email) || isEmptyString(password)) {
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
async function handleRegistrationSubmit(event, form, loader) {
  event.preventDefault();

  const nombre = form.elements['nombre'].value.trim();
  const email = form.elements['email'].value.trim();
  const password = form.elements['password'].value;

  if (!validateRegistrationForm(nombre, email, password)) {
    return;
  }

  toggleElementVisibility(loader, form);

  try {
    await performRegistration(nombre, email, password);
  } catch (error) {
    console.error('Error processing registration:', error);
    showMessage(ERROR_MESSAGES.REGISTRATION_ERROR, true);
  } finally {
    toggleElementVisibility(form, loader);
  }
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formRegistro');
  const loader = document.getElementById('loader');

  if (!form) {
    console.error('Registration form not found');
    return;
  }

  form.addEventListener('submit', (event) => {
    handleRegistrationSubmit(event, form, loader);
  });
});
