const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');

const regex = /const fbMeals = data\.allMeals \|\| {};[\s\S]*?localStorage\.setItem\('completedWorkoutDays', JSON\.stringify\(completedDays\)\);/;
const replaceStr = `// AKILLI SENKRONİZASYON (Merge Local & Firebase)
                        let syncNeeded = false;
                        
                        // Kalori
                        let fbMeals = data.allMeals || {};
                        const localMeals = JSON.parse(localStorage.getItem('allMeals') || '{}');
                        for (const d in localMeals) {
                            const localTotal = ['breakfast','lunch','dinner','snack'].reduce((acc, m) => acc + (localMeals[d]?.[m]?.length || 0), 0);
                            const fbTotal = ['breakfast','lunch','dinner','snack'].reduce((acc, m) => acc + (fbMeals[d]?.[m]?.length || 0), 0);
                            if (localTotal > fbTotal) {
                                fbMeals[d] = localMeals[d];
                                syncNeeded = true;
                            }
                        }

                        const todayMeals = fbMeals[todayKey] || {};
                        let calConsumedLocal = 0;
                        ['breakfast','lunch','dinner','snack'].forEach(m => {
                            (todayMeals[m] || []).forEach(f => calConsumedLocal += f.totalCalories || 0);
                        });
                        calConsumed = calConsumedLocal;

                        // Profil hedefi
                        if (data.profile?.age && data.profile?.height && data.profile?.weight) {
                            let bmr = data.profile.gender === 'erkek'
                                ? 10 * data.profile.weight + 6.25 * data.profile.height - 5 * data.profile.age + 5
                                : 10 * data.profile.weight + 6.25 * data.profile.height - 5 * data.profile.age - 161;
                            let tdee = Math.round(bmr * (data.profile.activity || 1.2));
                            if (data.profile.goal === 'lose') tdee = Math.max(tdee - 500, 1200);
                            else if (data.profile.goal === 'gain') tdee += 300;
                            calGoal = tdee;
                        } else if (data.dailyGoal) {
                            calGoal = data.dailyGoal;
                        }
                        localStorage.setItem('allMeals', JSON.stringify(fbMeals));

                        // Su
                        let fbWater = data.allWaterData || {};
                        const localWater = JSON.parse(localStorage.getItem('allWaterData') || '{}');
                        for (const d in localWater) {
                            if (!fbWater[d] || (localWater[d].consumed || 0) > (fbWater[d].consumed || 0)) {
                                fbWater[d] = localWater[d];
                                syncNeeded = true;
                            }
                        }

                        const todayWater = fbWater[todayKey] || {};
                        waterConsumed = todayWater.consumed || 0;
                        waterGoal = todayWater.goal || data.waterGoal || waterGoal;
                        
                        localStorage.setItem('allWaterData', JSON.stringify(fbWater));
                        localStorage.setItem('waterGoal', waterGoal);

                        // Antrenman
                        const fbDays = data.completedWorkoutDays || [];
                        const localDays = JSON.parse(localStorage.getItem('completedWorkoutDays') || '[]');
                        completedDays = Array.from(new Set([...fbDays, ...localDays]));
                        
                        if (fbDays.length !== completedDays.length) {
                            syncNeeded = true;
                        }
                        localStorage.setItem('completedWorkoutDays', JSON.stringify(completedDays));

                        // Eger LocalStorage'dan FB'ye aktarilacak veri varsa, Firebase'e tekrar kaydet
                        if (syncNeeded) {
                            setDoc(userRef, { allMeals: fbMeals, allWaterData: fbWater, completedWorkoutDays: completedDays }, { merge: true }).catch(e=>console.warn(e));
                        }`;

c = c.replace(regex, replaceStr);
fs.writeFileSync('index.html', c);
console.log('Sync algorithm successfully injected!');
