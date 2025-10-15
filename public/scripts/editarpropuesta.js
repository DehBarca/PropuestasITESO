import {
  showMessage,
  getQueryParam,
  API_ENDPOINTS,
  REDIRECT_DELAY_MS,
  isEmptyString,
  fetchJSON,
} from './utils.js';

// ============================================
// CONSTANTS
// ============================================
const ERROR_MESSAGES = {
  LOAD_ERROR: 'Error al cargar la propuesta',
  UPDATE_ERROR: 'Error al actualizar la propuesta',
  REQUIRED_FIELDS: 'Todos los campos son requeridos',
  INVALID_ID: 'ID de propuesta no válido',
};

const SUCCESS_MESSAGES = {
  UPDATE_SUCCESS: 'Propuesta actualizada exitosamente',
};

const CATEGORY_SEPARATOR = ',';

// ============================================
// STATE
// ============================================
let propuestaId = null;

// ============================================
// DOM ELEMENTS
// ============================================
let tituloInput = null;
let descripcionInput = null;
let categoriaInput = null;
let imgInput = null;
let mensajeDiv = null;
let form = null;

// ============================================
// UTILITIES
// ============================================
function parseCategories(categoryString) {
  return categoryString
    .split(CATEGORY_SEPARATOR)
    .map((category) => category.trim())
    .filter((category) => category.length > 0);
}

function displayMessage(message, isError = false) {
  const alertType = isError ? 'danger' : 'success';
  mensajeDiv.innerHTML = `<div class="alert alert-${alertType}">${message}</div>`;
}

// ============================================
// PROPUESTA LOADING
// ============================================
async function loadPropuestaData() {
  try {
    const response = await fetch(`${API_ENDPOINTS.PROPUESTAS}/${propuestaId}`);
    
    if (!response.ok) {
      throw new Error('Failed to load propuesta');
    }

    const propuesta = await response.json();
    populateForm(propuesta);
  } catch (error) {
    console.error('Error loading propuesta:', error);
    displayMessage(ERROR_MESSAGES.LOAD_ERROR, true);
  }
}

function populateForm(propuesta) {
  tituloInput.value = propuesta.title || '';
  descripcionInput.value = propuesta.descripcion || '';
  categoriaInput.value = propuesta.category.join(', ') || '';
  imgInput.value = propuesta.img || '';
}

// ============================================
// PROPUESTA UPDATE
// ============================================
function validateFormData(formData) {
  if (isEmptyString(formData.title)) {
    displayMessage('El título es requerido', true);
    return false;
  }

  if (isEmptyString(formData.descripcion)) {
    displayMessage('La descripción es requerida', true);
    return false;
  }

  if (formData.category.length === 0) {
    displayMessage('Debe agregar al menos una categoría', true);
    return false;
  }

  return true;
}

function getFormData() {
  return {
    title: tituloInput.value.trim(),
    descripcion: descripcionInput.value.trim(),
    category: parseCategories(categoriaInput.value),
    img: imgInput.value.trim(),
  };
}

async function updatePropuesta(formData) {
  try {
    const { response, data } = await fetchJSON(`${API_ENDPOINTS.PROPUESTAS}/${propuestaId}`, {
      method: 'PUT',
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      displayMessage(SUCCESS_MESSAGES.UPDATE_SUCCESS);
      setTimeout(() => {
        window.location.href = 'HomeLoggedin.html';
      }, REDIRECT_DELAY_MS);
    } else {
      displayMessage(data.message || ERROR_MESSAGES.UPDATE_ERROR, true);
    }
  } catch (error) {
    console.error('Error updating propuesta:', error);
    displayMessage(ERROR_MESSAGES.UPDATE_ERROR, true);
  }
}

// ============================================
// EVENT HANDLERS
// ============================================
async function handleFormSubmit(event) {
  event.preventDefault();

  const formData = getFormData();

  if (!validateFormData(formData)) {
    return;
  }

  await updatePropuesta(formData);
}

// ============================================
// INITIALIZATION
// ============================================
function initializeDOMElements() {
  tituloInput = document.getElementById('titulo');
  descripcionInput = document.getElementById('descripcion');
  categoriaInput = document.getElementById('categoria');
  imgInput = document.getElementById('img');
  mensajeDiv = document.getElementById('mensaje');
  form = document.getElementById('form-editar-propuesta');

  return tituloInput && descripcionInput && categoriaInput && imgInput && mensajeDiv && form;
}

async function initializeEditPropuestaPage() {
  propuestaId = getQueryParam('id');

  if (!propuestaId) {
    showMessage(ERROR_MESSAGES.INVALID_ID, true);
    return;
  }

  if (!initializeDOMElements()) {
    console.error('Required DOM elements not found');
    return;
  }

  await loadPropuestaData();

  form.addEventListener('submit', handleFormSubmit);
}

window.addEventListener('DOMContentLoaded', initializeEditPropuestaPage);
