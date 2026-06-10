// Global değişkenler
let currentExercises = [];
let currentSelectedPart = null;
let selectedExercise = null;

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    console.log("AI FitCoach Başlatıldı");
    checkLoginStatus();
    
    // Kullanıcı adını göster
    const user = localStorage.getItem('loggedInUser');
    if (user) {
        document.getElementById('welcomeName').textContent = user;
    }
});

// Vücut bölgesi seç
async function selectBodyPart(part) {
    currentSelectedPart = part;
    const partNames = {
        chest: 'Göğüs', shoulders: 'Omuz', arms: 'Kol',
        back: 'Sırt', abs: 'Karın', legs: 'Bacak'
    };
    
    const iconMap = {
        chest: 'fa-heart', shoulders: 'fa-hand-peace', arms: 'fa-hand-rock',
        back: 'fa-spine', abs: 'fa-square', legs: 'fa-walking'
    };
    
    const modal = document.getElementById('exercisesModal');
    const modalTitle = document.getElementById('modalRegionTitle');
    const modalIcon = document.getElementById('modalRegionIcon');
    const modalBody = document.getElementById('exercisesModalBody');
    
    modalTitle.textContent = `${partNames[part]} Egzersizleri`;
    modalIcon.className = `fas ${iconMap[part]}`;
    modalBody.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Yükleniyor...</div>';
    
    modal.style.display = 'block';
    
    try {
        const response = await fetch('exercises.json');
        const data = await response.json();
        
        if (data[part] && data[part].exercises) {
            currentExercises = data[part].exercises;
            displayExercisesInModal(currentExercises);
        } else {
            modalBody.innerHTML = '<div style="text-align:center;padding:40px;">Bu bölge için henüz egzersiz eklenmemiş.</div>';
        }
    } catch (error) {
        console.error('Hata:', error);
        modalBody.innerHTML = '<div style="text-align:center;padding:40px;color:#ff4d4d;">Yüklenirken hata oluştu.</div>';
    }
}

// Egzersizleri modalda göster
function displayExercisesInModal(exercises) {
    const modalBody = document.getElementById('exercisesModalBody');
    modalBody.innerHTML = '';
    
    exercises.forEach(ex => {
        const exDiv = document.createElement('div');
        exDiv.className = 'exercise-item-modal';
        exDiv.innerHTML = `
            <div class="exercise-info">
                <h4>${ex.name}</h4>
                <p>${ex.description.substring(0, 50)}...</p>
            </div>
            <button class="exercise-detail-btn" onclick="showExerciseDetailFromModal(${ex.id})">
                Detay <i class="fas fa-arrow-right"></i>
            </button>
        `;
        modalBody.appendChild(exDiv);
    });
}

// Modal'dan detay göster
function showExerciseDetailFromModal(exerciseId) {
    const exercise = currentExercises.find(ex => ex.id === exerciseId);
    if (exercise) {
        showExerciseDetail(exercise);
    }
}

// Egzersiz detayını göster
function showExerciseDetail(exercise) {
    selectedExercise = exercise;
    
    const modal = document.getElementById('exerciseDetailModal');
    const modalTitle = document.getElementById('detailModalTitle');
    const detailDescription = document.getElementById('detailDescription');
    const detailVideo = document.getElementById('detailVideo');
    const detailTipsText = document.getElementById('detailTipsText');
    
    modalTitle.textContent = exercise.name;
    detailDescription.textContent = exercise.description;
    
    // Video embed
    let videoUrl = exercise.videoUrl;
    if (videoUrl.includes('youtube.com/watch')) {
        videoUrl = videoUrl.replace('watch?v=', 'embed/');
    }
    detailVideo.innerHTML = `<iframe src="${videoUrl}" frameborder="0" allowfullscreen></iframe>`;
    
    // İpuçları
    if (exercise.tips) {
        detailTipsText.textContent = exercise.tips;
    } else {
        detailTipsText.textContent = 'Bu egzersiz için ipucu bulunmuyor.';
    }
    
    // Inputları sıfırla
    document.getElementById('setCount').value = 3;
    document.getElementById('repCount').value = 10;
    document.getElementById('weightKg').value = 0;
    
    modal.style.display = 'flex';
}

// Antrenmana ekle
function addToWorkoutPlan() {
    if (!selectedExercise) return;
    
    const sets = document.getElementById('setCount').value;
    const reps = document.getElementById('repCount').value;
    const weight = document.getElementById('weightKg').value;
    
    let workoutPlan = localStorage.getItem('workoutPlan');
    let plan = workoutPlan ? JSON.parse(workoutPlan) : [];
    
    plan.push({
        id: Date.now(),
        exercise: selectedExercise.name,
        part: currentSelectedPart,
        sets: sets,
        reps: reps,
        weight: weight,
        date: new Date().toISOString()
    });
    
    localStorage.setItem('workoutPlan', JSON.stringify(plan));
    
    showToast(`${selectedExercise.name} antrenmana eklendi! (${sets}x${reps}, ${weight}kg)`);
    closeDetailModal();
}

// Modal kapatma fonksiyonları
function closeExercisesModal() {
    document.getElementById('exercisesModal').style.display = 'none';
}

function closeDetailModal() {
    document.getElementById('exerciseDetailModal').style.display = 'none';
}

// Program yükleme
function loadProgram(program) {
    const programs = {
        arnold: 'Arnold Split Programı',
        ppl: 'Push Pull Legs Programı',
        fullbody: 'Full Body Programı'
    };
    showToast(`${programs[program]} yakında eklenecek!`);
}

// AI Asistan
function openAIChat() {
    showToast('AI Asistan yakında hizmetinizde!');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'coming-soon-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

function showComingSoon() {
    showToast('🔜 Bu özellik yakında eklenecek!');
}

function checkLoginStatus() {
    const user = localStorage.getItem('loggedInUser');
    const loginBtn = document.getElementById('loginBtn');
    const welcomeName = document.getElementById('welcomeName');
    
    if (user) {
        if (loginBtn) loginBtn.style.display = "none";
        if (welcomeName) welcomeName.textContent = user;
    } else {
        if (welcomeName) welcomeName.textContent = "Fitness Sever";
    }
}