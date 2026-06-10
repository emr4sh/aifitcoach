// Global değişkenler
let userPrograms = [];
let currentUser = null;

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    loadUserPrograms();
    checkLoginStatus();
    
    // + butonuna olay ekle
    const addBtn = document.getElementById('addWorkoutBtn');
    if (addBtn) {
        addBtn.addEventListener('click', openProgramModal);
    }
});

// Kullanıcı programlarını yükle
function loadUserPrograms() {
    const userJson = localStorage.getItem('currentUser');
    currentUser = userJson ? JSON.parse(userJson) : null;
    
    if (currentUser) {
        // Kullanıcıya özel programları al
        const saved = localStorage.getItem(`programs_${currentUser.email}`);
        if (saved) {
            userPrograms = JSON.parse(saved);
        } else {
            userPrograms = [];
        }
    } else {
        // Misafir kullanıcı
        const saved = localStorage.getItem('userPrograms');
        userPrograms = saved ? JSON.parse(saved) : [];
    }
    
    displayUserPrograms();
}

// Programları göster
function displayUserPrograms() {
    const container = document.getElementById('workoutsList');
    if (!container) return;
    
    if (userPrograms.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-dumbbell"></i>
                <p>Henüz antrenman programın yok</p>
                <small style="font-size: 12px;">+ butonuna tıklayarak program oluşturabilirsin</small>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    userPrograms.forEach((program) => {
        const card = document.createElement('div');
        card.className = 'workout-card';
        card.onclick = () => showProgramDetail(program.id);
        card.innerHTML = `
            <div class="workout-icon">
                <i class="fas ${program.icon || 'fa-calendar-alt'}"></i>
            </div>
            <div class="workout-info">
                <h4>${escapeHtml(program.title)}</h4>
                <p>${escapeHtml(program.description || 'Özel antrenman programı')}</p>
                <div class="workout-stats">
                    <span><i class="fas fa-list"></i> ${program.exercises.length} egzersiz</span>
                </div>
            </div>
            <button class="delete-btn" onclick="event.stopPropagation(); deleteProgram(${program.id})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(card);
    });
}

// Program modalını aç
function openProgramModal() {
    document.getElementById('createProgramModal').style.display = 'flex';
    document.getElementById('programTitleInput').value = '';
    document.getElementById('programDescInput').value = '';
}

// Program modalını kapat
function closeProgramModal() {
    document.getElementById('createProgramModal').style.display = 'none';
}

// Program düzenleme sayfasına git
function goToProgramEdit() {
    const title = document.getElementById('programTitleInput').value.trim();
    const desc = document.getElementById('programDescInput').value.trim();
    
    if (!title) {
        showToast('Lütfen bir program başlığı girin', 'error');
        return;
    }
    
    closeProgramModal();
    window.location.href = `program-edit.html?title=${encodeURIComponent(title)}&desc=${encodeURIComponent(desc)}`;
}

// Program sil
function deleteProgram(programId) {
    if (confirm('Bu programı silmek istediğinize emin misiniz?')) {
        const program = userPrograms.find(p => p.id === programId);
        userPrograms = userPrograms.filter(p => p.id !== programId);
        
        // Kaydet
        if (currentUser) {
            localStorage.setItem(`programs_${currentUser.email}`, JSON.stringify(userPrograms));
        }
        localStorage.setItem('userPrograms', JSON.stringify(userPrograms));
        
        displayUserPrograms();
        showToast(`"${program.title}" programı silindi`, 'warning');
    }
}

// Program detayını göster
function showProgramDetail(programId) {
    const program = userPrograms.find(p => p.id === programId);
    if (!program) return;
    
    const modal = document.getElementById('programDetailModal');
    document.getElementById('detailTitle').textContent = program.title;
    document.getElementById('detailDesc').textContent = program.description || 'Açıklama yok';
    document.getElementById('detailCount').textContent = program.exercises.length;
    
    const exercisesContainer = document.getElementById('detailExercises');
    exercisesContainer.innerHTML = '';
    
    program.exercises.forEach((ex, index) => {
        const div = document.createElement('div');
        div.className = 'program-detail-exercise';
        div.onclick = () => viewExerciseDetail(ex.id);
        div.innerHTML = `
            <div style="width: 28px; height: 28px; background: rgba(255,77,77,0.2); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; color: var(--primary);">${index + 1}</div>
            <div style="flex: 1;">
                <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 4px;">${escapeHtml(ex.name)}</h4>
                <p style="font-size: 11px; color: var(--text-secondary);">${ex.description ? escapeHtml(ex.description.substring(0, 50)) + '...' : 'Detay için tıkla'}</p>
            </div>
            <i class="fas fa-chevron-right" style="color: var(--text-muted);"></i>
        `;
        exercisesContainer.appendChild(div);
    });
    
    modal.style.display = 'flex';
}

// Egzersiz detayı
function viewExerciseDetail(exerciseId) {
    fetch('exercises.json')
        .then(response => response.json())
        .then(data => {
            let found = null;
            for (const [part, partData] of Object.entries(data)) {
                if (partData.exercises) {
                    found = partData.exercises.find(ex => ex.id === exerciseId);
                    if (found) break;
                }
            }
            if (found && window.showExerciseDetail) {
                window.showExerciseDetail(found);
                closeDetailModal();
            } else {
                showToast('Egzersiz detayı bulunamadı', 'error');
            }
        });
}

function closeDetailModal() {
    document.getElementById('programDetailModal').style.display = 'none';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const colors = { success: '#4caf50', error: '#f44336', warning: '#ff9800' };
    toast.style.cssText = `
        position: fixed;
        bottom: 90px;
        left: 50%;
        transform: translateX(-50%);
        background: ${colors[type] || colors.success};
        color: white;
        padding: 10px 20px;
        border-radius: 30px;
        z-index: 1000;
        font-size: 13px;
        animation: fadeOut 2s forwards;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

function showComingSoon() {
    showToast('🔜 Bu özellik yakında eklenecek!', 'warning');
}