const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('views'));

// ============ ROUTES ============

// Formulaire
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Page analyse descriptive
app.get('/analyse', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'analyse.html'));
});

// Page régression
app.get('/regression', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'regression.html'));
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});