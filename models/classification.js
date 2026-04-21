function distance(point1, point2) {
    return Math.sqrt(point1.reduce((sum, val, i) => sum + Math.pow(val - point2[i], 2), 0));
}

function kNN(features, labels, nouveauPoint, k = 3) {
    const distances = features.map((point, index) => ({
        distance: distance(point, nouveauPoint),
        label: labels[index]
    }));
    
    distances.sort((a, b) => a.distance - b.distance);
    const kPlusProches = distances.slice(0, k);
    
    const votes = {};
    kPlusProches.forEach(voisin => {
        votes[voisin.label] = (votes[voisin.label] || 0) + 1;
    });
    
    let prediction = null;
    let maxVotes = 0;
    for (const [classe, count] of Object.entries(votes)) {
        if (count > maxVotes) {
            maxVotes = count;
            prediction = classe;
        }
    }
    
    return prediction;
}

module.exports = { kNN };