// ========== AUTH.JS - FIREBASE ENTEGRASYONU ==========

// Firebase yapılandırması
const firebaseConfig = {
    apiKey: "AIzaSyCKFa5uaLdSAfEQn9q3RF1S90aciQuEmnA",
    authDomain: "aifitcoach-13c0e.firebaseapp.com",
    projectId: "aifitcoach-13c0e",
    storageBucket: "aifitcoach-13c0e.firebasestorage.app",
    messagingSenderId: "919692419523",
    appId: "1:919692419523:web:0e7568d68407d0c71e9d76",
};

// Tüm verileri Firebase'e kaydet
async function saveAllUserDataToFirebase(userId) {
    try {
        const { getFirestore, doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
        
        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const userRef = doc(db, 'users', userId);
        
        // Tüm verileri topla
        const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        const programs = JSON.parse(localStorage.getItem('myPrograms') || '[]');
        const photos = JSON.parse(localStorage.getItem('progressPhotos') || '[]');
        const allMeals = JSON.parse(localStorage.getItem('allMeals') || '{}');
        const allWaterData = JSON.parse(localStorage.getItem('allWaterData') || '{}');
        const displayName = localStorage.getItem('userDisplayName') || '';
        const dailyGoal = localStorage.getItem('dailyGoal') || '2000';
        
        await setDoc(userRef, {
            displayName: displayName,
            name: displayName,
            profile: profile,
            programs: programs,
            photos: photos,
            allMeals: allMeals,
            allWaterData: allWaterData,
            dailyGoal: dailyGoal,
            lastUpdated: new Date().toISOString()
        }, { merge: true });
        
        console.log('Tüm veriler Firebase\'e kaydedildi');
        return true;
    } catch (error) {
        console.error('Firebase kaydetme hatası:', error);
        return false;
    }
}

// Firebase'den tüm verileri yükle
async function loadAllUserDataFromFirebase(userId) {
    try {
        const { getFirestore, doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
        
        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            
            if (userData.profile) localStorage.setItem('userProfile', JSON.stringify(userData.profile));
            if (userData.programs) localStorage.setItem('myPrograms', JSON.stringify(userData.programs));
            if (userData.photos) localStorage.setItem('progressPhotos', JSON.stringify(userData.photos));
            if (userData.allMeals) localStorage.setItem('allMeals', JSON.stringify(userData.allMeals));
            if (userData.allWaterData) localStorage.setItem('allWaterData', JSON.stringify(userData.allWaterData));
            if (userData.dailyGoal) localStorage.setItem('dailyGoal', userData.dailyGoal);
            if (userData.displayName) localStorage.setItem('userDisplayName', userData.displayName);
            
            console.log('Tüm veriler Firebase\'den yüklendi');
            return true;
        }
        return false;
    } catch (error) {
        console.error('Firebase yükleme hatası:', error);
        return false;
    }
}

// Çıkış yap (verileri Firebase'e kaydet)
async function logoutUser() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (currentUser.uid) {
        // Önce verileri Firebase'e kaydet
        await saveAllUserDataToFirebase(currentUser.uid);
        
        try {
            const { getAuth, signOut } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
            const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
            
            const app = initializeApp(firebaseConfig);
            const auth = getAuth(app);
            await signOut(auth);
        } catch (error) {
            console.error('Firebase çıkış hatası:', error);
        }
    }
    
    // Tüm localStorage verilerini temizle
    localStorage.clear();
    
    // Toast mesajı göster
    showToastMessage('👋 Çıkış yapıldı. Giriş sayfasına yönlendiriliyorsunuz...', 'success');
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// Giriş sonrası verileri yükle
async function afterLogin(user) {
    // Önce Firebase'den verileri yükle
    const loaded = await loadAllUserDataFromFirebase(user.uid);
    
    if (!loaded) {
        // Yeni kullanıcı için varsayılan veriler
        const defaultProfile = {
            age: null, height: null, weight: null, gender: 'erkek', activity: 1.55, goal: 'maintain'
        };
        localStorage.setItem('userProfile', JSON.stringify(defaultProfile));
        localStorage.setItem('myPrograms', JSON.stringify([]));
        localStorage.setItem('progressPhotos', JSON.stringify([]));
        localStorage.setItem('allMeals', JSON.stringify({}));
        localStorage.setItem('allWaterData', JSON.stringify({}));
        localStorage.setItem('dailyGoal', '2000');
        localStorage.setItem('userDisplayName', user.displayName || user.email.split('@')[0]);
    }
    
    localStorage.setItem('currentUser', JSON.stringify({
        uid: user.uid,
        email: user.email,
        name: localStorage.getItem('userDisplayName') || user.displayName || user.email.split('@')[0]
    }));
    
    showToastMessage('✅ Giriş başarılı! Yönlendiriliyorsunuz...', 'success');
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Toast mesajı
function showToastMessage(message, type) {
    const colors = { success: '#4caf50', error: '#f44336', warning: '#ff9800', info: '#2196f3' };
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: ${colors[type] || colors.success};
        color: white;
        padding: 12px 24px;
        border-radius: 30px;
        z-index: 1000;
        font-size: 14px;
        animation: fadeOut 2s forwards;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Kullanıcı giriş kontrolü
function checkLoginStatus() {
    const userJson = localStorage.getItem('currentUser');
    const loginBtn = document.getElementById('loginBtn');
    const userNameSpan = document.getElementById('userNameDisplay');
    
    if (userJson) {
        const userData = JSON.parse(userJson);
        const displayName = localStorage.getItem('userDisplayName') || userData.name || userData.email.split('@')[0];
        
        if (loginBtn) loginBtn.style.display = 'none';
        if (userNameSpan) {
            userNameSpan.style.display = 'inline';
            userNameSpan.innerHTML = `👤 ${displayName}`;
        }
    } else {
        if (loginBtn) loginBtn.style.display = 'inline-flex';
        if (userNameSpan) userNameSpan.style.display = 'none';
    }
}

// Sayfa değişikliklerinde verileri otomatik kaydet (isteğe bağlı)
function autoSaveUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.uid) {
        saveAllUserDataToFirebase(currentUser.uid);
    }
}

// Her 30 saniyede bir otomatik kaydet
setInterval(() => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.uid) {
        saveAllUserDataToFirebase(currentUser.uid);
    }
}, 30000);

// Sayfa kapanırken kaydet
window.addEventListener('beforeunload', () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.uid) {
        saveAllUserDataToFirebase(currentUser.uid);
    }
});