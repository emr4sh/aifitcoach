const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');

// Bozuk bölümü bul: "Bugün antrenman yaptın mı?" commenti ile "Daily Quests" comment arasını sil ve yeniden yaz
const startMarker = '        <!-- Bugün antrenman yaptın mı? Quest -->';
const endMarker = '\r\n\r\n        <!-- Daily Quests -->';

const startIdx = c.indexOf(startMarker);
const endIdx = c.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
    console.log('Bölümler bulunamadı. startIdx:', startIdx, 'endIdx:', endIdx);
    process.exit(1);
}

const before = c.substring(0, startIdx);
const after = c.substring(endIdx);

const newBlock = `        <!-- Bugün antrenman yaptın mı? Quest -->
        <div class="timer-card" id="dailyWorkoutQuestionCard" style="display: flex; justify-content: space-between; align-items: center; margin: 0 16px 12px; padding: 12px 16px; background: linear-gradient(135deg, var(--bg-card), var(--primary-soft)); border: 1.5px solid rgba(255,77,77,0.2); box-shadow: 0 2px 12px rgba(255,77,77,0.08);">
            <div style="font-size: 14px; font-weight: 600;">Bugün antrenman yaptın mı? 💪</div>
            <button class="btn-primary" style="width: auto; padding: 8px 16px; border-radius: 12px; font-size: 13px;" onclick="markWorkoutCompleted()">Evet!</button>
        </div>

        <!-- Activity Rings -->
        <div class="activity-rings-card" id="activityRingsCard" style="border: 1.5px solid rgba(255,77,77,0.15); box-shadow: 0 4px 20px rgba(0,0,0,0.08); flex-direction: column; gap: 0; padding: 14px 20px;">
            <!-- Tarih başlığı -->
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%; margin-bottom:12px;">
                <span style="font-size:12px; font-weight:600; color:var(--text-secondary); letter-spacing:0.5px; text-transform:uppercase;">Günlük Özet</span>
                <span id="ringsDateLabel" style="font-size:12px; font-weight:700; color:var(--primary); background:var(--primary-soft); padding:3px 10px; border-radius:20px;"></span>
            </div>
            <div style="display:flex; align-items:center; gap:20px; width:100%;">
            <div class="rings-container">
                <svg width="130" height="130" viewBox="0 0 130 130">
                    <!-- Outer ring - Calories -->
                    <circle class="ring-track" cx="65" cy="65" r="57" stroke="rgba(239,68,68,0.15)" stroke-width="11"/>
                    <circle class="ring-fill" id="ringCalFill" cx="65" cy="65" r="57"
                        stroke="url(#gradCal)" stroke-width="11"
                        stroke-dasharray="358" stroke-dashoffset="358"/>
                    <!-- Middle ring - Workout -->
                    <circle class="ring-track" cx="65" cy="65" r="42" stroke="rgba(34,197,94,0.15)" stroke-width="11"/>
                    <circle class="ring-fill" id="ringWorkFill" cx="65" cy="65" r="42"
                        stroke="url(#gradWork)" stroke-width="11"
                        stroke-dasharray="264" stroke-dashoffset="264"/>
                    <!-- Inner ring - Water -->
                    <circle class="ring-track" cx="65" cy="65" r="27" stroke="rgba(59,130,246,0.15)" stroke-width="11"/>
                    <circle class="ring-fill" id="ringWaterFill" cx="65" cy="65" r="27"
                        stroke="url(#gradWater)" stroke-width="11"
                        stroke-dasharray="170" stroke-dashoffset="170"/>
                    <defs>
                        <linearGradient id="gradCal" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stop-color="#ff4d4d"/>
                            <stop offset="100%" stop-color="#ff9a3c"/>
                        </linearGradient>
                        <linearGradient id="gradWork" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stop-color="#22c55e"/>
                            <stop offset="100%" stop-color="#86efac"/>
                        </linearGradient>
                        <linearGradient id="gradWater" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stop-color="#3b82f6"/>
                            <stop offset="100%" stop-color="#93c5fd"/>
                        </linearGradient>
                    </defs>
                </svg>
                <div class="ring-center-icon">
                    <i class="fas fa-fire"></i>
                    <span id="ringsOverallPct">0%</span>
                </div>
            </div>
            <div class="rings-legend">
                <div class="ring-stat">
                    <div class="ring-dot" style="background: linear-gradient(135deg, #ff4d4d, #ff9a3c);"></div>
                    <div class="ring-stat-info">
                        <div class="ring-stat-label">Kalori</div>
                        <div class="ring-stat-value" id="ringsCalVal">0 / 2000 kcal</div>
                    </div>
                    <span class="ring-stat-pct" id="ringsCalPct" style="color:#ff4d4d;">0%</span>
                </div>
                <div class="ring-stat">
                    <div class="ring-dot" style="background: linear-gradient(135deg, #22c55e, #86efac);"></div>
                    <div class="ring-stat-info">
                        <div class="ring-stat-label">Antrenman</div>
                        <div class="ring-stat-value" id="ringsWorkVal">0 / 1 gün</div>
                    </div>
                    <span class="ring-stat-pct" id="ringsWorkPct" style="color:#22c55e;">0%</span>
                </div>
                <div class="ring-stat">
                    <div class="ring-dot" style="background: linear-gradient(135deg, #3b82f6, #93c5fd);"></div>
                    <div class="ring-stat-info">
                        <div class="ring-stat-label">Su</div>
                        <div class="ring-stat-value" id="ringsWaterVal">0 / 2500 ml</div>
                    </div>
                    <span class="ring-stat-pct" id="ringsWaterPct" style="color:#3b82f6;">0%</span>
                </div>
            </div>
            </div>
        </div>`;

const newContent = before + newBlock + after;
fs.writeFileSync('index.html', newContent, 'utf8');
console.log('Done. Ring block rebuilt with date label.');
