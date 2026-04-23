const IMG_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';

// DOM Elements
const moviesGrid = document.getElementById('moviesGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const sectionTitle = document.getElementById('sectionTitle');

// Hero Elements
const hero = document.getElementById('hero');
const heroTitle = document.getElementById('heroTitle');
const heroOverview = document.getElementById('heroOverview');
const watchTrailerBtn = document.getElementById('watchTrailerBtn');
const heroVideoContainer = document.getElementById('heroVideoContainer');

// Modal Elements
const modal = document.getElementById('trailerModal');
const closeModal = document.querySelector('.close-modal');
const trailerIframe = document.getElementById('trailerIframe');

let currentFeaturedMovieId = null;

// Initialize app
async function init() {
    await loadPopularMovies();
    
    // Event Listeners
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    watchTrailerBtn.addEventListener('click', () => {
        if (currentFeaturedMovieId) {
            openTrailer(currentFeaturedMovieId);
        }
    });
    
    closeModal.addEventListener('click', closeTrailerModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeTrailerModal();
        }
    });
}

// Fetch Popular Movies
async function loadPopularMovies() {
    try {
        const res = await fetch('/api/popular');
        const data = await res.json();
        
        if (data.results && data.results.length > 0) {
            renderMovies(data.results);
            setFeaturedMovie(data.results[0]); // Set first popular movie as hero
        }
    } catch (error) {
        console.error("Error loading popular movies:", error);
        moviesGrid.innerHTML = '<p style="color: red;">Failed to load movies. Did you add the API Key to .env?</p>';
    }
}

// Handle Search
async function handleSearch() {
    const query = searchInput.value.trim();
    if (!query) return;
    
    sectionTitle.textContent = `Search Results for "${query}"`;
    moviesGrid.innerHTML = '<div class="loader">Loading...</div>';
    
    try {
        const res = await fetch(`/api/search?query=${encodeURIComponent(query)}`);
        const data = await res.json();
        
        if (data.results && data.results.length > 0) {
            renderMovies(data.results);
        } else {
            moviesGrid.innerHTML = '<p>No movies found.</p>';
        }
    } catch (error) {
        console.error("Error searching movies:", error);
        moviesGrid.innerHTML = '<p style="color: red;">Failed to search movies.</p>';
    }
}

// Render Movies
function renderMovies(movies) {
    moviesGrid.innerHTML = '';
    movies.forEach(movie => {
        if (!movie.poster_path) return;
        
        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <img class="movie-poster" src="${IMG_BASE_URL + movie.poster_path}" alt="${movie.title}">
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-rating"><i class="fa-solid fa-star"></i> ${movie.vote_average.toFixed(1)}</div>
            </div>
        `;
        
        // Click to view trailer
        card.addEventListener('click', () => openTrailer(movie.id));
        
        moviesGrid.appendChild(card);
    });
}

// Set Featured Movie (Hero Section)
async function setFeaturedMovie(movie) {
    currentFeaturedMovieId = movie.id;
    heroTitle.textContent = movie.title;
    heroOverview.textContent = movie.overview;
    hero.style.backgroundImage = `url(${BACKDROP_BASE_URL + movie.backdrop_path})`;
    watchTrailerBtn.style.display = 'flex';

    // Try to get a trailer for background
    try {
        const res = await fetch(`/api/movie/${movie.id}/videos`);
        const data = await res.json();
        if (data.results && data.results.length > 0) {
            // Find a trailer
            const trailer = data.results.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube');
            if (trailer) {
                // Set background video (muted, autoplay, loop)
                heroVideoContainer.innerHTML = `
                    <iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailer.key}" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
                `;
            }
        }
    } catch(err) {
        console.error("Could not load background video", err);
    }
}

// Open Trailer Modal
async function openTrailer(movieId) {
    try {
        const res = await fetch(`/api/movie/${movieId}/videos`);
        const data = await res.json();
        
        if (data.results && data.results.length > 0) {
            const trailer = data.results.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube') || data.results[0];
            trailerIframe.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
            modal.style.display = 'block';
        } else {
            alert("No trailer available for this movie.");
        }
    } catch (error) {
        console.error("Error fetching trailer:", error);
    }
}

// Close Trailer Modal
function closeTrailerModal() {
    modal.style.display = 'none';
    trailerIframe.src = ''; // Stop playing video
}

// Run init
init();
