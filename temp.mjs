
        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
        import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
        import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

        const firebaseConfig = {
            apiKey: "AIzaSyCKFa5uaLdSAfEQn9q3RF1S90aciQuEmnA",
            authDomain: "aifitcoach-13c0e.firebaseapp.com",
            projectId: "aifitcoach-13c0e",
            storageBucket: "aifitcoach-13c0e.firebasestorage.app",
            messagingSenderId: "919692419523",
            appId: "1:919692419523:web:0e7568d68407d0c71e9d76",
        };

        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const db = getFirestore(app);

        let currentLanguage = localStorage.getItem('userLanguage') || 'tr';
        let currentUserId = null;
        let selectedDate = new Date();

        function getDateKey(date) {
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        }

        function formatDate(date) {
            const monthNames = currentLanguage === 'en'
                ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                : ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
            return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        }

        function updateDateDisplay() {
            const dateDisplay = document.getElementById('dateDisplay');
            if (dateDisplay) dateDisplay.textContent = formatDate(selectedDate);
        }

        function changeDate(delta) {
            selectedDate.setDate(selectedDate.getDate() + delta);
            updateDateDisplay();
        }

        const GEMINI_API_KEY = 'AIzaSyAP9luhYDHIkw2u8DqTyusjt5OEz2ZePzw';

        async function sendMessage() {
            const input = document.getElementById('chatInput');
            const message = input.value.trim();
            const aiMessageDiv = document.getElementById('aiMessage');

            if (!message) {
                showToast(currentLanguage === 'tr' ? 'Lütfen bir soru yazın' : 'Please enter a question', 'warning');
                return;
            }

            aiMessageDiv.innerHTML = `<strong>${currentLanguage === 'tr' ? 'Siz:' : 'You:'}</strong> ${message}<br><br><div class="typing-indicator"><span></span><span></span><span></span> ${currentLanguage === 'tr' ? 'AI yazıyor...' : 'AI typing...'}</div>`;
            input.value = '';

            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{ text: `Sen bir fitness koçu ve spor uzmanısın. Kullanıcıya motive edici, kısa ve net cevap ver. Cevap dilin: ${currentLanguage === 'tr' ? 'Türkçe' : 'English'}. Soru: ${message}` }]
                        }]
                    })
                });

                const data = await response.json();

                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    aiMessageDiv.innerHTML = `<strong>🤖 AI FitCoach:</strong><br>${data.candidates[0].content.parts[0].text}`;
                } else {
                    aiMessageDiv.innerHTML = `<strong>🤖 AI FitCoach:</strong><br>${currentLanguage === 'tr' ? 'Üzgünüm, şu anda cevap veremiyorum.' : 'Sorry, I cannot answer right now.'}`;
                }
            } catch (error) {
                aiMessageDiv.innerHTML = `<strong>🤖 AI FitCoach:</strong><br>${currentLanguage === 'tr' ? 'Bağlantı hatası. Lütfen tekrar deneyin.' : 'Connection error. Please try again.'}`;
            }
        }

        function showToast(message, type) {
            const colors = { success: '#4caf50', error: '#f44336', warning: '#ff9800' };
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.style.background = colors[type] || colors.success;
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 2000);
        }

        function updateUserName() {
            const user = localStorage.getItem('currentUser');
            const nameSpan = document.getElementById('userNameDisplay');
            const loginBtn = document.getElementById('loginBtn');

            if (user && nameSpan) {
                const userData = JSON.parse(user);
                const displayName = localStorage.getItem('userDisplayName') || userData.name || userData.email?.split('@')[0] || '';

                if (loginBtn) loginBtn.style.display = 'none';
                nameSpan.textContent = `👤 ${displayName}`;
                nameSpan.style.display = 'inline';
            } else {
                if (loginBtn) loginBtn.style.display = 'inline-flex';
                if (nameSpan) nameSpan.style.display = 'none';
            }
        }

        // Sidebar menü
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const sidebar = document.getElementById('sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const sidebarClose = document.getElementById('sidebarClose');

        function openSidebar() {
            sidebar.classList.add('open');
            sidebarOverlay.classList.add('open');
        }

        function closeSidebar() {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('open');
        }

        if (hamburgerBtn) {
            hamburgerBtn.addEventListener('click', openSidebar);
            sidebarClose.addEventListener('click', closeSidebar);
            sidebarOverlay.addEventListener('click', closeSidebar);
        }

        const statsSectionTitle = document.getElementById('statsSectionTitle');
        const statsSubmenu = document.getElementById('statsSubmenu');
        const statsArrow = document.getElementById('statsArrow');

        // Workout Bottom Sheet HTML
        const workoutSheetHTML = `
            <div class="workout-sheet-overlay" id="workoutSheetOverlay"></div>
            <div class="workout-sheet" id="workoutSheet">
                <div class="workout-sheet-handle"></div>
                <div class="workout-sheet-icon"><i class="fas fa-fire"></i></div>
                <div class="workout-sheet-title">Bugün Antrenman Yaptın Mı? 💪</div>
                <div class="workout-sheet-desc">Günlük ilerlemeni kaydet!</div>
                <button class="workout-sheet-btn workout-sheet-btn-yes" onclick="answerWorkout(true)">
                    <i class="fas fa-check"></i> Evet, yaptım!
                </button>
                <button class="workout-sheet-btn workout-sheet-btn-no" onclick="answerWorkout(false)">
                    <i class="fas fa-times"></i> Hayır, yapmadım
                </button>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', workoutSheetHTML);

        if (statsSectionTitle) {
            statsSectionTitle.addEventListener('click', (e) => {
                e.stopPropagation();
                statsSubmenu.classList.toggle('open');
                statsArrow.classList.toggle('rotate');
            });
        }

        document.getElementById('sendMessageBtn').addEventListener('click', sendMessage);
        document.getElementById('chatInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

        onAuthStateChanged(auth, async (user) => {
            if (user) {
                currentUserId = user.uid;
                localStorage.setItem('currentUser', JSON.stringify({
                    uid: user.uid,
                    email: user.email,
                    name: user.displayName || user.email.split('@')[0]
                }));
                updateUserName();

                // Quest durumunu Firebase'den al
                const todayKey = getLogicalDateKey();
                try {
                    const userRef = doc(db, 'users', user.uid);
                    const userDoc = await getDoc(userRef);
                    if (userDoc.exists()) {
                        const fbQuests = userDoc.data()[`quests_${todayKey}`];
                        if (fbQuests) {
                            localStorage.setItem(`quests_${todayKey}`, JSON.stringify(fbQuests));
                        }
                    }
                } catch (e) {
                    console.error('Quest Firebase hatasi:', e);
                }

                checkAndRenderQuests();
                addXP(0); // Leaderboard icin XP sync
                // Halkalar Firebase'den cekilir (updateActivityRings async)
                await updateActivityRings();

            } else {
                currentUserId = null;
                updateUserName();
            }
        });


        // ===== DAILY QUESTS SYSTEM =====
        function getLogicalDateKey() {
            const logicalNow = new Date();
            return `${logicalNow.getFullYear()}-${String(logicalNow.getMonth() + 1).padStart(2, '0')}-${String(logicalNow.getDate()).padStart(2, '0')}`;
        }

        function loadXP() {
            const xp = parseInt(localStorage.getItem('userXP')) || 0;
            const level = Math.floor(xp / 100) + 1;
            const xpInLevel = xp % 100;

            document.getElementById('xpLevelBadge').textContent = `Lv ${level}`;
            document.getElementById('xpProgressFill').style.width = `${xpInLevel}%`;
            document.getElementById('xpText').textContent = `${xpInLevel} / 100 XP`;
        }

        function addXP(amount) {
            let xp = parseInt(localStorage.getItem('userXP')) || 0;
            const oldLevel = Math.floor(xp / 100) + 1;
            xp += amount;
            localStorage.setItem('userXP', xp);
            const newLevel = Math.floor(xp / 100) + 1;
            loadXP();

            // Sync to Firebase for Leaderboard
            if (typeof currentUserId !== 'undefined' && currentUserId) {
                try {
                    const userRef = doc(db, 'users', currentUserId);
                    const displayNameItem = localStorage.getItem('userDisplayName');
                    let emailStr = '';
                    try {
                        const cu = JSON.parse(localStorage.getItem('currentUser'));
                        if (cu && cu.email) emailStr = cu.email.split('@')[0];
                    } catch (e) { }

                    setDoc(userRef, {
                        xp: xp,
                        level: newLevel,
                        displayName: displayNameItem || emailStr || 'Sporcu'
                    }, { merge: true });
                } catch (e) {
                    console.error('Firebase XP sync error:', e);
                }
            }

            if (newLevel > oldLevel) {
                showToast(`🌟 ${currentLanguage === 'tr' ? 'Seviye atlandı!' : 'Level up!'} Lv ${newLevel}`, 'success');
                launchConfetti();
            }
        }

        async function checkAndRenderQuests(fromLocalEvent = false) {
            const todayKey = getLogicalDateKey();
            const isEn = currentLanguage === 'en';

            document.getElementById('questsBadgeText').textContent = isEn ? 'DAILY QUESTS' : 'GÜNLÜK GÖREVLER';

            // 1. Check Water Goal
            let waterAmount = 0;
            let waterGoal = parseInt(localStorage.getItem('waterGoal')) || 2500;
            const allWdStr = localStorage.getItem('allWaterData');
            if (allWdStr) {
                const wd = JSON.parse(allWdStr);
                if (wd[todayKey]) {
                    waterAmount = wd[todayKey].consumed || 0;
                    waterGoal = wd[todayKey].goal || waterGoal;
                }
            }
            const waterCompleted = waterAmount >= waterGoal && waterGoal > 0;

            // 2. Check Calorific Goal (e.g. log at least 80% baseline)
            let meals = localStorage.getItem('allMeals');
            let totalCals = 0;
            if (meals) {
                meals = JSON.parse(meals);
                if (meals[todayKey]) {
                    ['breakfast', 'lunch', 'dinner', 'snack'].forEach(type => {
                        meals[todayKey][type].forEach(f => totalCals += f.totalCalories);
                    });
                }
            }
            const userGoalCalories = parseInt(localStorage.getItem('userCalories')) || 2000;
            const calorieCompleted = totalCals >= (userGoalCalories * 0.80);

            // 3. Login / Action
            const loginCompleted = true; // Always true if they see this

            const quests = [
                {
                    id: 'water',
                    title: isEn ? 'Water Goal Met' : 'Su Hedefine Ulaş',
                    desc: isEn ? `Drink ${waterGoal} ml today` : `Bugün ${waterGoal} ml su iç.`,
                    xp: 20,
                    completed: waterCompleted
                },
                {
                    id: 'calories',
                    title: isEn ? 'Calorie Goal Met' : 'Kalori Hedefine Ulaş',
                    desc: isEn ? `Track meals to hit ${userGoalCalories} kcal` : `Bugün beslenmeni takip et.`,
                    xp: 30,
                    completed: calorieCompleted
                },
                {
                    id: 'login',
                    title: isEn ? 'Daily Login' : 'Günlük Giriş',
                    desc: isEn ? 'Log into the app today.' : 'Bugün uygulamayı açarak güne başla.',
                    xp: 10,
                    completed: loginCompleted
                }
            ];

            let savedQuests = localStorage.getItem(`quests_${todayKey}`);
            savedQuests = savedQuests ? JSON.parse(savedQuests) : { water: false, calories: false, login: false };

            let xpToAdd = 0;
            let newlyCompleted = false;
            let newlyCompletedLogin = false;

            quests.forEach(q => {
                if (q.completed && !savedQuests[q.id]) {
                    savedQuests[q.id] = true;
                    xpToAdd += q.xp;
                    newlyCompleted = true;
                    if (q.id === 'login') newlyCompletedLogin = true;
                }
            });

            if (newlyCompleted) {
                localStorage.setItem(`quests_${todayKey}`, JSON.stringify(savedQuests));
                if (xpToAdd > 0) {
                    addXP(xpToAdd);
                    if (xpToAdd >= 30) launchConfetti();
                }

                if (newlyCompletedLogin) {
                    setTimeout(() => {
                        showToast(isEn ? 'Daily login quest completed successfully!' : 'Günlük görevlerde günlük giriş görevini başarıyla tamamladınız!', 'success');
                    }, 500);
                }

                if (currentUserId && !fromLocalEvent) {
                    try {
                        const userRef = doc(db, 'users', currentUserId);
                        await setDoc(userRef, { [`quests_${todayKey}`]: savedQuests }, { merge: true });
                    } catch (e) {
                        console.error('Firebase save error:', e);
                    }
                }
            }

            const listEl = document.getElementById('questsList');
            if (listEl) {
                listEl.innerHTML = quests.map(q => {
                    const isDone = savedQuests[q.id];
                    return `
                        <div style="background:var(--bg-secondary); border:1px solid ${isDone ? 'var(--primary-soft)' : 'var(--border)'}; padding:10px 14px; border-radius:12px; display:flex; align-items:center; justify-content:space-between;">
                            <div>
                                <div style="font-size:14px; font-weight:600; color:${isDone ? 'var(--primary)' : 'var(--text-primary)'}; text-decoration:${isDone ? 'line-through' : 'none'};">${q.title}</div>
                                <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${q.desc}</div>
                            </div>
                            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; min-width:40px;">
                                <div style="font-size:14px; font-weight:700; color:${isDone ? 'var(--primary)' : 'var(--text-secondary)'};">${isDone ? '✔️' : '+' + q.xp + ' XP'}</div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }
        window.checkAndRenderQuests = checkAndRenderQuests;

        // ===== CONFETTI =====
        function launchConfetti() {
            // Konfeti efekti iptal edildi
        }

        // ===== QUICK TIMER =====
        let timerInterval = null;
        let timerSeconds = 0;
        let timerRunning = false;
        let timerCountdown = false;
        let timerTarget = 0;

        function setTimerPreset(seconds) {
            resetTimer();
            timerTarget = seconds;
            timerSeconds = seconds;
            timerCountdown = true;
            updateTimerDisplay();
            document.querySelectorAll('.timer-preset-btn').forEach(b => b.classList.remove('active'));
            event.target.classList.add('active');
        }
        window.setTimerPreset = setTimerPreset;

        function toggleTimer() {
            if (timerRunning) {
                clearInterval(timerInterval);
                timerRunning = false;
                document.getElementById('timerPlayIcon').className = 'fas fa-play';
            } else {
                timerRunning = true;
                document.getElementById('timerPlayIcon').className = 'fas fa-pause';
                timerInterval = setInterval(() => {
                    if (timerCountdown) {
                        timerSeconds--;
                        if (timerSeconds <= 0) {
                            timerSeconds = 0;
                            clearInterval(timerInterval);
                            timerRunning = false;
                            document.getElementById('timerPlayIcon').className = 'fas fa-play';
                            showToast(currentLanguage === 'tr' ? '⏰ Süre doldu!' : '⏰ Time\'s up!', 'success');
                            // Vibrate if supported (long repeating pattern)
                            if (navigator.vibrate) navigator.vibrate([800, 300, 800, 300, 800, 300, 1000]);
                        }
                    } else {
                        timerSeconds++;
                    }
                    updateTimerDisplay();
                }, 1000);
            }
        }
        window.toggleTimer = toggleTimer;

        function resetTimer() {
            clearInterval(timerInterval);
            timerRunning = false;
            timerSeconds = timerCountdown ? timerTarget : 0;
            document.getElementById('timerPlayIcon').className = 'fas fa-play';
            updateTimerDisplay();
        }
        window.resetTimer = resetTimer;

        function updateTimerDisplay() {
            const mins = Math.floor(timerSeconds / 60);
            const secs = timerSeconds % 60;
            document.getElementById('timerDisplay').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }

        document.addEventListener('DOMContentLoaded', async () => {
            updateUserName();
            checkAndRenderQuests();
            loadXP();

            // Localize timer
            const timerTitleEl = document.getElementById('timerTitle');
            const timerLabelEl = document.getElementById('timerLabel');
            if (timerTitleEl) timerTitleEl.textContent = currentLanguage === 'en' ? 'Quick Timer' : 'Hızlı Kronometre';
            if (timerLabelEl) timerLabelEl.textContent = currentLanguage === 'en' ? 'Rest / Workout timer' : 'Dinlenme / Antrenman süresi';
            updateActivityRings();

            // Su/kalori değişince halkayı güncelle (food.html'den geri dönünce)
            window.addEventListener('storage', (e) => {
                if (e.key === 'allWaterData' || e.key === 'allMeals' || e.key === 'completedWorkoutDays') {
                    updateActivityRings(true);
                }
            });

            // Sekme aktif olunca (sayfaya geri dönünce) halkayı yenile
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    updateActivityRings(true);
                }
            });
        });
        window.answerWorkout = answerWorkout;


        // ====== ACTIVITY RINGS FUNCTION (Firebase-first) ======
        async function updateActivityRings(fromLocalEvent = false) {
            const todayKey = getLogicalDateKey();

            // Tarih etiketini güncelle (sağ üst köşe)
            const ringsDateLabel = document.getElementById('ringsDateLabel');
            if (ringsDateLabel) {
                const logicalDate = new Date();
                const monthNames = currentLanguage === 'en'
                    ? ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
                    : ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
                ringsDateLabel.textContent = `${logicalDate.getDate()} ${monthNames[logicalDate.getMonth()]}`;
            }

            // Varsayilan degerler (Firebase gelene kadar localStorage fallback)
            let calGoal = parseInt(localStorage.getItem('userCalories')) || parseInt(localStorage.getItem('dailyGoal')) || 2000;
            let calConsumed = 0;
            let waterGoal = parseInt(localStorage.getItem('waterGoal')) || 2500;
            let waterConsumed = 0;
            let completedDays = JSON.parse(localStorage.getItem('completedWorkoutDays') || '[]');

            // --- Firebase'den oku ---
            if (currentUserId) {
                try {
                    const userRef = doc(db, 'users', currentUserId);
                    const userDoc = await getDoc(userRef);
                    if (userDoc.exists()) {
                        const data = userDoc.data();

                        // AKILLI SENKRONİZASYON (Merge Local & Firebase)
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
                                ? 10 * parseFloat(String(data.profile.weight || 0).replace(",", ".")) + 6.25 * parseFloat(String(data.profile.height || 0).replace(",", ".")) - 5 * parseInt(data.profile.age || 0) + 5
                                : 10 * parseFloat(String(data.profile.weight || 0).replace(",", ".")) + 6.25 * parseFloat(String(data.profile.height || 0).replace(",", ".")) - 5 * parseInt(data.profile.age || 0) - 161;
                            let tdee = Math.round(bmr * (parseFloat(String(data.profile.activity || 1.2).replace(",", ".")) || 1.2));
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

                        // Sync askedWorkout ve workoutLogs
                        if (data[`askedWorkout_${todayKey}`]) {
                            localStorage.setItem(`askedWorkout_${todayKey}`, data[`askedWorkout_${todayKey}`]);
                        }
                        if (data.workoutLogs) {
                            const localLogs = JSON.parse(localStorage.getItem('workoutLogs') || '{}');
                            const mergedLogs = { ...data.workoutLogs, ...localLogs };
                            localStorage.setItem('workoutLogs', JSON.stringify(mergedLogs));
                            if (Object.keys(mergedLogs).length > Object.keys(data.workoutLogs || {}).length) {
                                syncNeeded = true;
                            }
                        }

                        // Eger LocalStorage'dan FB'ye aktarilacak veri varsa, Firebase'e tekrar kaydet
                        if (syncNeeded) {
                            const logsToSync = JSON.parse(localStorage.getItem('workoutLogs') || '{}');
                            setDoc(userRef, { allMeals: fbMeals, allWaterData: fbWater, completedWorkoutDays: completedDays, workoutLogs: logsToSync }, { merge: true }).catch(e=>console.warn(e));
                        }
                    }
                } catch (e) {
                    console.warn('Firebase ring verisi alinamadi, localStorage kullaniliyor:', e);
                    // localStorage fallback
                    const allMeals = JSON.parse(localStorage.getItem('allMeals') || '{}');
                    if (allMeals[todayKey]) {
                        ['breakfast','lunch','dinner','snack'].forEach(m => {
                            (allMeals[todayKey][m] || []).forEach(f => calConsumed += f.totalCalories || 0);
                        });
                    }
                    const allWater = JSON.parse(localStorage.getItem('allWaterData') || '{}');
                    const todayWaterData = allWater[todayKey] || {};
                    waterGoal = todayWaterData.goal || parseInt(localStorage.getItem('waterGoal')) || 2500;
                    waterConsumed = todayWaterData.consumed || 0;
                }
            } else {
                // Giris yapilmamis: tamamen localStorage
                const allMeals = JSON.parse(localStorage.getItem('allMeals') || '{}');
                if (allMeals[todayKey]) {
                    ['breakfast','lunch','dinner','snack'].forEach(m => {
                        (allMeals[todayKey][m] || []).forEach(f => calConsumed += f.totalCalories || 0);
                    });
                }
                const allWater = JSON.parse(localStorage.getItem('allWaterData') || '{}');
                const todayWaterData = allWater[todayKey] || {};
                waterGoal = todayWaterData.goal || parseInt(localStorage.getItem('waterGoal')) || 2500;
                waterConsumed = todayWaterData.consumed || 0;
            }

            const calPct   = Math.min(calConsumed / calGoal, 1);
            const waterPct = Math.min(waterConsumed / waterGoal, 1);

            const didWorkoutToday = completedDays.includes(todayKey) ? 1 : 0;
            const workGoal = 1;
            const workPct  = Math.min(didWorkoutToday / workGoal, 1);

            // Antrenman sorusu kart
            const qCard = document.getElementById('dailyWorkoutQuestionCard');
            if (qCard) qCard.style.display = didWorkoutToday ? 'none' : 'flex';

            // SVG halka animasyonu
            const r1 = 57, r2 = 42, r3 = 27;
            const c1 = +(2 * Math.PI * r1).toFixed(2);
            const c2 = +(2 * Math.PI * r2).toFixed(2);
            const c3 = +(2 * Math.PI * r3).toFixed(2);
            setTimeout(() => {
                const calFill   = document.getElementById('ringCalFill');
                const workFill  = document.getElementById('ringWorkFill');
                const waterFill = document.getElementById('ringWaterFill');
                if (calFill)   { calFill.style.strokeDasharray   = c1; calFill.style.strokeDashoffset   = c1 * (1 - calPct);   }
                if (workFill)  { workFill.style.strokeDasharray  = c2; workFill.style.strokeDashoffset  = c2 * (1 - workPct);  }
                if (waterFill) { waterFill.style.strokeDasharray = c3; waterFill.style.strokeDashoffset = c3 * (1 - waterPct); }
            }, 300);

            // Legend guncelle
            const overall = Math.round(((calPct + workPct + waterPct) / 3) * 100);
            const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            set('ringsOverallPct', overall + '%');
            set('ringsCalVal',   `${Math.round(calConsumed)} / ${calGoal} kcal`);
            set('ringsCalPct',   Math.round(calPct   * 100) + '%');
            set('ringsWorkVal',  `${didWorkoutToday} / ${workGoal} gün`);
            set('ringsWorkPct',  Math.round(workPct  * 100) + '%');
            set('ringsWaterVal', `${Math.round(waterConsumed)} / ${waterGoal} ml`);
            set('ringsWaterPct', Math.round(waterPct * 100) + '%');
        }

        async function markWorkoutCompleted() {
            const todayKey = getLogicalDateKey();

            // localStorage guncelle
            const completedDays = JSON.parse(localStorage.getItem('completedWorkoutDays') || '[]');
            if (!completedDays.includes(todayKey)) {
                completedDays.push(todayKey);
                localStorage.setItem('completedWorkoutDays', JSON.stringify(completedDays));
            }

            // Firebase'e kaydet
            if (currentUserId) {
                try {
                    const userRef = doc(db, 'users', currentUserId);
                    await setDoc(userRef, { completedWorkoutDays: completedDays }, { merge: true });
                } catch (e) {
                    console.warn('Antrenman Firebase kaydedilemedi:', e);
                }
            }

            showToast('Harika! Antrenman listene eklendi. 💪', 'success');
            await updateActivityRings();
        }
        window.markWorkoutCompleted = markWorkoutCompleted;