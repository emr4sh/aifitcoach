const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const CLIENT_ID = process.env.FS_CLIENT_ID || 'd006c622e9ec4721935bcd610c8b1c5d';
const CLIENT_SECRET = process.env.FS_CLIENT_SECRET || '8befb0f0d1c748378ab2ac2ee0b65e0a';

let fatsecretToken = null;
let tokenExpiresAt = null;

async function getFatsecretToken() {
    if (fatsecretToken && tokenExpiresAt && tokenExpiresAt > Date.now() + 120000) {
        return fatsecretToken;
    }
    try {
        const credentials = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
        const params = new URLSearchParams();
        params.append('grant_type', 'client_credentials');
        params.append('scope', 'basic');
        const response = await axios.post('https://oauth.fatsecret.com/connect/token', params, {
            headers: { 'Authorization': `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        fatsecretToken = response.data.access_token;
        tokenExpiresAt = Date.now() + (response.data.expires_in * 1000);
        console.log('✅ FatSecret Token alındı!');
        return fatsecretToken;
    } catch (error) {
        console.error('❌ Token hatası:', error.response?.data || error.message);
        throw new Error('FatSecret yetkilendirme hatası');
    }
}

// Google Translate ile çeviri (sunucu tarafında)
async function translate(text, from, to) {
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
        const res = await axios.get(url, { timeout: 4000 });
        // Sonuç: [[["translated","original",null,null,1],...],...]
        const parts = res.data[0];
        return parts.map(p => p[0]).join('');
    } catch {
        return null;
    }
}

// Birden fazla metni batch olarak çevir (tek istekle)
async function batchTranslate(texts, from, to) {
    if (!texts || texts.length === 0) return [];
    try {
        const joined = texts.join(' | ');
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(joined)}`;
        const res = await axios.get(url, { timeout: 5000 });
        const translatedStr = res.data[0].map(p => p[0]).join('');
        return translatedStr.split(' | ').map(t => t.trim());
    } catch {
        return texts;
    }
}

// FatSecret'ta ara
async function searchFatsecret(token, query) {
    const response = await axios.get('https://platform.fatsecret.com/rest/server.api', {
        headers: { 'Authorization': `Bearer ${token}` },
        params: { method: 'foods.search', search_expression: query, format: 'json', max_results: 15, region: 'TR', language: 'tr' }
    });
    if (response.data?.error) return { error: response.data.error, foods: [] };
    const foodsData = response.data?.foods?.food;
    if (!foodsData) return { foods: [] };
    return { foods: Array.isArray(foodsData) ? foodsData : [foodsData] };
}

// Arama endpointi
app.get('/api/fatsecret/search', async (req, res) => {
    const query = req.query.query;
    if (!query) return res.status(400).json({ error: 'Arama terimi zorunludur.' });

    try {
        const token = await getFatsecretToken();

        let searchQuery = query;
        let needsTranslation = false;

        // Her zaman TR -> EN çeviri dene (çünkü 'tavuk', 'muz' gibi kelimelerde ş,ğ,ü yok)
        const enQuery = await translate(query, 'tr', 'en');
        if (enQuery && enQuery.toLowerCase() !== query.toLowerCase()) {
            searchQuery = enQuery;
            needsTranslation = true;
            console.log(`🔤 Türkçe algılandı: "${query}" → "${enQuery}" (İngilizce)`);
        }

        const result = await searchFatsecret(token, searchQuery);

        // IP whitelist hatası kontrolü
        if (result.error) {
            return res.status(403).json({ success: false, error: result.error.message });
        }

        let foods = result.foods;

        // Sonuç yoksa veya az ise İngilizce sorgu ile tekrar dene
        if (foods.length < 5 && !needsTranslation) {
            const enQuery2 = await translate(query, 'tr', 'en');
            if (enQuery2 && enQuery2.toLowerCase() !== searchQuery.toLowerCase()) {
                const result2 = await searchFatsecret(token, enQuery2);
                const existingIds = new Set(foods.map(f => f.food_id));
                for (const f of result2.foods || []) {
                    if (!existingIds.has(f.food_id)) foods.push(f);
                }
            }
        }

        // Türkçe arama yaptıysa food_name'leri Türkçe'ye çevir
        if (needsTranslation && foods.length > 0) {
            const names = foods.map(f => f.food_name);
            const translated = await batchTranslate(names, 'en', 'tr');
            foods = foods.map((f, i) => ({
                ...f,
                food_name: translated[i] || f.food_name
            }));
            console.log(`✅ ${foods.length} yemek ismi Türkçe'ye çevrildi.`);
        }

        res.json({ success: true, results: foods });

    } catch (error) {
        console.error('❌ FatSecret hatası:', error.response?.data || error.message);
        res.status(500).json({ success: false, error: 'Yemek arama başarısız oldu' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 FatSecret Proxy çalışıyor: http://localhost:${PORT}`);
    console.log(`Test: http://localhost:${PORT}/api/fatsecret/search?query=tavuk`);
});
