import {
  showMessage,
  getCurrentUser,
  redirectToLogin,
  API_ENDPOINTS,
  REDIRECT_DELAY_MS,
  isEmptyString,
  fetchJSON,
} from './utils.js';

// ============================================
// CONSTANTS
// ============================================
const ERROR_MESSAGES = {
  NOT_AUTHENTICATED: 'No autenticado',
  CREATE_ERROR: 'No se pudo crear la propuesta',
  NETWORK_ERROR: 'Error de red o servidor',
  REQUIRED_FIELDS: 'Todos los campos son requeridos',
};

const SUCCESS_MESSAGES = {
  CREATE_SUCCESS: '¡Propuesta creada exitosamente!',
};

const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

const ROLE_ICONS = {
  [USER_ROLES.ADMIN]: '<i class="bi bi-shield-check"></i> Admin',
  [USER_ROLES.USER]: '<i class="bi bi-person"></i> Usuario',
};

// ============================================
// DOM ELEMENTS
// ============================================
let form = null;
let mensajeDiv = null;

// ============================================
// USER ROLE DISPLAY
// ============================================
function displayUserRole(role) {
  const roleSpan = document.querySelector('.navbar .text-light');
  if (roleSpan && ROLE_ICONS[role]) {
    roleSpan.innerHTML = ROLE_ICONS[role];
  }
}

async function checkUserAuthentication() {
  try {
    const user = await getCurrentUser();
    
    if (!user || !user.role) {
      redirectToLogin();
      return null;
    }

    displayUserRole(user.role);
    return user;
  } catch (error) {
    console.error('Authentication error:', error);
    redirectToLogin();
    return null;
  }
}

// ============================================
// FORM VALIDATION
// ============================================
function validatePropuestaForm(formData) {
  if (isEmptyString(formData.title)) {
    displayMessage('El título es requerido', true);
    return false;
  }

  if (isEmptyString(formData.descripcion)) {
    displayMessage('La descripción es requerida', true);
    return false;
  }

  if (isEmptyString(formData.category)) {
    displayMessage('La categoría es requerida', true);
    return false;
  }

  return true;
}

// ============================================
// PROPUESTA CREATION
// ============================================
function getFormData(userId) {
  const title = document.getElementById('titulo').value.trim();
  const descripcion = document.getElementById('descripcion').value.trim();
  const category = document.getElementById('categoria').value.trim();
  const img = document.getElementById('img').value.trim();

  return {
    title,
    descripcion,
    category: [category],
    img: img || undefined,
    autor: userId,
  };
}

function displayMessage(message, isError = false) {
  const alertType = isError ? 'danger' : 'success';
  mensajeDiv.innerHTML = `<div class="alert alert-${alertType}">${message}</div>`;
}

async function createPropuesta(propuestaData) {
  try {
    const { response, data } = await fetchJSON(API_ENDPOINTS.PROPUESTAS, {
      method: 'POST',
      body: JSON.stringify(propuestaData),
    });

    if (response.ok && data) {
      displayMessage(SUCCESS_MESSAGES.CREATE_SUCCESS);
      setTimeout(() => {
        window.location.href = 'HomeLoggedin.html';
      }, REDIRECT_DELAY_MS);
    } else {
      displayMessage(data.message || ERROR_MESSAGES.CREATE_ERROR, true);
    }
  } catch (error) {
    console.error('Error creating propuesta:', error);
    displayMessage(ERROR_MESSAGES.NETWORK_ERROR, true);
  }
}

// ============================================
// EVENT HANDLERS
// ============================================
async function handleFormSubmit(event) {
  event.preventDefault();

  const user = await getCurrentUser();
  
  if (!user || !user.id) {
    displayMessage(ERROR_MESSAGES.NOT_AUTHENTICATED, true);
    return;
  }

  const formData = getFormData(user.id);

  if (!validatePropuestaForm(formData)) {
    return;
  }

  await createPropuesta(formData);
}

// ============================================
// INITIALIZATION
// ============================================
function initializeDOMElements() {
  form = document.getElementById('form-nueva-propuesta');
  mensajeDiv = document.getElementById('mensaje');
  return form && mensajeDiv;
}

async function initializeNuevaPropuestaPage() {
  if (!initializeDOMElements()) {
    console.error('Required DOM elements not found');
    return;
  }

  const user = await checkUserAuthentication();
  
  if (!user) {
    return;
  }

  form.addEventListener('submit', handleFormSubmit);
}

document.addEventListener('DOMContentLoaded', initializeNuevaPropuestaPage);
