// ============ RÉGRESSION LINÉAIRE SIMPLE ============
function regressionSimple(x, y) {
    const n = x.length;
    
    // Moyennes
    const meanX = x.reduce((a, b) => a + b, 0) / n;
    const meanY = y.reduce((a, b) => a + b, 0) / n;
    
    // Calcul du coefficient de régression
    let numerateur = 0;
    let denominateur = 0;
    
    for (let i = 0; i < n; i++) {
        numerateur += (x[i] - meanX) * (y[i] - meanY);
        denominateur += Math.pow(x[i] - meanX, 2);
    }
    
    const pente = numerateur / denominateur;
    const intercept = meanY - pente * meanX;
    
    // Prédictions
    const predictions = x.map(xi => pente * xi + intercept);
    
    // R² (coefficient de détermination)
    const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - predictions[i], 2), 0);
    const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0);
    const r2 = 1 - (ssRes / ssTot);
    
    // Exemple de prédiction
    const prediction7h = pente * 7 + intercept;
    
    // Qualité du modèle
    let qualite = "Faible";
    if (r2 > 0.7) qualite = "Excellente";
    else if (r2 > 0.5) qualite = "Bonne";
    else if (r2 > 0.3) qualite = "Moyenne";
    
    return {
        type: "Régression linéaire simple",
        variable_x: "Heures de sommeil",
        variable_y: "Productivité",
        equation: `Productivité = ${pente.toFixed(2)} × Sommeil + ${intercept.toFixed(2)}`,
        pente: pente,
        intercept: intercept,
        r2: r2,
        qualite: qualite,
        prediction7h: prediction7h
    };
}

// ============ RÉGRESSION LINÉAIRE MULTIPLE ============
function regressionMultiple(X, Y) {
    const n = X.length;
    const p = X[0].length;
    
    // Ajouter une colonne de 1 pour l'intercept
    const XavecIntercept = X.map(row => [1, ...row]);
    
    // Méthode par gradient descent
    let coefficients = new Array(p + 1).fill(0);
    const learningRate = 0.0001;
    const iterations = 5000;
    
    for (let iter = 0; iter < iterations; iter++) {
        const gradients = new Array(p + 1).fill(0);
        
        for (let i = 0; i < n; i++) {
            let prediction = 0;
            for (let j = 0; j <= p; j++) {
                prediction += coefficients[j] * XavecIntercept[i][j];
            }
            
            const error = prediction - Y[i];
            
            for (let j = 0; j <= p; j++) {
                gradients[j] += error * XavecIntercept[i][j];
            }
        }
        
        for (let j = 0; j <= p; j++) {
            coefficients[j] -= learningRate * gradients[j] / n;
        }
    }
    
    // Calcul R²
    let ssRes = 0;
    let ssTot = 0;
    const meanY = Y.reduce((a, b) => a + b, 0) / n;
    
    for (let i = 0; i < n; i++) {
        let prediction = 0;
        for (let j = 0; j <= p; j++) {
            prediction += coefficients[j] * XavecIntercept[i][j];
        }
        ssRes += Math.pow(Y[i] - prediction, 2);
        ssTot += Math.pow(Y[i] - meanY, 2);
    }
    
    const r2 = 1 - (ssRes / ssTot);
    
    let qualite = "Faible";
    if (r2 > 0.7) qualite = "Excellente";
    else if (r2 > 0.5) qualite = "Bonne";
    else if (r2 > 0.3) qualite = "Moyenne";
    
    // Prédiction pour un profil type (sommeil=7h, écran=5h, exercice=3, stress=4)
    const profilType = [1, 7, 5, 3, 4];
    let predictionExemple = 0;
    for (let j = 0; j <= p; j++) {
        predictionExemple += coefficients[j] * profilType[j];
    }
    
    const nomsVariables = ["Intercept", "Sommeil", "Heures écran", "Exercice (1-5)", "Stress (1-10)"];
    
    return {
        type: "Régression linéaire multiple",
        variables: nomsVariables,
        coefficients: coefficients.map(c => c.toFixed(4)),
        equation: `Productivité = ${coefficients[0].toFixed(2)} + ${coefficients[1].toFixed(2)}×Sommeil + ${coefficients[2].toFixed(2)}×Écran + ${coefficients[3].toFixed(2)}×Exercice + ${coefficients[4].toFixed(2)}×Stress`,
        r2: r2,
        qualite: qualite,
        prediction_profil_type: predictionExemple.toFixed(2)
    };
}

// ============ EXPORTS ============
module.exports = { 
    regressionSimple, 
    regressionMultiple 
};