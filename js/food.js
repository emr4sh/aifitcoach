// food.js - Kalori Sayfası
let currentUser = null;
let dailyGoal = 2962;
let selectedDate = null;
let allMealsData = {};

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    loadDailyGoal();
    loadAllMeals();
    loadDateFromURL();
    renderCalendar();
    updateDisplay();
    updateUserName();
});

// Günlük hedefi yükle
function loadDailyGoal() {
    const savedGoal = localStorage.getItem('dailyGoal');
    if (savedGoal) {
        dailyGoal = parseInt(savedGoal);
    } else {
        const user = localStorage.getItem('currentUser');
        if (user) {
            const userData = JSON.parse(user);
            const profile = localStorage.getItem(`profile_${userData.email}`);
            if (profile) {
                const profileData = JSON.parse(profile);
                if (profileData.tdee) {
                    dailyGoal = profileData.tdee;
                }
            }
        }
    }
    const goalElem = document.getElementById('dailyGoal');
    if (goalElem) goalElem.textContent = dailyGoal;
}

// Tüm yemek verilerini yükle
function loadAllMeals() {
    const storageKey = 'allMeals';
    const saved = localStorage.getItem(storageKey);
    if (saved) {
        allMealsData = JSON.parse(saved);
        console.log('Yemek verileri yüklendi:', allMealsData);
    } else {
        allMealsData = {};
    }
}

// URL'den tarih yükle
function loadDateFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const dateParam = urlParams.get('date');
    if (dateParam) {
        const [year, month, day] = dateParam.split('-').map(Number);
        selectedDate = new Date(year, month - 1, day);
    } else {
        selectedDate = new Date();
    }
}

// Tarih key'i oluştur
function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Yatay takvim oluştur
function renderCalendar() {
    const container = document.getElementById('calendarDaysBar');
    if (!container) return;
    container.innerHTML = '';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 30);
    
    for (let i = 0; i < 61; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        date.setHours(0, 0, 0, 0);
        
        const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
        const dateKey = getDateKey(date);
        const meals = allMealsData[dateKey];
        const hasMeal = meals && Object.values(meals).some(arr => arr && arr.length > 0);
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day-item';
        if (isSelected) dayDiv.classList.add('selected');
        if (hasMeal) dayDiv.classList.add('has-meal');
        
        const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
        dayDiv.innerHTML = `<span class="day-name">${dayNames[date.getDay()]}</span><span class="day-number">${date.getDate()}</span>`;
        dayDiv.onclick = (function(d) { return function() { selectDate(d); }; })(new Date(date));
        container.appendChild(dayDiv);
    }
    
    setTimeout(() => {
        const selected = document.querySelector('.calendar-day-item.selected');
        if (selected) selected.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }, 100);
}

function selectDate(date) {
    selectedDate = date;
    renderCalendar();
    updateDisplay();
}

