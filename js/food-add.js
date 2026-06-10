// USDA FoodData Central API
const USDA_API_KEY = 'vSV2BKxttXvxel0BhY5wG8tvT9JBpiPvJgeyTxMZ'; // https://fdc.nal.usda.gov/api-key-signup adresinden alın
const USDA_URL = 'https://api.nal.usda.gov/fdc/v1';

let currentFood = null;
let currentAmount = 100;
let currentUnit = 'gram';
let currentMealType = null;
let selectedDate = null;

// Google Translate ile Türkçe'den İngilizce'ye çeviri (arama için)
async function translateToEnglish(turkishText) {
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=en&dt=t&q=${encodeURIComponent(turkishText)}`;
        const response = await fetch(url);
        const data = await response.json();
        return data[0][0][0];
    } catch (error) {
        console.error('Çeviri hatası:', error);
        return turkishText;
    }
}

// Google Translate ile İngilizce'den Türkçe'ye çeviri (görüntüleme için)
async function translateToTurkish(englishText) {
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t&q=${encodeURIComponent(englishText)}`;
        const response = await fetch(url);
        const data = await response.json();
        return data[0][0][0];
    } catch (error) {
        console.error('Çeviri hatası:', error);
        return englishText;
    }
}

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    currentMealType = urlParams.get('meal');
    const dateParam = urlParams.get('date');
    
    if (dateParam) {
        const [year, month, day] = dateParam.split('-').map(Number);
        selectedDate = new Date(year, month - 1, day);
    } else {
        selectedDate = new Date();
    }
    
    const formattedDate = selectedDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const badge = document.getElementById('selectedDateBadge');
    if (badge) badge.textContent = formattedDate;
    
    // API anahtarı kontrolü
    if (USDA_API_KEY === 'YOUR_API_KEY_HERE') {
        showToast('⚠️ Lütfen USDA API anahtarınızı girin! https://fdc.nal.usda.gov/api-key-signup', 'warning');
    }
});

