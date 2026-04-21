const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('views'));

// Fichier JSON pour stocker les données
const DATA_FILE = path.join(__dirname, 'data.json');

// Initialiser le fichier données s'il n'existe pas
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Lire les données
function lireDonnees() {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
}

// Sauvegarder les données
function sauvegarderDonnees(donnees) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(donnees, null, 2));
}

// ============ ROUTES ============

// Formulaire
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Soumettre données
app.post('/submit', (req, res) => {
    const { age, sommeil, qualite_sommeil, heures_ecran, exercice, stress, productivite } = req.body;
    
    const donnees = lireDonnees();
    const nouvelleReponse = {
        id: donnees.length + 1,
        age: parseInt(age),
        sommeil: parseFloat(sommeil),
        qualite_sommeil: parseInt(qualite_sommeil),
        heures_ecran: parseFloat(heures_ecran),
        exercice: parseInt(exercice),
        stress: parseInt(stress),
        productivite: parseInt(productivite),
        date_creation: new Date().toISOString()
    };
    
    donnees.push(nouvelleReponse);
    sauvegarderDonnees(donnees);
    
    res.json({ success: true });
});

// API toutes données
app.get('/api/donnees', (req, res) => {
    const donnees = lireDonnees();
    res.json({ success: true, data: donnees });
});

// Page analyse descriptive
app.get('/analyse', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'analyse.html'));
});

// API analyse descriptive
app.get('/api/analyse', (req, res) => {
    const rows = lireDonnees();
    
    if (rows.length === 0) {
        res.json({ success: false, error: 'Aucune donnée' });
        return;
    }
    
    function moyenne(arr) {
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }
    
    function correlation(x, y) {
        const n = x.length;
        const meanX = x.reduce((a, b) => a + b, 0) / n;
        const meanY = y.reduce((a, b) => a + b, 0) / n;
        let num = 0, denX = 0, denY = 0;
        for (let i = 0; i < n; i++) {
            num += (x[i] - meanX) * (y[i] - meanY);
            denX += Math.pow(x[i] - meanX, 2);
            denY += Math.pow(y[i] - meanY, 2);
        }
        return num / Math.sqrt(denX * denY);
    }
    
    const ages = rows.map(r => r.age);
    const sommeils = rows.map(r => r.sommeil);
    const productivites = rows.map(r => r.productivite);
    const stresses = rows.map(r => r.stress);
    const exercices = rows.map(r => r.exercice);
    const ecrans = rows.map(r => r.heures_ecran);
    
    const stats = {
        total: rows.length,
        age_moyen: moyenne(ages),
        sommeil_moyen: moyenne(sommeils),
        productivite_moyenne: moyenne(productivites),
        corr_sommeil: correlation(sommeils, productivites),
        corr_stress: correlation(stresses, productivites),
        corr_exercice: correlation(exercices, productivites),
        corr_ecran: correlation(ecrans, productivites)
    };
    
    res.json({ success: true, stats });
});

// Page régression
app.get('/regression', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'regression.html'));
});

// API régression
app.get('/api/regression', (req, res) => {
    const rows = lireDonnees();
    
    if (rows.length < 2) {
        res.json({ success: false, error: 'Pas assez de données (minimum 2 réponses)' });
        return;
    }
    
    const x = rows.map(r => r.sommeil);
    const y = rows.map(r => r.productivite);
    const n = x.length;
    const meanX = x.reduce((a, b) => a + b, 0) / n;
    const meanY = y.reduce((a, b) => a + b, 0) / n;
    
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
        num += (x[i] - meanX) * (y[i] - meanY);
        den += Math.pow(x[i] - meanX, 2);
    }
    
    const pente = num / den;
    const intercept = meanY - pente * meanX;
    const predictions = x.map(xi => pente * xi + intercept);
    const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - predictions[i], 2), 0);
    const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0);
    const r2 = 1 - (ssRes / ssTot);
    
    let qualite = "Faible";
    if (r2 > 0.7) qualite = "Excellente";
    else if (r2 > 0.5) qualite = "Bonne";
    else if (r2 > 0.3) qualite = "Moyenne";
    
    res.json({
        success: true,
        regression: {
            pente: pente,
            intercept: intercept,
            r2: r2,
            equation: `Productivité = ${pente.toFixed(2)} × Sommeil + ${intercept.toFixed(2)}`,
            prediction7h: pente * 7 + intercept,
            qualite: qualite
        },
        donnees: rows.map(r => ({ x: r.sommeil, y: r.productivite }))
    });
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:3000`);
});