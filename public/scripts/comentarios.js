import {
  showMessage,
  getCurrentUser,
  getQueryParam,
  API_ENDPOINTS,
  DEFAULT_PLACEHOLDER_IMAGE,
  formatDate,
  fetchJSON,
} from './utils.js';

// ============================================
// CONSTANTS
// ============================================
const ERROR_MESSAGES = {
  LOAD_PROPUESTA_ERROR: 'Error al cargar la propuesta',
  LOAD_COMENTARIOS_ERROR: 'Error al cargar comentarios',
  DELETE_COMENTARIO_ERROR: 'Error al eliminar comentario',
  ADD_COMENTARIO_ERROR: 'Error al agregar comentario',
  EMPTY_COMMENT: 'El comentario no puede estar vacío',
};

const SUCCESS_MESSAGES = {
  COMENTARIO_DELETED: 'Comentario eliminado exitosamente',
  COMENTARIO_ADDED: 'Comentario agregado exitosamente',
};

const CONFIRM_MESSAGES = {
  DELETE_COMENTARIO: '¿Eliminar este comentario?',
};

const DEFAULT_VALUES = {
  AUTHOR_NAME: 'Desconocido',
  ANONYMOUS: 'Anónimo',
};

// ============================================
// STATE
// ============================================
let currentUser = null;
let propuestaId = null;

// ============================================
// DOM ELEMENTS
// ============================================
let propuestaDiv = null;
let chatDiv = null;
let form = null;
let input = null;

// ============================================
// PROPUESTA RENDERING
// ============================================
function createPropuestaHTML(propuesta) {
  const authorName = propuesta.autor?.user || DEFAULT_VALUES.AUTHOR_NAME;
  const categories = propuesta.category.join(', ');
  const imageUrl = propuesta.img || DEFAULT_PLACEHOLDER_IMAGE;
  const likesCount = propuesta.likes?.length || propuesta.likes || 0;
  const dislikesCount = propuesta.dislikes?.length || propuesta.dislikes || 0;

  return `
    <div class="card mb-3">
      <div class="row g-0">
        <div class="col-md-4">
          <img src="${imageUrl}" class="img-fluid rounded-start" alt="${propuesta.title}">
        </div>
        <div class="col-md-8">
          <div class="card-body">
            <h5 class="card-title">${propuesta.title}</h5>
            <p class="card-text">${propuesta.descripcion}</p>
            <p class="card-text"><small class="text-muted">Categoría: ${categories}</small></p>
            <p class="card-text"><small class="text-muted">Autor: ${authorName}</small></p>
            <div class="d-flex gap-3 align-items-center mt-2">
              <span class="text-success">
                <i class="bi bi-hand-thumbs-up"></i> ${likesCount} Likes
              </span>
              <span class="text-danger">
                <i class="bi bi-hand-thumbs-down"></i> ${dislikesCount} Dislikes
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function loadPropuesta() {
  try {
    const response = await fetch(`${API_ENDPOINTS.PROPUESTAS}/${propuestaId}`);
    const propuesta = await response.json();
    propuestaDiv.innerHTML = createPropuestaHTML(propuesta);
  } catch (error) {
    console.error('Error loading propuesta:', error);
    showMessage(ERROR_MESSAGES.LOAD_PROPUESTA_ERROR, true);
  }
}

// ============================================
// COMENTARIOS RENDERING
// ============================================
function canDeleteComentario(comentario) {
  if (!currentUser) return false;
  return currentUser.id === comentario.autor._id || currentUser.role === 'admin';
}

function createComentarioHTML(comentario) {
  const authorName = comentario.autor?.user || DEFAULT_VALUES.ANONYMOUS;
  const formattedDate = formatDate(comentario.createdAt);
  const deleteButton = canDeleteComentario(comentario)
    ? `<button class="btn btn-sm btn-danger btn-eliminar-comentario mt-1" data-id="${comentario._id}">
         <i class="bi bi-trash"></i> Eliminar
       </button>`
    : '';

  return `
    <div class="mb-2" data-comentario-id="${comentario._id}">
      <b>${authorName}</b>
      <span class="text-muted small">${formattedDate}</span>
      <div>${comentario.texto}</div>
      ${deleteButton}
    </div>
  `;
}

async function loadComentarios() {
  try {
    const response = await fetch(`${API_ENDPOINTS.COMENTARIOS}/propuesta/${propuestaId}`);
    const data = await response.json();

    if (!data.success) {
      chatDiv.innerHTML = `<div class="text-danger">${ERROR_MESSAGES.LOAD_COMENTARIOS_ERROR}</div>`;
      return;
    }

    chatDiv.innerHTML = data.comentarios.map(createComentarioHTML).join('');
    attachDeleteEventListeners();
  } catch (error) {
    console.error('Error loading comentarios:', error);
    showMessage(ERROR_MESSAGES.LOAD_COMENTARIOS_ERROR, true);
  }
}

// ============================================
// COMENTARIO ACTIONS
// ============================================
async function deleteComentario(comentarioId) {
  try {
    const { response, data } = await fetchJSON(`${API_ENDPOINTS.COMENTARIOS}/${comentarioId}`, {
      method: 'DELETE',
    });

    if (data.success) {
      showMessage(SUCCESS_MESSAGES.COMENTARIO_DELETED);
      await loadComentarios();
    } else {
      showMessage(data.message || ERROR_MESSAGES.DELETE_COMENTARIO_ERROR, true);
    }
  } catch (error) {
    console.error('Error deleting comentario:', error);
    showMessage(ERROR_MESSAGES.DELETE_COMENTARIO_ERROR, true);
  }
}

async function addComentario(texto) {
  try {
    const { response, data } = await fetchJSON(
      `${API_ENDPOINTS.COMENTARIOS}/propuesta/${propuestaId}`,
      {
        method: 'POST',
        body: JSON.stringify({ texto }),
      }
    );

    if (response.ok) {
      input.value = '';
      await loadComentarios();
    } else {
      showMessage(data.message || ERROR_MESSAGES.ADD_COMENTARIO_ERROR, true);
    }
  } catch (error) {
    console.error('Error adding comentario:', error);
    showMessage(ERROR_MESSAGES.ADD_COMENTARIO_ERROR, true);
  }
}

// ============================================
// EVENT HANDLERS
// ============================================
function attachDeleteEventListeners() {
  document.querySelectorAll('.btn-eliminar-comentario').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const comentarioId = btn.dataset.id;
      if (confirm(CONFIRM_MESSAGES.DELETE_COMENTARIO)) {
        await deleteComentario(comentarioId);
      }
    });
  });
}

async function handleComentarioSubmit(event) {
  event.preventDefault();
  
  const texto = input.value.trim();
  if (!texto) {
    showMessage(ERROR_MESSAGES.EMPTY_COMMENT, true);
    return;
  }

  await addComentario(texto);
}

// ============================================
// INITIALIZATION
// ============================================
async function initializeComentariosPage() {
  propuestaId = getQueryParam('id');
  
  if (!propuestaId) {
    showMessage('ID de propuesta no encontrado', true);
    return;
  }

  propuestaDiv = document.getElementById('propuesta-info');
  chatDiv = document.getElementById('chat-comentarios');
  form = document.getElementById('form-comentario');
  input = document.getElementById('input-comentario');

  if (!propuestaDiv || !chatDiv || !form || !input) {
    console.error('Required DOM elements not found');
    return;
  }

  currentUser = await getCurrentUser();
  await loadPropuesta();
  await loadComentarios();

  form.addEventListener('submit', handleComentarioSubmit);
}

window.addEventListener('DOMContentLoaded', initializeComentariosPage);
