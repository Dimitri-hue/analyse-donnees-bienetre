const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('views'));

const db = new sqlite3.Database('database.sqlite');

// Créer la table
db.run(`
    CREATE TABLE IF NOT EXISTS reponses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        age INTEGER,
        sommeil REAL,
        qualite_sommeil INTEGER,
        heures_ecran REAL,
        exercice INTEGER,
        stress INTEGER,
        productivite INTEGER
    )
`);

// ============ ROUTES ============

// Formulaire
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Soumettre données
app.post('/submit', (req, res) => {
    const { age, sommeil, qualite_sommeil, heures_ecran, exercice, stress, productivite } = req.body;
    db.run(
        'INSERT INTO reponses (age, sommeil, qualite_sommeil, heures_ecran, exercice, stress, productivite) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [age, sommeil, qualite_sommeil, heures_ecran, exercice, stress, productivite],
        (err) => {
            res.json({ success: !err, error: err ? err.message : null });
        }
    );
});

// API toutes données
app.get('/api/donnees', (req, res) => {
    db.all('SELECT * FROM reponses', [], (err, rows) => {
        res.json({ success: !err, data: rows });
    });
});

// Page analyse descriptive
app.get('/analyse', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'analyse.html'));
});

// API analyse descriptive
app.get('/api/analyse', (req, res) => {
    db.all('SELECT * FROM reponses', [], (err, rows) => {
        if (err || rows.length === 0) {
            res.json({ success: false, error: 'Aucune donnée' });
            return;
        }
        
        const stats = {
            total: rows.length,
            age_moyen: moyenne(rows.map(r => r.age)),
            sommeil_moyen: moyenne(rows.map(r => r.sommeil)),
            productivite_moyenne: moyenne(rows.map(r => r.productivite)),
            corr_sommeil: correlation(rows.map(r => r.sommeil), rows.map(r => r.productivite)),
            corr_stress: correlation(rows.map(r => r.stress), rows.map(r => r.productivite)),
            corr_exercice: correlation(rows.map(r => r.exercice), rows.map(r => r.productivite)),
            corr_ecran: correlation(rows.map(r => r.heures_ecran), rows.map(r => r.productivite))
        };
        res.json({ success: true, stats });
    });
});

// ============ RÉGRESSION ============

// Page régression
app.get('/regression', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'regression.html'));
});

// API régression
app.get('/api/regression', (req, res) => {
    db.all('SELECT sommeil, productivite FROM reponses', [], (err, rows) => {
        if (err || rows.length < 2) {
            res.json({ success: false, error: 'Pas assez de données (minimum 2 réponses)' });
            return;
        }
        
        const x = rows.map(r => r.sommeil);
        const y = rows.map(r => r.productivite);
        const n = x.length;
        const meanX = x.reduce((a,b) => a+b, 0) / n;
        const meanY = y.reduce((a,b) => a+b, 0) / n;
        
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
});

// ============ FONCTIONS ============

function moyenne(arr) {
    return arr.reduce((a,b) => a+b, 0) / arr.length;
}

function correlation(x, y) {
    const n = x.length;
    const meanX = x.reduce((a,b) => a+b, 0) / n;
    const meanY = y.reduce((a,b) => a+b, 0) / n;
    let num = 0, denX = 0, denY = 0;
    for (let i = 0; i < n; i++) {
        num += (x[i] - meanX) * (y[i] - meanY);
        denX += Math.pow(x[i] - meanX, 2);
        denY += Math.pow(y[i] - meanY, 2);
    }
    return num / Math.sqrt(denX * denY);
}

// ============ DÉMARRAGE ============
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📊 Pages disponibles :`);
    console.log(`   - Formulaire: http://localhost:${PORT}/`);
    console.log(`   - Analyse descriptive: http://localhost:${PORT}/analyse`);
    console.log(`   - Régression: http://localhost:${PORT}/regression`);
});