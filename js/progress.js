let currentUser = null;
let photos = [];

// Gemini API Key
const GEMINI_API_KEY = 'AIzaSyAP9luhYDHIkw2u8DqTyusjt5OEz2ZePzw';

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    checkAuthAndLoad();
    getAIComment();
});

// Kullanıcı kontrolü ve fotoğrafları yükle
function checkAuthAndLoad() {
    const userJson = localStorage.getItem('currentUser');
    currentUser = userJson ? JSON.parse(userJson) : null;
    
    if (currentUser) {
        const savedPhotos = localStorage.getItem(`photos_${currentUser.email}`);
        photos = savedPhotos ? JSON.parse(savedPhotos) : [];
    } else {
        const savedPhotos = localStorage.getItem('photos');
        photos = savedPhotos ? JSON.parse(savedPhotos) : [];
    }
    
    displayPhotos();
}

// Fotoğrafları göster
function displayPhotos() {
    const container = document.getElementById('photoGrid');
    
    if (photos.length === 0) {
        container.innerHTML = '<div class="empty-photos"><i class="fas fa-images"></i><p>Henüz fotoğraf yüklenmemiş</p><small>Yukarıdan fotoğraf ekleyerek gelişimini takip et</small></div>';
        return;
    }
    
    container.innerHTML = '';
    [...photos].reverse().forEach((photo, index) => {
        const actualIndex = photos.length - 1 - index;
        const div = document.createElement('div');
        div.className = 'photo-card';
        div.innerHTML = `
            <img src="${photo.data}" alt="Gelişim fotoğrafı">
            <button class="delete-photo" onclick="deletePhoto(${actualIndex})">
                <i class="fas fa-trash"></i> Sil
            </button>
            <div class="date">${photo.date}</div>
        `;
        container.appendChild(div);
    });
}

// Fotoğraf yükle
function uploadPhoto(input) {
    const file = input.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const photoData = e.target.result;
        const newPhoto = {
            data: photoData,
            date: new Date().toLocaleString('tr-TR')
        };
        
        photos.push(newPhoto);
        savePhotos();
        displayPhotos();
        showToast('Fotoğraf başarıyla yüklendi!', 'success');
        
        // Yeni fotoğraf yüklenince AI yorumu yenile
        getAIComment();
    };
    reader.readAsDataURL(file);
    input.value = '';
}

// Fotoğraf sil
function deletePhoto(index) {
    if (confirm('Bu fotoğrafı silmek istediğinize emin misiniz?')) {
        photos.splice(index, 1);
        savePhotos();
        displayPhotos();
        showToast('Fotoğraf silindi', 'warning');
        getAIComment();
    }
}

// Fotoğrafları kaydet
function savePhotos() {
    if (currentUser) {
        localStorage.setItem(`photos_${currentUser.email}`, JSON.stringify(photos));
    } else {
        localStorage.setItem('photos', JSON.stringify(photos));
    }
}

// ========== AI YORUM (GEMINI API) ==========
async function getAIComment() {
    const aiCommentDiv = document.getElementById('aiComment');
    aiCommentDiv.innerHTML = '<div class="ai-loading"><i class="fas fa-spinner fa-spin"></i> AI yorumu hazırlanıyor...</div>';
    
    let userInfo = '';
    let photoInfo = '';
    
    if (currentUser) {
        const profileJson = localStorage.getItem(`profile_${currentUser.email}`);
        if (profileJson) {
            const profile = JSON.parse(profileJson);
            if (profile.age && profile.height && profile.weight) {
                userInfo = `Kullanıcı ${profile.age} yaşında, ${profile.height} cm, ${profile.weight} kg. Hedef: ${profile.goal === 'lose' ? 'kilo vermek' : profile.goal === 'gain' ? 'kilo almak' : 'kilo korumak'}. `;
            }
        }
    }
    
    if (photos.length > 0) {
        photoInfo = `Kullanıcı ${photos.length} adet gelişim fotoğrafı yüklemiş. `;
    } else {
        photoInfo = `Kullanıcı henüz fotoğraf yüklememiş. Fotoğraf yükleyerek gelişimini takip etmesini öner. `;
    }
    
    const prompt = `Sen bir fitness koçu ve motivasyon uzmanısın. Kullanıcıya aşağıdaki bilgilere göre kişisel bir gelişim yorumu yap.
    
${userInfo}
${photoInfo}

Yorumunda şunlara dikkat et:
- Motive edici ve destekleyici ol
- Fotoğraf çekerek gelişimi takip etmenin öneminden bahset
- Kısa ve samimi bir dille yaz (2-3 cümle)
- Türkçe yaz
- Emoji kullan`;
    
    try {
        // GÜNCELLENMİŞ API URL - gemini-1.5-pro
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.candidates && data.candidates[0] && data.candidates[0].content) {
            const comment = data.candidates[0].content.parts[0].text;
            aiCommentDiv.innerHTML = `
                <i class="fas fa-quote-left" style="color: var(--primary); opacity: 0.5; margin-bottom: 8px; display: block;"></i>
                ${comment}
                <div style="margin-top: 12px; font-size: 11px; color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 8px;">
                    <i class="fas fa-robot"></i> AI FitCoach tarafından oluşturuldu
                </div>
            `;
        } else {
            console.error('API Hatası:', data);
            throw new Error('API yanıtı geçersiz');
        }
    } catch (error) {
        console.error('AI hatası:', error);
        // Rastgele yorumlar (API çalışmazsa)
        const randomComments = [
            "💪 Harika ilerliyorsun! Fotoğraflarla gelişimini takip etmek motivasyonunu artıracaktır. Devam et!",
            "📸 Her fotoğraf bir adım ileri! Gelişimini görmek ne kadar güzel. Antrenmanlarına düzenli devam et!",
            "🌟 Bugün kendine bir iyilik yap ve fotoğrafını çek! Zamanla ne kadar ilerlediğini göreceksin. Motive kal!",
            "🔥 Fotoğraflar gelişimin en iyi kanıtı! Her gün bir önceki günden daha iyi olmaya odaklan. Başarılar!",
            "🎯 Hedefine ulaşmak için her adım önemli. Fotoğraflarla ilerlemeni takip et, sonuçları göreceksin!",
            "🏋️‍♂️ Düzenli antrenman ve doğru beslenme ile hedefine ulaşacaksın. Fotoğraflarınla kıyaslama yapmayı unutma!",
            "✨ Bugünün fotoğrafı, yarının motivasyonu! Gelişimini görmek için düzenli fotoğraf çekmeye devam et."
        ];
        const randomIndex = Math.floor(Math.random() * randomComments.length);
        aiCommentDiv.innerHTML = `
            <i class="fas fa-quote-left" style="color: var(--primary); opacity: 0.5; margin-bottom: 8px; display: block;"></i>
            ${randomComments[randomIndex]}
            <div style="margin-top: 12px; font-size: 11px; color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 8px;">
                <i class="fas fa-robot"></i> AI FitCoach
            </div>
        `;
    }
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const colors = { success: '#4caf50', error: '#f44336', warning: '#ff9800' };
    toast.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: ${colors[type]};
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