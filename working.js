/**
 * Skonvertuje body z Prodboardu na steny pre Cabinet Vision (ORDX)
 * @param {Array<{x: number, y: number}>} points - Pole po sebe idúcich bodov stien
 * @returns {Array} Pole objektov stien s dĺžkou, uhlom, číslom steny, bodmi a susednou ľavou stenou
 */
export function convertPointsToCVWalls(points) {
    if (!points || points.length < 2) {
        return [];
    }

    const walls = [];
    const totalWalls = points.length - 1;

    for (let i = 0; i < totalWalls; i++) {
        const start = points[i];
        const end = points[i + 1];

        const dx = end.x - start.x;
        const dy = end.y - start.y;

        const length = Math.sqrt(dx * dx + dy * dy);
        const radians = Math.atan2(-dy, dx);
        let angleDegrees = radians * (180 / Math.PI);

        if (Object.is(angleDegrees, -0)) {
            angleDegrees = 0;
        }

        // Určenie čísla steny naľavo (predchádzajúcej steny)
        let leftWallNumber;
        if (i === 0) {
            // Pre PRVÚ stenu je stena naľavo tá POSLEDNÁ (predpoklad uzavretej miestnosti)
            leftWallNumber = totalWalls; 
            
            // POZNÁMKA: Ak by miestnosť NIE JE uzavretá, použi:
            // leftWallNumber = 0; 
        } else {
            // Pre všetky ostatné steny je to proste index predchádzajúcej steny (i - 1) posunutý o +1
            leftWallNumber = i; 
        }

        walls.push({
            wallNumber: i + 1,
            leftWallNumber: leftWallNumber, // Číslo steny naľavo
            startPoint: { x: start.x, y: start.y },
            endPoint: { x: end.x, y: end.y },
            length: Number(length.toFixed(4)), 
            angle: Number(angleDegrees.toFixed(4))
        });
    }

    return walls;
}