// Ekranı güncelle (YEMEK LİSTESİ - KALORİ VE PROTEİN GÖSTERİMİ)
function updateDisplay() {
    const dateKey = getDateKey(selectedDate);
    const dateTextElem = document.getElementById('selectedDateText');
    if (dateTextElem) {
        dateTextElem.textContent = selectedDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    
    const meals = allMealsData[dateKey] || { breakfast: [], lunch: [], dinner: [], snack: [] };
    let totalCal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;
    
    const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
    mealTypes.forEach(meal => {
        const items = meals[meal] || [];
        items.forEach(item => {
            totalCal += item.totalCalories || 0;
            totalProtein += item.protein || 0;
            totalCarbs += item.carbs || 0;
            totalFat += item.fat || 0;
        });
        
        const container = document.getElementById(`${meal}List`);
        if (container) {
            if (items.length === 0) {
                container.innerHTML = '<div class="empty-meals" style="text-align:center; padding:20px; color:var(--text-secondary);">Henüz eklenmedi</div>';
            } else {
                // YEMEK LİSTESİ - KALORİ VE PROTEİN GÖSTERİMİ
                container.innerHTML = items.map((item, idx) => `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border);">
                        <div style="flex: 1;">
                            <div style="font-weight: 500; font-size: 14px;">${escapeHtml(item.name)}</div>
                            <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${item.amount}</div>
                            <div style="font-size: 11px; color: var(--primary); margin-top: 4px;">
                                🍗 ${item.protein}g | 🍚 ${item.carbs}g | 🧈 ${item.fat}g
                            </div>
                        </div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-weight: 600; color: var(--primary);">${item.totalCalories} kcal</span>
                            <button onclick="removeFood('${meal}', ${idx})" style="background: none; border: none; color: var(--text-muted); cursor: pointer;">
                                <i class="fas fa-times-circle"></i>
                            </button>
                        </div>
                    </div>
                `).join('');
            }
        }
    });
    
    // Toplam değerleri güncelle
    const totalElem = document.getElementById('totalCalories');
    const proteinElem = document.getElementById('totalProtein');
    const carbsElem = document.getElementById('totalCarbs');
    const fatElem = document.getElementById('totalFat');
    const progressElem = document.getElementById('calorieProgress');
    
    if (totalElem) totalElem.textContent = totalCal;
    if (proteinElem) proteinElem.textContent = totalProtein;
    if (carbsElem) carbsElem.textContent = totalCarbs;
    if (fatElem) fatElem.textContent = totalFat;
    if (progressElem) {
        const percent = Math.min((totalCal / dailyGoal) * 100, 100);
        progressElem.style.width = `${percent}%`;
    }

    updateMacroCharts(totalProtein, totalCarbs, totalFat);
}

function updateMacroCharts(prot, carb, fat) {
    // Macro targets from profile (fallback defaults)
    const calGoalVal = dailyGoal || 2000;
    const protGoal = Math.round(calGoalVal * 0.30 / 4); // 30% cals from protein
    const carbGoal = Math.round(calGoalVal * 0.45 / 4); // 45% from carbs
    const fatGoal  = Math.round(calGoalVal * 0.25 / 9); // 25% from fat

    const r = 28;
    const circ = +(2 * Math.PI * r).toFixed(2); // ≈176

    function animateFill(id, value, goal) {
        const pct = Math.min(value / (goal || 1), 1);
        const el = document.getElementById(id);
        if (el) {
            el.style.strokeDasharray = circ;
            setTimeout(() => { el.style.strokeDashoffset = circ * (1 - pct); }, 300);
        }
    }

    animateFill('donutProtFill', prot, protGoal);
    animateFill('donutCarbFill', carb, carbGoal);
    animateFill('donutFatFill',  fat,  fatGoal);

    // Update text values
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = Math.round(v); };
    setVal('donutProtVal', prot);
    setVal('donutCarbVal', carb);
    setVal('donutFatVal',  fat);

    const setSub = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = `/ ${v}g`; };
    setSub('donutProtGoal', protGoal);
    setSub('donutCarbGoal', carbGoal);
    setSub('donutFatGoal',  fatGoal);
}

function removeFood(meal, idx) {
    const dateKey = getDateKey(selectedDate);
    if (allMealsData[dateKey] && allMealsData[dateKey][meal]) {
        allMealsData[dateKey][meal].splice(idx, 1);
        localStorage.setItem('allMeals', JSON.stringify(allMealsData));
        updateDisplay();
        renderCalendar();
        showToast('Yemek kaldırıldı', 'warning');
    }
}

function addFood(meal) {
    const dateKey = getDateKey(selectedDate);
    window.location.href = `food-add.html?meal=${meal}&date=${dateKey}`;
}

function resetSelectedDay() {
    if (confirm('Bu günün tüm yemek kayıtlarını silmek istediğinize emin misiniz?')) {
        const dateKey = getDateKey(selectedDate);
        allMealsData[dateKey] = { breakfast: [], lunch: [], dinner: [], snack: [] };
        localStorage.setItem('allMeals', JSON.stringify(allMealsData));
        updateDisplay();
        renderCalendar();
        showToast('Günlük kayıtlar sıfırlandı', 'success');
    }
}

function showToast(message, type) {
    const colors = { success: '#4caf50', error: '#f44336', warning: '#ff9800' };
    const toast = document.createElement('div');
    toast.className = 'toast';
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
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

function updateUserName() {
    const user = localStorage.getItem('currentUser');
    const nameSpan = document.getElementById('userNameDisplay');
    if (user && nameSpan) {
        const userData = JSON.parse(user);
        const displayName = localStorage.getItem('userDisplayName') || userData.name || userData.email.split('@')[0];
        nameSpan.textContent = `👤 ${displayName}`;
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}