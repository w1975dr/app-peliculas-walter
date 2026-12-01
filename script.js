const API_KEY = '039b9b9fbab5cb95d10737edbf26970c';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';
const POPULAR_URL = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es-MX`;
const SEARCH_URL = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=es-MX&query=`;

const container = document.getElementById('movies-container');
const form = document.getElementById('form');
const search = document.getElementById('search');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modal-content');
const logo = document.getElementById('logo');

// Cargar películas al iniciar
cargarPopulares();

function cargarPopulares() {
  search.value = '';
  obtenerPeliculas(POPULAR_URL);
}

async function obtenerPeliculas(url) {
  container.innerHTML = '<div class="spinner"></div>';
  console.log(POPULAR_URL)
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Error en la petición');
    const data = await res.json();
    mostrarPeliculas(data.results);
  } catch (error) {
    container.innerHTML = '<p>⚠️ Error al conectar. Revisa tu API_KEY en el archivo script.js.</p>';
  }
}

function mostrarPeliculas(peliculas) {
  container.innerHTML = '';
  if (peliculas.length === 0) {
    container.innerHTML = '<p>No se encontraron películas.</p>';
    return;
  }

  peliculas.forEach(peli => {
    const { title, poster_path, vote_average, release_date } = peli;
    const poster = poster_path
      ? IMG_URL + poster_path
      : 'https://placeholder.com';
    const anio = release_date ? release_date.split('-')[0] : 'N/A';

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${poster}" alt="${title}">
      <div class="card-info">
        <h3 class="card-title">${title}</h3>
        <div class="card-meta">
          <span>${anio}</span>
          <span class="rating">⭐ ${vote_average.toFixed(1)}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => abrirModal(peli, poster));
    container.appendChild(card);
  });
}

async function abrirModal(peli, poster) {
  // 1. Muestra los datos básicos al instante mientras busca el tráiler
  modalContent.innerHTML = `
    <span class="close-btn" id="close-modal">&times;</span>
    <img src="${poster}" alt="${peli.title}">
    <div class="modal-body">
      <h2>${peli.title}</h2>
      <p><strong>Estreno:</strong> ${peli.release_date || 'Desconocido'} | <strong>Puntuación:</strong> ⭐ ${peli.vote_average.toFixed(1)}</p>
      <p>${peli.overview || 'No hay sinopsis disponible en español.'}</p>
      <div id="trailer-container"><p>Buscando tráiler...</p></div>
    </div>
  `;
  modal.style.display = 'flex';
  document.getElementById('close-modal').addEventListener('click', cerrarModal);

  // 2. Consulta los videos de la película en TMDB
  try {
    const res = await fetch(`${BASE_URL}/movie/${peli.id}/videos?api_key=${API_KEY}&language=es-ES`);
    const data = await res.json();
    let videos = data.results;

    // Si no hay tráiler en español, lo busca en inglés (versión original)
    if (videos.length === 0) {
      const resEn = await fetch(`${BASE_URL}/movie/${peli.id}/videos?api_key=${API_KEY}&language=en-US`);
      const dataEn = await resEn.json();
      videos = dataEn.results;
    }

    const trailer = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer')|| videos.find(v => v.site === 'YouTube');

    const trailerContainer = document.getElementById('trailer-container');
    if (trailer) {
      trailerContainer.innerHTML = `
        <h3 style="margin-top: 15px;">Tráiler Oficial</h3>
        <iframe 
          width="100%" 
          height="280" 
          src="https://youtube.com/embed/${trailer.key}"
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen>
        </iframe>
      `;
    } else {
      trailerContainer.innerHTML = '<p><em>Tráiler no disponible para esta película.</em></p>';
    }
  } catch (error) {
    document.getElementById('trailer-container').innerHTML = '';
  }
}

function cerrarModal() {
  modal.style.display = 'none';
  modalContent.innerHTML = ''; // Detiene el audio/video de YouTube al cerrar
}

logo.addEventListener('click', cargarPopulares);

window.addEventListener('click', (e) => {
  if (e.target === modal) cerrarModal();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = search.value.trim();
  if (texto) {
    obtenerPeliculas(SEARCH_URL + encodeURIComponent(texto));
  } else {
    cargarPopulares();
  }
});

