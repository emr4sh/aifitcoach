const fs = require('fs');
const path = require('path');

const targetDir = './';

// Modify style.css
const stylePath = path.join(targetDir, 'css', 'style.css');
if (fs.existsSync(stylePath)) {
    let styleContent = fs.readFileSync(stylePath, 'utf8');
    
    const storeThemes = `
/* ========== MAĞAZA TEMALARI ========== */
[data-theme-color="blue"] {
    --primary: #3b82f6;
    --primary-dark: #2563eb;
    --primary-light: #60a5fa;
    --primary-soft: #eff6ff;
}
[data-theme="dark"][data-theme-color="blue"] {
    --primary: #60a5fa;
    --primary-dark: #3b82f6;
    --primary-soft: #1e3a8a;
}
[data-theme-color="purple"] {
    --primary: #9b59b6;
    --primary-dark: #8e44ad;
    --primary-light: #af7ac5;
    --primary-soft: #f4ecf7;
}
[data-theme="dark"][data-theme-color="purple"] {
    --primary: #af7ac5;
    --primary-dark: #9b59b6;
    --primary-soft: #4a235a;
}
[data-theme-color="green"] {
    --primary: #10b981;
    --primary-dark: #059669;
    --primary-light: #34d399;
    --primary-soft: #ecfdf5;
}
[data-theme="dark"][data-theme-color="green"] {
    --primary: #34d399;
    --primary-dark: #10b981;
    --primary-soft: #064e3b;
}
[data-theme-color="orange"] {
    --primary: #f97316;
    --primary-dark: #ea580c;
    --primary-light: #fb923c;
    --primary-soft: #fff7ed;
}
[data-theme="dark"][data-theme-color="orange"] {
    --primary: #fb923c;
    --primary-dark: #f97316;
    --primary-soft: #7c2d12;
}
[data-theme-color="gold"] {
    --primary: #eab308;
    --primary-dark: #ca8a04;
    --primary-light: #fde047;
    --primary-soft: #fefce8;
}
[data-theme="dark"][data-theme-color="gold"] {
    --primary: #fde047;
    --primary-dark: #eab308;
    --primary-soft: #713f12;
}
`;
    // Only append if not exists
    if (!styleContent.includes('[data-theme-color="blue"]')) {
        fs.writeFileSync(stylePath, styleContent + storeThemes, 'utf8');
        console.log('Appended themes to style.css');
    } else {
        console.log('Themes already present in style.css');
    }
}

// Modify HTML files
const htmlFiles = fs.readdirSync(targetDir).filter(f => f.endsWith('.html') && f !== 'store.html');

for (const file of htmlFiles) {
    const filePath = path.join(targetDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let dirty = false;

    // 1. Update Head Script
    const oldScriptHeadRegex = /(const savedTheme = localStorage\.getItem\('theme'\) \|\| 'light';\s*document\.documentElement\.setAttribute\('data-theme', savedTheme\);)/g;
    
    if (content.includes("localStorage.getItem('themeColor')") === false) {
        content = content.replace(oldScriptHeadRegex, `$1\n        const savedColor = localStorage.getItem('themeColor') || 'default';\n        document.documentElement.setAttribute('data-theme-color', savedColor);`);
        dirty = true;
    }

    // 2. Insert Sidebar Item
    if (!content.includes('store.html')) {
        const leaderboardMarker = `<div class="sidebar-item" onclick="window.location.href='leaderboard.html'">
                    <i class="fas fa-trophy"></i>
                    <span data-i18n-static="leaderboard">Liderlik Tablosu</span>
                </div>`;
                
        const newStoreItem = `<div class="sidebar-item" onclick="window.location.href='store.html'">
                    <i class="fas fa-store"></i>
                    <span data-i18n-static="store">Mağaza <span style="font-size:10px; background:var(--primary); padding:2px 6px; border-radius:10px; color:white; margin-left:6px;">YENİ</span></span>
                </div>`;

        if (content.includes(leaderboardMarker)) {
            content = content.replace(leaderboardMarker, `${leaderboardMarker}\n                ${newStoreItem}`);
            dirty = true;
        } else {
            console.log(`Could not find leaderboard sidebar item to inject store into: ${file}`);
        }
    }

    if (dirty) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
    }
}
console.log('Done!');
