import {
  getCurrentUser,
  showMessage,
  API_ENDPOINTS,
  DEFAULT_PLACEHOLDER_IMAGE,
  fetchJSON,
} from './utils.js';

// ============================================
// CONSTANTS
// ============================================
const ERROR_MESSAGES = {
  LOGOUT_ERROR: 'Error al cerrar sesión',
  SAVE_ERROR: 'Error al guardar propuesta',
};

const SUCCESS_MESSAGES = {
  LOGOUT_SUCCESS: 'Sesión cerrada exitosamente',
};

const CSS_CLASSES = {
  BOOKMARK_OUTLINE: 'btn-outline-warning',
  BOOKMARK_FILLED: 'btn-warning',
  ICON_BOOKMARK: 'bi-bookmark',
  ICON_BOOKMARK_FILL: 'bi-bookmark-fill',
};

const DEFAULT_VALUES = {
  AUTHOR_NAME: 'Autor desconocido',
};

// ============================================
// LOGOUT FUNCTIONALITY
// ============================================
async function handleLogout() {
  try {
    const { response } = await fetchJSON(API_ENDPOINTS.AUTH_LOGOUT, {
      method: 'POST',
    });

    if (response.ok) {
      localStorage.clear();
      window.location.href = '/login.html';
    } else {
      showMessage(ERROR_MESSAGES.LOGOUT_ERROR, true);
    }
  } catch (error) {
    console.error('Logout error:', error);
    showMessage(ERROR_MESSAGES.LOGOUT_ERROR, true);
  }
}

// ============================================
// SAVE BUTTON FUNCTIONALITY
// ============================================
function toggleSaveButtonState(button, isAdded) {
  const icon = button.querySelector('i');
  
  if (isAdded) {
    button.classList.remove(CSS_CLASSES.BOOKMARK_OUTLINE);
    button.classList.add(CSS_CLASSES.BOOKMARK_FILLED);
    icon.classList.remove(CSS_CLASSES.ICON_BOOKMARK);
    icon.classList.add(CSS_CLASSES.ICON_BOOKMARK_FILL);
  } else {
    button.classList.remove(CSS_CLASSES.BOOKMARK_FILLED);
    button.classList.add(CSS_CLASSES.BOOKMARK_OUTLINE);
    icon.classList.remove(CSS_CLASSES.ICON_BOOKMARK_FILL);
    icon.classList.add(CSS_CLASSES.ICON_BOOKMARK);
  }
}

async function handleSaveButtonClick(propuestaId, button) {
  try {
    const { response, data } = await fetchJSON(`${API_ENDPOINTS.USERS}/save/${propuestaId}`, {
      method: 'POST',
    });

    if (data.success) {
      toggleSaveButtonState(button, data.action === 'added');
    } else {
      showMessage(ERROR_MESSAGES.SAVE_ERROR, true);
    }
  } catch (error) {
    console.error('Save error:', error);
    showMessage(ERROR_MESSAGES.SAVE_ERROR, true);
  }
}

// ============================================
// CARD EVENT LISTENERS
// ============================================
function attachSaveButtonListener(cardDiv) {
  const saveBtn = cardDiv.querySelector('.save-btn');
  
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const propuestaId = saveBtn.dataset.id;
      await handleSaveButtonClick(propuestaId, saveBtn);
    });
  }
}

function addCardEventListeners(cardDiv, isOwner) {
  attachSaveButtonListener(cardDiv);
  
  // Note: Other event listeners (like, dislike, comment, edit, delete)
  // should be added here if needed. Currently only save button is implemented
  // in this file. The full implementation is in home.js
}

// ============================================
// CARD CREATION
// ============================================
function isUserOwner(propuesta, currentUser) {
  return currentUser && propuesta.autor && propuesta.autor._id === currentUser.id;
}

function createOwnerControlsHTML(propuestaId) {
  return `
    <div class="mt-2 d-flex justify-content-between">
      <button class="btn btn-warning btn-sm edit-btn" data-id="${propuestaId}">
        <i class="bi bi-pencil"></i> Editar
      </button>
      <button class="btn btn-danger btn-sm delete-btn" data-id="${propuestaId}">
        <i class="bi bi-trash"></i> Eliminar
      </button>
    </div>
  `;
}

function createCategoriesHTML(categories) {
  return categories
    .map(
      (category) =>
        `<button class="btn btn-primary btn-sm card-category me-1 mb-1" disabled>${category}</button>`
    )
    .join('');
}

function createCardHTML(propuesta, isOwner) {
  const authorName = propuesta.autor?.user || DEFAULT_VALUES.AUTHOR_NAME;
  const imageUrl = propuesta.img || DEFAULT_PLACEHOLDER_IMAGE;
  const likesCount = propuesta.likes || 0;
  const dislikesCount = propuesta.dislikes || 0;
  const ownerControls = isOwner ? createOwnerControlsHTML(propuesta._id) : '';

  return `
    <div class="card h-100">
      <a href="comentarios.html?id=${propuesta._id}">
        <img src="${imageUrl}" class="card-img-top" alt="${propuesta.title}">
      </a>
      <div class="card-body d-flex flex-column">
        <a href="comentarios.html?id=${propuesta._id}" class="text-decoration-none text-dark">
          <h5 class="card-title">${propuesta.title}</h5>
        </a>
        <div class="mb-2">
          ${createCategoriesHTML(propuesta.category)}
        </div>
        <p class="card-text">${propuesta.descripcion}</p>
        <p class="card-text text-muted mb-1"><small>Autor: ${authorName}</small></p>
        <div class="mt-auto">
          <div class="d-flex justify-content-between align-items-center">
            <button class="btn btn-outline-success like-btn" data-id="${propuesta._id}">
              <i class="bi bi-hand-thumbs-up"></i> 
              <span class="likes-count">${likesCount}</span>
            </button>
            <button class="btn btn-outline-danger dislike-btn" data-id="${propuesta._id}">
              <i class="bi bi-hand-thumbs-down"></i>
              <span class="dislikes-count">${dislikesCount}</span>
            </button>
            <button class="btn btn-outline-primary comment-btn" data-id="${propuesta._id}">
              <i class="bi bi-chat"></i> Comentar
            </button>
            <button class="btn btn-outline-warning save-btn" data-id="${propuesta._id}" title="Guardar">
              <i class="bi bi-bookmark"></i>
            </button>
          </div>
          ${ownerControls}
        </div>
      </div>
    </div>
  `;
}

function createCard(propuesta, currentUser) {
  const cardDiv = document.createElement('div');
  cardDiv.className = 'col-md-4 mb-4';

  const isOwner = isUserOwner(propuesta, currentUser);
  cardDiv.innerHTML = createCardHTML(propuesta, isOwner);

  addCardEventListeners(cardDiv, isOwner);

  return cardDiv;
}

// ============================================
// INITIALIZATION
// ============================================
async function initializeHomeLoggedinPage() {
  const logoutBtn = document.getElementById('logoutBtn');
  
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  const currentUser = await getCurrentUser();
  
  // Additional initialization can be added here
  // For example, loading propuestas, setting up pagination, etc.
}

document.addEventListener('DOMContentLoaded', initializeHomeLoggedinPage);

// Export functions for use in other modules if needed
export { createCard, addCardEventListeners };
