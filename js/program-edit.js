let allExercises = [];
let selectedExercises = [];
let programTitle = '';
let programDesc = '';

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    programTitle = urlParams.get('title') || 'Yeni Program';
    programDesc = urlParams.get('desc') || '';
    
    document.getElementById('programTitle').textContent = programTitle;
    document.getElementById('programDesc').textContent = programDesc;
    
    loadExercises();
    setupFilters();
});

// Tüm egzersizleri yükle
async function loadExercises() {
    try {
        const response = await fetch('exercises.json');
        const data = await response.json();
        
        allExercises = [];
        for (const [part, partData] of Object.entries(data)) {
            if (partData.exercises) {
                partData.exercises.forEach(ex => {
                    allExercises.push({
                        ...ex,
                        part: part,
                        partName: partData.name
                    });
                });
            }
        }
        
        displayExercises('all');
    } catch (error) {
        console.error('Egzersizler yüklenemedi:', error);
        document.getElementById('exercisesList').innerHTML = '<div style="text-align:center;padding:40px;">Yüklenemedi</div>';
    }
}

// Filtreleri ayarla
function setupFilters() {
    const chips = document.querySelectorAll('.chip');
    chips.forEach(chip => {
        chip.addEventListener('click', function() {
            chips.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            displayExercises(this.dataset.part);
        });
    });
}

const backButton = document.getElementById('backButton');
if (backButton) {
    backButton.addEventListener('click', goBack);
}

// Egzersizleri göster
function displayExercises(part) {
    const container = document.getElementById('exercisesList');
    let filtered = part === 'all' ? allExercises : allExercises.filter(ex => ex.part === part);
    
    if (filtered.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;">Egzersiz bulunamadı</div>';
        return;
    }
    
    container.innerHTML = '';
    filtered.forEach(ex => {
        const isSelected = selectedExercises.some(e => e.id === ex.id);
        const div = document.createElement('div');
        div.className = `exercise-item ${isSelected ? 'selected' : ''}`;
        div.onclick = () => toggleExercise(ex);
        div.innerHTML = `
            <div>
                <div style="font-weight:500; margin-bottom:4px;">${ex.name}</div>
                <div style="font-size:12px; color:var(--text-secondary);">${ex.partName || ex.part}</div>
            </div>
            <i class="fas ${isSelected ? 'fa-check-circle' : 'fa-plus-circle'}" style="color:var(--primary); font-size:20px;"></i>
        `;
        container.appendChild(div);
    });
}

// Egzersiz seçimini değiştir
function toggleExercise(exercise) {
    const index = selectedExercises.findIndex(e => e.id === exercise.id);
    if (index === -1) {
        selectedExercises.push({
            id: exercise.id,
            name: exercise.name,
            part: exercise.part,
            description: exercise.description,
            videoUrl: exercise.videoUrl
        });
    } else {
        selectedExercises.splice(index, 1);
    }
    updateSelectedDisplay();
    displayExercises(document.querySelector('.chip.active').dataset.part);
}

// Seçilen egzersizleri göster
function updateSelectedDisplay() {
    const countSpan = document.getElementById('selectedCount');
    const container = document.getElementById('selectedTags');
    
    countSpan.textContent = selectedExercises.length;
    
    if (selectedExercises.length === 0) {
        container.innerHTML = '<div style="color:var(--text-secondary); font-size:13px;">Henüz egzersiz seçilmedi</div>';
        return;
    }
    
    container.innerHTML = '';
    selectedExercises.forEach((ex, idx) => {
        const tag = document.createElement('div');
        tag.className = 'selected-tag';
        tag.innerHTML = `${ex.name} <i class="fas fa-times" onclick="event.stopPropagation(); removeExercise(${idx})"></i>`;
        container.appendChild(tag);
    });
}

// Egzersizi kaldır
function removeExercise(index) {
    selectedExercises.splice(index, 1);
    updateSelectedDisplay();
    displayExercises(document.querySelector('.chip.active').dataset.part);
}

// Programı kaydet - DÜZELTİLMİŞ VERSİYON
function saveProgram() {
    if (selectedExercises.length === 0) {
        alert('Lütfen en az bir egzersiz seçin');
        return;
    }
    
    // Mevcut kullanıcıyı kontrol et
    const currentUserJson = localStorage.getItem('currentUser');
    const currentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
    
    // Yeni program oluştur
    const newProgram = {
        id: Date.now(),
        title: programTitle,
        description: programDesc,
        exercises: selectedExercises.map((ex, i) => ({
            id: ex.id,
            name: ex.name,
            part: ex.part,
            description: ex.description,
            order: i + 1
        })),
        createdAt: new Date().toISOString(),
        icon: 'fa-calendar-alt'
    };
    
    if (currentUser) {
        // Kullanıcıya özel programları al
        let userPrograms = localStorage.getItem(`programs_${currentUser.email}`);
        userPrograms = userPrograms ? JSON.parse(userPrograms) : [];
        
        // Yeni programı ekle
        userPrograms.push(newProgram);
        
        // Kaydet
        localStorage.setItem(`programs_${currentUser.email}`, JSON.stringify(userPrograms));
        
        // Aynı anda genel userPrograms'a da kaydet (dashboard için)
        localStorage.setItem('userPrograms', JSON.stringify(userPrograms));
        
        showToast(`✅ "${programTitle}" programı başarıyla kaydedildi!`, 'success');
    } else {
        // Misafir kullanıcı
        let userPrograms = localStorage.getItem('userPrograms');
        userPrograms = userPrograms ? JSON.parse(userPrograms) : [];
        userPrograms.push(newProgram);
        localStorage.setItem('userPrograms', JSON.stringify(userPrograms));
        showToast(`✅ "${programTitle}" programı kaydedildi! (Giriş yaparak kalıcı yapabilirsin)`, 'success');
    }
    
    // 1.5 saniye sonra ana sayfaya yönlendir
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

// Geri git
function goBack() {
    window.location.href = 'dashboard.html';
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const colors = { success: '#4caf50', error: '#f44336', warning: '#ff9800' };
    toast.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: ${colors[type] || colors.success};
        color: white;
        padding: 12px 24px;
        border-radius: 50px;
        z-index: 1000;
        font-size: 14px;
        animation: fadeOut 2s forwards;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}