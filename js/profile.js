// profile.js - Profil güncellemelerini Firebase'e kaydet

let profile = JSON.parse(localStorage.getItem('userProfile') || '{"age":null,"height":null,"weight":null,"gender":"erkek","activity":1.55,"goal":"maintain"}');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

// Firebase'e veri kaydetme fonksiyonu
async function syncToFirebase() {
    if (!currentUser.uid) return;
    
    try {
        // Firebase modüllerini dinamik olarak import et
        const { getFirestore, doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
        
        const firebaseConfig = {
            apiKey: "AIzaSyCKFa5uaLdSAfEQn9q3RF1S90aciQuEmnA",
            authDomain: "aifitcoach-13c0e.firebaseapp.com",
            projectId: "aifitcoach-13c0e",
            storageBucket: "aifitcoach-13c0e.firebasestorage.app",
            messagingSenderId: "919692419523",
            appId: "1:919692419523:web:0e7568d68407d0c71e9d76",
        };
        
        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const userRef = doc(db, 'users', currentUser.uid);
        
        // Tüm verileri topla
        const programs = JSON.parse(localStorage.getItem('userPrograms') || '[]');
        const photos = JSON.parse(localStorage.getItem('progressPhotos') || '[]');
        const displayName = localStorage.getItem('userDisplayName') || currentUser.name;
        
        await setDoc(userRef, {
            displayName: displayName,
            name: displayName,
            profile: profile,
            programs: programs,
            photos: photos,
            lastUpdated: new Date().toISOString()
        }, { merge: true });
        
        console.log('Veriler Firebase\'e senkronize edildi');
    } catch (error) {
        console.error('Firebase senkronizasyon hatası:', error);
    }
}

// Profil kaydetme fonksiyonu (güncellenmiş)
function saveProfile() {
    profile.age = parseInt(document.getElementById('editAge').value) || null;
    profile.height = parseInt(document.getElementById('editHeight').value) || null;
    profile.weight = parseInt(document.getElementById('editWeight').value) || null;
    profile.gender = document.getElementById('editGender').value;
    profile.activity = parseFloat(document.getElementById('editActivity').value);
    profile.goal = selectedGoal;
    
    // localStorage'a kaydet
    localStorage.setItem('userProfile', JSON.stringify(profile));
    
    // Firebase'e senkronize et
    syncToFirebase();
    
    closeEditModal();
    updateUI();
    showToast('Profil güncellendi', 'success');
}

// Kullanıcı adı kaydetme (güncellenmiş)
function saveUserName() {
    const newName = document.getElementById('editName').value.trim();
    if (!newName) {
        showToast('Lütfen bir isim girin', 'error');
        return;
    }
    
    localStorage.setItem('userDisplayName', newName);
    if (currentUser.email) currentUser.name = newName;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Firebase'e senkronize et
    syncToFirebase();
    
    closeNameModal();
    updateUI();
    showToast('Kullanıcı adı güncellendi', 'success');
}

// Fotoğraf yükleme (güncellenmiş)
function uploadAvatar(input) {
    const file = input.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async function(e) {
        const avatarData = e.target.result;
        localStorage.setItem(`avatar_${currentUser.uid || 'default'}`, avatarData);
        document.getElementById('avatarImage').src = avatarData;
        document.getElementById('avatarImage').style.display = 'block';
        document.getElementById('avatarPlaceholder').style.display = 'none';
        
        // Firebase'e avatar URL'sini kaydet (base64)
        if (currentUser.uid) {
            try {
                const { getFirestore, doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
                const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
                
                const firebaseConfig = {
                    apiKey: "AIzaSyCKFa5uaLdSAfEQn9q3RF1S90aciQuEmnA",
                    authDomain: "aifitcoach-13c0e.firebaseapp.com",
                    projectId: "aifitcoach-13c0e",
                    storageBucket: "aifitcoach-13c0e.firebasestorage.app",
                    messagingSenderId: "919692419523",
                    appId: "1:919692419523:web:0e7568d68407d0c71e9d76",
                };
                
                const app = initializeApp(firebaseConfig);
                const db = getFirestore(app);
                const userRef = doc(db, 'users', currentUser.uid);
                await setDoc(userRef, { photoURL: avatarData }, { merge: true });
            } catch (error) {
                console.error('Avatar kaydetme hatası:', error);
            }
        }
        
        showToast('Profil fotoğrafı güncellendi', 'success');
    };
    reader.readAsDataURL(file);
    input.value = '';
}