// Yemek ara
async function searchFood() {
    const query = document.getElementById('foodSearch').value.trim();
    const resultsList = document.getElementById('resultsList');
    
    if (query.length === 0) {
        resultsList.innerHTML = '<div style="text-align:center;padding:40px;">🔍 Bir yemek adı yazın</div>';
        return;
    }
    
    if (USDA_API_KEY === 'YOUR_API_KEY_HERE') {
        resultsList.innerHTML = '<div style="text-align:center;padding:40px;">⚠️ Lütfen USDA API anahtarınızı girin!<br><small><a href="https://fdc.nal.usda.gov/api-key-signup" target="_blank">Buradan ücretsiz kayıt olun</a></small></div>';
        return;
    }
    
    resultsList.innerHTML = '<div style="text-align:center;padding:40px;"><div class="loading-spinner"></div> Yemekler aranıyor...</div>';
    
    try {
        // Türkçe'den İngilizce'ye çevir (API İngilizce arar)
        const englishQuery = await translateToEnglish(query);
        console.log('Çeviri (arama):', query, '→', englishQuery);
        
        // USDA API ile ara
        const response = await fetch(`${USDA_URL}/foods/search?query=${encodeURIComponent(englishQuery)}&pageSize=15&api_key=${USDA_API_KEY}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.foods || data.foods.length === 0) {
            resultsList.innerHTML = '<div style="text-align:center;padding:40px;">😕 Sonuç bulunamadı<br><small>Farklı bir kelime deneyin (tavuk göğsü, yumurta, pirinç pilavı)</small></div>';
            return;
        }
        
        displayResults(data.foods, query);
        
    } catch (error) {
        console.error('API hatası:', error);
        resultsList.innerHTML = `
            <div style="text-align:center;padding:40px;">
                ⚠️ Bağlantı hatası<br>
                <small>Lütfen tekrar deneyin. API anahtarınızı kontrol edin.</small>
            </div>
        `;
    }
}

// Sonuçları göster (Türkçe'ye çevrilmiş)
async function displayResults(foods, originalQuery) {
    const resultsList = document.getElementById('resultsList');
    resultsList.innerHTML = '';
    
    // İlk 10 sonucu göster
    const limitedFoods = foods.slice(0, 10);
    
    for (const food of limitedFoods) {
        const nutrients = food.foodNutrients || [];
        
        // Besin değerlerini çıkar (100g başına)
        const calories = nutrients.find(n => n.nutrientName === 'Energy')?.value || 0;
        const protein = nutrients.find(n => n.nutrientName === 'Protein')?.value || 0;
        const carbs = nutrients.find(n => n.nutrientName === 'Carbohydrate, by difference')?.value || 0;
        const fat = nutrients.find(n => n.nutrientName === 'Total lipid (fat)')?.value || 0;
        
        // İngilizce yemek adını Türkçe'ye çevir
        let turkishName = food.description;
        try {
            turkishName = await translateToTurkish(food.description);
            // Çok uzunsa kısalt
            if (turkishName.length > 60) {
                turkishName = turkishName.substring(0, 57) + '...';
            }
        } catch (error) {
            console.error('Ad çeviri hatası:', error);
            turkishName = food.description.substring(0, 60);
        }
        
        const div = document.createElement('div');
        div.className = 'food-result';
        div.onclick = () => showFoodDetail({
            name: turkishName,
            originalName: food.description,
            calories: Math.round(calories),
            protein: Math.round(protein),
            carbs: Math.round(carbs),
            fat: Math.round(fat)
        });
        div.innerHTML = `
            <strong>${escapeHtml(turkishName)}</strong>
            <div class="food-nutrition">
                🔥 ${Math.round(calories)} kcal | 🍗 ${Math.round(protein)}g | 🍚 ${Math.round(carbs)}g | 🧈 ${Math.round(fat)}g
            </div>
        `;
        resultsList.appendChild(div);
    }
}

// Yemek detayını göster
function showFoodDetail(food) {
    currentFood = food;
    currentAmount = 100;
    currentUnit = 'gram';
    
    document.getElementById('detailFoodName').textContent = food.name;
    document.getElementById('detailCalories').textContent = `${food.calories} kcal / 100g`;
    document.getElementById('detailProtein').textContent = `${food.protein} g`;
    document.getElementById('detailCarbs').textContent = `${food.carbs} g`;
    document.getElementById('detailFat').textContent = `${food.fat} g`;
    
    selectUnit('gram');
    updateTotalCalories();
    document.getElementById('detailModal').style.display = 'flex';
}

function selectUnit(unit) {
    currentUnit = unit;
    
    document.querySelectorAll('.unit-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.unit === unit) btn.classList.add('active');
    });
    
    const gramControl = document.getElementById('gramControl');
    const adetControl = document.getElementById('adetControl');
    
    if (unit === 'gram') {
        gramControl.style.display = 'flex';
        adetControl.style.display = 'none';
        currentAmount = parseFloat(document.getElementById('gramAmount').value) || 100;
    } else {
        gramControl.style.display = 'none';
        adetControl.style.display = 'flex';
        currentAmount = parseFloat(document.getElementById('adetAmount').textContent) || 1;
    }
    
    updateTotalCalories();
}

function increaseAdet() {
    let val = parseFloat(document.getElementById('adetAmount').textContent) + 1;
    document.getElementById('adetAmount').textContent = val;
    currentAmount = val;
    updateTotalCalories();
}

function decreaseAdet() {
    let val = parseFloat(document.getElementById('adetAmount').textContent) - 1;
    if (val > 0) {
        document.getElementById('adetAmount').textContent = val;
        currentAmount = val;
        updateTotalCalories();
    }
}

document.getElementById('gramAmount')?.addEventListener('input', function() {
    currentAmount = parseFloat(this.value) || 0;
    updateTotalCalories();
});

function updateTotalCalories() {
    if (!currentFood) return;
    
    let multiplier = currentUnit === 'gram' ? currentAmount / 100 : (currentAmount * 150) / 100;
    
    document.getElementById('totalCaloriesCalc').textContent = Math.round(currentFood.calories * multiplier);
    document.getElementById('totalProtein').textContent = Math.round(currentFood.protein * multiplier);
    document.getElementById('totalCarbs').textContent = Math.round(currentFood.carbs * multiplier);
    document.getElementById('totalFat').textContent = Math.round(currentFood.fat * multiplier);
}

function closeDetailModal() {
    document.getElementById('detailModal').style.display = 'none';
}

function saveFood() {
    if (!currentFood || !currentMealType) {
        showToast('Hata oluştu', 'error');
        return;
    }
    
    let multiplier = currentUnit === 'gram' ? currentAmount / 100 : (currentAmount * 150) / 100;
    let amountText = currentUnit === 'gram' ? `${currentAmount} gram` : `${currentAmount} adet`;
    
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;
    
    let allMeals = localStorage.getItem('allMeals');
    allMeals = allMeals ? JSON.parse(allMeals) : {};
    
    if (!allMeals[dateKey]) {
        allMeals[dateKey] = { breakfast: [], lunch: [], dinner: [], snack: [] };
    }
    
    allMeals[dateKey][currentMealType].push({
        id: Date.now(),
        name: currentFood.name,
        amount: amountText,
        totalCalories: Math.round(currentFood.calories * multiplier),
        protein: Math.round(currentFood.protein * multiplier),
        carbs: Math.round(currentFood.carbs * multiplier),
        fat: Math.round(currentFood.fat * multiplier)
    });
    
    localStorage.setItem('allMeals', JSON.stringify(allMeals));
    showToast(`${currentFood.name} (${amountText}) eklendi!`, 'success');
    
    setTimeout(() => {
        window.location.href = `food.html?date=${dateKey}`;
    }, 800);
}

function goBack() {
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;
    window.location.href = `food.html?date=${dateKey}`;
}

function showToast(message, type) {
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
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Global fonksiyonlar
window.searchFood = searchFood;
window.selectUnit = selectUnit;
window.increaseAdet = increaseAdet;
window.decreaseAdet = decreaseAdet;
window.closeDetailModal = closeDetailModal;
window.saveFood = saveFood;
window.goBack = goBack;