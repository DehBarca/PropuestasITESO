import {
  getCurrentUser,
  API_ENDPOINTS,
  showMessage,
} from './utils.js';

// ============================================
// CONSTANTS
// ============================================
const ERROR_MESSAGES = {
  LOAD_PROFILE_ERROR: 'Error al cargar el perfil',
  LOAD_PROPUESTAS_ERROR: 'Error al cargar las propuestas',
  LOAD_STATS_ERROR: 'Error al cargar las estadísticas',
};

const DEFAULT_VALUES = {
  NO_NAME: 'Sin nombre',
  NO_EMAIL: '',
  NO_PUBLICATIONS: '<li class="list-group-item">No tienes publicaciones</li>',
  COMING_SOON: '<li class="list-group-item">Próximamente...</li>',
};

// ============================================
// DOM ELEMENTS
// ============================================
let userNameElement = null;
let userEmailElement = null;
let userStatsElement = null;
let userPropuestasElement = null;
let userContribucionesElement = null;

// ============================================
// USER INFO DISPLAY
// ============================================
function displayUserInfo(user) {
  userNameElement.textContent = user.user || DEFAULT_VALUES.NO_NAME;
  userEmailElement.textContent = user.email || DEFAULT_VALUES.NO_EMAIL;
}

// ============================================
// STATISTICS CALCULATION
// ============================================
function calculateTotalLikes(propuestas) {
  return propuestas.reduce((total, propuesta) => {
    return total + (propuesta.likes || 0);
  }, 0);
}

function createStatsHTML(stats) {
  return [
    `<li class="list-group-item">Publicaciones: <b>${stats.totalPublicaciones}</b></li>`,
    `<li class="list-group-item">Votos recibidos: <b>${stats.totalLikes}</b></li>`,
    `<li class="list-group-item">Comentarios en tus propuestas: <b>${stats.totalComentarios}</b></li>`,
    `<li class="list-group-item">Proyectos seguidos: <b>${stats.proyectosSeguidos}</b></li>`,
  ].join('');
}

function displayUserStats(stats) {
  userStatsElement.innerHTML = createStatsHTML(stats);
}

// ============================================
// PROPUESTAS DISPLAY
// ============================================
function createPropuestaItemHTML(propuesta) {
  const categories = (propuesta.category || []).join(', ');
  const likesCount = propuesta.likes || 0;
  const dislikesCount = propuesta.dislikes || 0;

  return `
    <li class="list-group-item d-flex flex-column align-items-start">
      <span class="fw-bold">${propuesta.title}</span>
      <span class="text-muted small">${propuesta.descripcion}</span>
      <span class="badge bg-primary mt-1">${categories}</span>
      <span class="small mt-1">Likes: ${likesCount} | Dislikes: ${dislikesCount}</span>
    </li>
  `;
}

function displayUserPropuestas(propuestas) {
  if (!propuestas || propuestas.length === 0) {
    userPropuestasElement.innerHTML = DEFAULT_VALUES.NO_PUBLICATIONS;
    return;
  }

  userPropuestasElement.innerHTML = propuestas
    .map(createPropuestaItemHTML)
    .join('');
}

// ============================================
// DATA FETCHING
// ============================================
async function fetchUserPropuestas(userId) {
  try {
    const response = await fetch(`${API_ENDPOINTS.PROPUESTAS}?autor=${userId}`, {
      credentials: 'include',
    });
    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('Error fetching propuestas:', error);
    throw error;
  }
}

async function fetchComentariosStats(userId) {
  try {
    const response = await fetch(
      `${API_ENDPOINTS.PROPUESTAS}/estadisticas/${userId}/comentarios`,
      { credentials: 'include' }
    );
    const data = await response.json();
    return data.totalComentarios || 0;
  } catch (error) {
    console.error('Error fetching comentarios stats:', error);
    return 0;
  }
}

async function fetchSavedPropuestas() {
  try {
    const response = await fetch(`${API_ENDPOINTS.USERS}/saved`, {
      credentials: 'include',
    });
    const data = await response.json();
    return data.success && Array.isArray(data.saved) ? data.saved.length : 0;
  } catch (error) {
    console.error('Error fetching saved propuestas:', error);
    return 0;
  }
}

// ============================================
// PROFILE LOADING
// ============================================
async function loadUserProfile() {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      showMessage('Usuario no autenticado', true);
      return;
    }

    displayUserInfo(user);

    const [propuestas, totalComentarios, proyectosSeguidos] = await Promise.all([
      fetchUserPropuestas(user.id),
      fetchComentariosStats(user.id),
      fetchSavedPropuestas(),
    ]);

    const stats = {
      totalPublicaciones: propuestas.length,
      totalLikes: calculateTotalLikes(propuestas),
      totalComentarios,
      proyectosSeguidos,
    };

    displayUserStats(stats);
    displayUserPropuestas(propuestas);

    userContribucionesElement.innerHTML = DEFAULT_VALUES.COMING_SOON;
  } catch (error) {
    console.error('Error loading profile:', error);
    showMessage(ERROR_MESSAGES.LOAD_PROFILE_ERROR, true);
  }
}

// ============================================
// INITIALIZATION
// ============================================
function initializeDOMElements() {
  userNameElement = document.getElementById('userName');
  userEmailElement = document.getElementById('userEmail');
  userStatsElement = document.getElementById('userStats');
  userPropuestasElement = document.getElementById('userPropuestas');
  userContribucionesElement = document.getElementById('userContribuciones');

  return (
    userNameElement &&
    userEmailElement &&
    userStatsElement &&
    userPropuestasElement &&
    userContribucionesElement
  );
}

async function initializeProfilePage() {
  if (!initializeDOMElements()) {
    console.error('Required DOM elements not found');
    return;
  }

  await loadUserProfile();
}

document.addEventListener('DOMContentLoaded', initializeProfilePage);
