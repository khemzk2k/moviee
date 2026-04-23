require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY;

app.use(cors());
app.use(express.static('public'));

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

// Search movies
app.get('/api/search', async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ error: 'Query parameter is required' });
        }
        const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
            params: {
                api_key: TMDB_API_KEY,
                query: query,
                include_adult: false
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error("Error fetching from TMDB:", error.message);
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

// Get popular movies
app.get('/api/popular', async (req, res) => {
    try {
        const response = await axios.get(`${TMDB_BASE_URL}/movie/popular`, {
            params: {
                api_key: TMDB_API_KEY
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error("Error fetching popular movies:", error.message);
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

// Get movie videos (trailers)
app.get('/api/movie/:id/videos', async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get(`${TMDB_BASE_URL}/movie/${id}/videos`, {
            params: {
                api_key: TMDB_API_KEY
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error("Error fetching videos:", error.message);
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
