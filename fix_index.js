const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');

c = c.replace(/window\.addEventListener\('storage', \(e\) => {[\s\S]*?updateActivityRings\(\);[\s\S]*?}\);/g, `window.addEventListener('storage', (e) => {
                if (e.key === 'allWaterData' || e.key === 'allMeals' || e.key === 'completedWorkoutDays') {
                    updateActivityRings(true);
                }
            });`);

c = c.replace(/document\.addEventListener\('visibilitychange', \(\) => {[\s\S]*?updateActivityRings\(\);[\s\S]*?}\);/g, `document.addEventListener('visibilitychange', () => {
                if (!document.hidden) updateActivityRings(true);
            });`);

c = c.replace('async function updateActivityRings() {', 'async function updateActivityRings(fromLocalEvent = false) {');

c = c.replace(/if \(currentUserId\) {\s*try {\s*const userRef = doc\(db, 'users', currentUserId\);/, `if (currentUserId && !fromLocalEvent) {
                try {
                    const userRef = doc(db, 'users', currentUserId);`);

fs.writeFileSync('index.html', c);
console.log('Fixed');
