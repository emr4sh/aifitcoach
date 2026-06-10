let currentExercises = [];

// Sayfa yüklendiğinde modal'ları oluştur
document.addEventListener('DOMContentLoaded', function() {
    createModals();
});

// Modal'ları oluştur
function createModals() {
    if (document.getElementById('exercisesModal')) return;
    
    const modalHTML = `
        <div id="exercisesModal" class="exercises-modal">
            <div class="modal-overlay" onclick="closeExercisesModal()"></div>
            <div class="modal-container">
                <div class="modal-header">
                    <h3 id="modalRegionTitle"></h3>
                    <button class="close-modal-btn" onclick="closeExercisesModal()"><i class="fas fa-times"></i></button>
                </div>
                <div id="exercisesModalBody" class="modal-body"></div>
            </div>
        </div>
        <div id="detailModal" class="detail-modal">
            <div class="modal-overlay" onclick="closeDetailModal()"></div>
            <div class="detail-modal-content">
                <div class="modal-header">
                    <h3 id="detailTitle"></h3>
                    <button class="close-modal-btn" onclick="closeDetailModal()"><i class="fas fa-times"></i></button>
                </div>
                <div class="modal-body">
                    <div id="detailVideo" class="video-container"></div>
                    <p id="detailDescription" style="margin: 16px 0;"></p>
                    <div id="detailTips" style="background: rgba(255,77,77,0.1); padding: 12px; border-radius: 12px;"></div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Vücut bölgesi seç
function selectBodyPart(part) {
    const partNames = {
        chest: 'Göğüs', shoulders: 'Omuz', biceps: 'Biceps', triceps: 'Triceps',
        forearm: 'Ön Kol', back: 'Sırt', abs: 'Karın', legs: 'Bacak'
    };
    
    const modal = document.getElementById('exercisesModal');
    const title = document.getElementById('modalRegionTitle');
    const body = document.getElementById('exercisesModalBody');
    
    title.textContent = `${partNames[part]} Egzersizleri`;
    modal.style.display = 'block';
    body.innerHTML = '<div style="text-align:center;padding:40px;">Yükleniyor...</div>';
    
    fetch('exercises.json')
        .then(response => response.json())
        .then(data => {
            if (data[part] && data[part].exercises) {
                currentExercises = data[part].exercises;
                displayExercisesInModal(currentExercises);
            } else {
                body.innerHTML = '<div style="text-align:center;padding:40px;">Egzersiz bulunamadı</div>';
            }
        })
        .catch(error => {
            console.error('Hata:', error);
            body.innerHTML = '<div style="text-align:center;padding:40px;">Yüklenemedi</div>';
        });
}

function displayExercisesInModal(exercises) {
    const container = document.getElementById('exercisesModalBody');
    container.innerHTML = '';
    
    exercises.forEach(ex => {
        const div = document.createElement('div');
        div.className = 'exercise-item-modal';
        div.innerHTML = `
            <div><strong>${ex.name}</strong><br><small>${ex.description.substring(0, 50)}...</small></div>
            <button class="exercise-detail-btn" onclick="showExerciseDetail(${ex.id})">Detay</button>
        `;
        container.appendChild(div);
    });
}

function showExerciseDetail(exerciseId) {
    const exercise = currentExercises.find(ex => ex.id === exerciseId);
    if (exercise) {
        document.getElementById('detailTitle').textContent = exercise.name;
        document.getElementById('detailDescription').textContent = exercise.description;
        
        let videoUrl = exercise.videoUrl;
        if (videoUrl.includes('youtube.com/watch')) {
            videoUrl = videoUrl.replace('watch?v=', 'embed/');
        }
        if (videoUrl.includes('youtu.be/')) {
            const videoId = videoUrl.split('youtu.be/')[1].split('?')[0];
            videoUrl = `https://www.youtube.com/embed/${videoId}`;
        }
        
        document.getElementById('detailVideo').innerHTML = `<iframe src="${videoUrl}" frameborder="0" allowfullscreen></iframe>`;
        
        if (exercise.tips) {
            document.getElementById('detailTips').innerHTML = `<strong>💡 İpucu:</strong> ${exercise.tips}`;
        } else {
            document.getElementById('detailTips').innerHTML = '';
        }
        
        document.getElementById('detailModal').style.display = 'block';
    }
}

function closeExercisesModal() {
    document.getElementById('exercisesModal').style.display = 'none';
}

function closeDetailModal() {
    document.getElementById('detailModal').style.display = 'none';
}