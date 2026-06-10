let currentExercises = [];
let currentUser = null;

// Gemini API Key
const GEMINI_API_KEY = 'AIzaSyAP9luhYDHIkw2u8DqTyusjt5OEz2ZePzw';

// Sayfa yüklendiğinde
// index.js - Tüm element kontrolleri ile
document.addEventListener('DOMContentLoaded', function() {
    checkLoginAndLoad();
    createModals();
    setActiveNav();
});

function checkLoginAndLoad() {
    const userJson = localStorage.getItem('currentUser');
    const welcomeName = document.getElementById('welcomeName');
    const loginBtn = document.getElementById('loginBtn');
    const userMenu = document.getElementById('userMenu');
    const userNameDisplay = document.getElementById('userNameDisplay');
    
    if (userJson) {
        const userData = JSON.parse(userJson);
        const displayName = localStorage.getItem('userDisplayName') || userData.name || userData.email.split('@')[0];
        
        if (welcomeName) welcomeName.textContent = displayName;
        if (loginBtn) loginBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'flex';
        if (userNameDisplay) userNameDisplay.textContent = `👤 ${displayName}`;
    } else {
        if (welcomeName) welcomeName.textContent = 'Fitness Sever';
        if (loginBtn) loginBtn.style.display = 'inline-flex';
        if (userMenu) userMenu.style.display = 'none';
    }
}

function setActiveNav() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = {
        'index.html': 'navHome',
        'food.html': 'navFood',
        'dashboard.html': 'navWorkout',
        'progress.html': 'navProgress',
        'profile.html': 'navProfile',
        'exercises.html': 'navExercises'
    };
    
    for (const [page, id] of Object.entries(navItems)) {
        const element = document.getElementById(id);
        if (element) {
            if (currentPath === page) {
                element.classList.add('active');
            } else {
                element.classList.remove('active');
            }
        }
    }
}

// Modal'ları oluştur
function createModals() {
    if (document.getElementById('exercisesModal')) return;
    
    const modalHTML = `
        <div id="exercisesModal" class="exercises-modal">
            <div class="modal-overlay" onclick="window.closeExercisesModal()"></div>
            <div class="modal-container">
                <div class="modal-header">
                    <h3 id="modalRegionTitle"></h3>
                    <button class="close-modal-btn" onclick="window.closeExercisesModal()"><i class="fas fa-times"></i></button>
                </div>
                <div id="exercisesModalBody" class="modal-body"></div>
            </div>
        </div>
        <div id="detailModal" class="detail-modal">
            <div class="modal-overlay" onclick="window.closeDetailModal()"></div>
            <div class="detail-modal-content">
                <div class="modal-header">
                    <h3 id="detailTitle"></h3>
                    <button class="close-modal-btn" onclick="window.closeDetailModal()"><i class="fas fa-times"></i></button>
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
window.selectBodyPart = async function(part) {
    const partNames = {
        chest: 'Göğüs', shoulders: 'Omuz', biceps: 'Biceps', triceps: 'Triceps',
        forearm: 'Ön Kol', back: 'Sırt', abs: 'Karın', legs: 'Bacak'
    };
    
    const modal = document.getElementById('exercisesModal');
    const title = document.getElementById('modalRegionTitle');
    const body = document.getElementById('exercisesModalBody');
    
    if (!modal) {
        createModals();
    }
    
    title.textContent = `${partNames[part]} Egzersizleri`;
    modal.style.display = 'block';
    body.innerHTML = '<div style="text-align:center;padding:40px;">Yükleniyor...</div>';
    
    try {
        const response = await fetch('exercises.json');
        const data = await response.json();
        
        if (data[part] && data[part].exercises) {
            currentExercises = data[part].exercises;
            displayExercisesInModal(currentExercises);
        } else {
            body.innerHTML = '<div style="text-align:center;padding:40px;">Egzersiz bulunamadı</div>';
        }
    } catch (error) {
        body.innerHTML = '<div style="text-align:center;padding:40px;">Yüklenemedi</div>';
    }
};

function displayExercisesInModal(exercises) {
    const container = document.getElementById('exercisesModalBody');
    container.innerHTML = '';
    
    exercises.forEach(ex => {
        const div = document.createElement('div');
        div.className = 'exercise-item-modal';
        div.innerHTML = `
            <div><strong>${ex.name}</strong><br><small>${ex.description.substring(0, 50)}...</small></div>
            <button class="exercise-detail-btn" onclick="window.showExerciseDetail(${ex.id})">Detay</button>
        `;
        container.appendChild(div);
    });
}

window.showExerciseDetail = function(exerciseId) {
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
};

window.closeExercisesModal = function() {
    document.getElementById('exercisesModal').style.display = 'none';
};

window.closeDetailModal = function() {
    document.getElementById('detailModal').style.display = 'none';
};

// AI Asistan
window.sendMessage = async function() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    addMessage(message, 'user');
    input.value = '';
    
    const typingDiv = addTypingIndicator();
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Sen bir fitness koçu ve spor uzmanısın. Kullanıcının sorusuna kısa, net ve motive edici bir şekilde cevap ver. Soru: ${message}`
                    }]
                }]
            })
        });
        
        const data = await response.json();
        typingDiv.remove();
        
        if (response.ok && data.candidates && data.candidates[0] && data.candidates[0].content) {
            addMessage(data.candidates[0].content.parts[0].text, 'ai');
        } else {
            addMessage('Üzgünüm, şu anda cevap veremiyorum. Lütfen tekrar dene.', 'ai');
        }
    } catch (error) {
        console.error('Bağlantı hatası:', error);
        typingDiv.remove();
        addMessage('Bağlantı hatası. Lütfen internet bağlantını kontrol et.', 'ai');
    }
};

function addMessage(text, sender) {
    const messagesDiv = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender === 'user' ? 'user-message' : 'ai-message'}`;
    messageDiv.textContent = text;
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function addTypingIndicator() {
    const messagesDiv = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing';
    typingDiv.innerHTML = '<i class="fas fa-robot"></i> AI yazıyor...';
    messagesDiv.appendChild(typingDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return typingDiv;
}

// Enter tuşu
document.addEventListener('DOMContentLoaded', function() {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') window.sendMessage();
        });
    }
});