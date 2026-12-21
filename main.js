/**
 * へんけいタコヤキ司令官 〜RGBと2進数シフトの謎〜 (main.js)
 * template: shift-form / 完全オリジナル名称・自作ドット絵構成
 */
const sound = new LegoSoundEngine();
let formMode = 'human'; // 'human' | 'machine'
let rgb = { r: 255, g: 128, b: 0 };
let s1Step = 1; // 1=黄色, 2=シアン
const cubes = [false, false, false, false, false, false, false];
const clearedStages = { 1: false, 2: false, 3: false, 4: false };
const s2Ok = { 1: false, 2: false };
const s3Ok = { 1: false, 2: false, 3: false };

function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (sound && btn) sound.toggleMute(btn, 'main'); }
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function lightCube(i) {
    cubes[i] = true;
    document.querySelectorAll('#cube-bar span').forEach((el, idx) => el.classList.toggle('on', cubes[idx]));
    const cnt = cubes.filter(Boolean).length;
    document.getElementById('clear-cubes') && (document.getElementById('clear-cubes').textContent = `${cnt}/7`);
}

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
    if (num === 1) renderShiftLab();
    if (num === 2) updateUd();
}

function updateProgress() {
    for (let i = 1; i <= 4; i++) {
        document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
        const b = document.getElementById(`badge-s${i}`);
        if (b && clearedStages[i] && (i === 1 || i === 2)) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); }
    }
    const cCnt = Object.values(clearedStages).filter(Boolean).length;
    document.getElementById('clear-stages') && (document.getElementById('clear-stages').textContent = `${cCnt}/4`);
    const cubeCnt = cubes.filter(Boolean).length;
    document.getElementById('clear-cubes') && (document.getElementById('clear-cubes').textContent = `${cubeCnt}/7`);
}

function drawTitle() {
    const cv = document.getElementById('sf-title-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#020814'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(24, 24, 190, 116);
    ctx.strokeStyle = '#F43F5E'; ctx.lineWidth = 2.5; ctx.strokeRect(24, 24, 190, 116);
    ctx.fillStyle = '#FDA4AF'; ctx.font = 'bold 12px Consolas'; ctx.fillText('HUMAN: #FF8000', 54, 126);
    if (window.LegoPixelWorld) window.LegoPixelWorld.drawSprite(ctx, 'tako', 84, 38, 3.2, 0, { mood: 'doya' });
    ctx.fillStyle = '#F59E0B'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('⇄', 244, 92);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(306, 24, 190, 116);
    ctx.strokeStyle = '#06B6D4'; ctx.lineWidth = 2.5; ctx.strokeRect(306, 24, 190, 116);
    ctx.fillStyle = '#22D3EE'; ctx.font = 'bold 13px Consolas';
    ctx.fillText('R: 11111111', 344, 62);
    ctx.fillText('G: 10000000', 344, 86);
    ctx.fillText('B: 00000000', 344, 110);
    ctx.fillStyle = '#FDE047'; ctx.font = 'bold 11px Consolas'; ctx.fillText('MACHINE: 24bit RGB', 332, 130);
}

/* S1: 2形態シフト変形RGBラボ */
function toHex2(n) { return n.toString(16).toUpperCase().padStart(2, '0'); }
function toBin8(n) { return n.toString(2).padStart(8, '0'); }

function toggleShiftForm() {
    formMode = formMode === 'human' ? 'machine' : 'human';
    sound.playLightOn();
    const pill = document.getElementById('hud-form');
    if (pill) { pill.textContent = formMode === 'human' ? 'HUMAN' : 'MACHINE'; pill.classList.toggle('machine', formMode === 'machine'); }
    const btn = document.getElementById('btn-shift-form');
    if (btn) btn.textContent = formMode === 'human' ? '🔄 変形シフト（現在：ヒューマン形態）' : '🔄 変形シフト（現在：マシン形態）';
    lightCube(0);
    renderShiftLab();
}

function setRgbPreset(r, g, b) {
    rgb = { r, g, b };
    document.getElementById('sl-r') && (document.getElementById('sl-r').value = String(r));
    document.getElementById('sl-g') && (document.getElementById('sl-g').value = String(g));
    document.getElementById('sl-b') && (document.getElementById('sl-b').value = String(b));
    sound.playClick();
    renderShiftLab();
}

function updateRgb() {
    rgb.r = Number(document.getElementById('sl-r')?.value || 0);
    rgb.g = Number(document.getElementById('sl-g')?.value || 0);
    rgb.b = Number(document.getElementById('sl-b')?.value || 0);
    renderShiftLab();
}

function renderShiftLab() {
    document.getElementById('val-r') && (document.getElementById('val-r').textContent = String(rgb.r));
    document.getElementById('val-g') && (document.getElementById('val-g').textContent = String(rgb.g));
    document.getElementById('val-b') && (document.getElementById('val-b').textContent = String(rgb.b));
    const hex = `#${toHex2(rgb.r)}${toHex2(rgb.g)}${toHex2(rgb.b)}`;
    const cv = document.getElementById('sf-cv');
    if (cv) {
        const ctx = cv.getContext('2d');
        ctx.fillStyle = formMode === 'human' ? hex : '#020814';
        ctx.fillRect(0, 0, cv.width, cv.height);
        if (formMode === 'human') {
            if (window.LegoPixelWorld) window.LegoPixelWorld.drawSprite(ctx, 'tako', 102, 42, 3.6, 0, { mood: 'doya' });
            ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(0, 134, cv.width, 36);
            ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 14px Consolas'; ctx.textAlign = 'center';
            ctx.fillText(`HUMAN: ${hex} / 'A'(65)`, cv.width / 2, 157);
        } else {
            ctx.strokeStyle = hex; ctx.lineWidth = 8; ctx.strokeRect(10, 10, cv.width - 20, cv.height - 20);
            ctx.fillStyle = '#22D3EE'; ctx.font = 'bold 14px Consolas'; ctx.textAlign = 'center';
            ctx.fillText(`R: ${toBin8(rgb.r)} (${toHex2(rgb.r)})`, cv.width / 2, 54);
            ctx.fillText(`G: ${toBin8(rgb.g)} (${toHex2(rgb.g)})`, cv.width / 2, 82);
            ctx.fillText(`B: ${toBin8(rgb.b)} (${toHex2(rgb.b)})`, cv.width / 2, 110);
            ctx.fillStyle = '#F59E0B'; ctx.fillText(`ASCII 'A' = 1000001 (7bit)`, cv.width / 2, 142);
        }
    }
    const box = document.getElementById('shift-data-box');
    if (box) {
        box.innerHTML = formMode === 'human'
            ? `<div style="color:#F43F5E;font-weight:900;">【ヒューマン形態：人間向け表現】</div>
               <div>10進RGB: (${rgb.r}, ${rgb.g}, ${rgb.b})</div>
               <div>カラーコード: <strong>${hex}</strong></div>
               <div>文字表現: <strong>'A'</strong>（10進 65）</div>
               <div style="color:#94A3B8;margin-top:6px;">※「変形シフト」で2進数マシン形態へ！</div>`
            : `<div style="color:#22D3EE;font-weight:900;">【マシン形態：0と1の内部表現】</div>
               <div>R: <strong>${toBin8(rgb.r)}</strong></div>
               <div>G: <strong>${toBin8(rgb.g)}</strong></div>
               <div>B: <strong>${toBin8(rgb.b)}</strong></div>
               <div>合計24bit / 1画素（3Byte）</div>
               <div>ASCII 'A': <strong>1000001</strong> (7bit)</div>`;
    }
}

function checkRgbMission() {
    const msg = document.getElementById('s1-mission-msg');
    if (s1Step === 1 && rgb.r >= 240 && rgb.g >= 240 && rgb.b <= 20) {
        sound.playSuccess(); lightCube(1); s1Step = 2;
        if (msg) msg.innerHTML = '✅ 黄色クリア！お題2：<strong>シアン（#00FFFF）</strong> を作って判定を押すタコ！';
    } else if (s1Step === 2 && rgb.r <= 20 && rgb.g >= 240 && rgb.b >= 240) {
        sound.playSuccess(); lightCube(2); clearedStages[1] = true; updateProgress();
        if (msg) msg.innerHTML = '🏆 S1完全クリア！キューブ3個点灯したタコ！S2の明度UD改善へ進むタコ！';
    } else {
        sound.playAlert();
        if (msg) msg.innerHTML = s1Step === 1 ? '惜しいタコ！黄色は R=255, G=255, B=0 だタコ！' : '惜しいタコ！シアンは R=0, G=255, B=255 だタコ！';
    }
}

/* S2: 見えにくい1ドット弾 明度UD改善 */
function updateUd() {
    const lum = Number(document.getElementById('sl-ud-lum')?.value || 0);
    const useShape = Boolean(document.getElementById('chk-ud-shape')?.checked);
    document.getElementById('val-ud-lum') && (document.getElementById('val-ud-lum').textContent = String(lum));
    const cv = document.getElementById('ud-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    // 背景を暗くし、弾を明るくしてコントラスト比を劇的改善
    const bgR = Math.round(175 - lum * 1.6);
    const bgG = Math.round(176 - lum * 1.6);
    const bgB = Math.round(159 - lum * 1.3);
    ctx.fillStyle = `rgb(${bgR},${bgG},${bgB})`; ctx.fillRect(0, 0, cv.width, cv.height);
    if (window.LegoPixelWorld) window.LegoPixelWorld.drawSprite(ctx, 'tako', 56, 54, 2.8, 0, { mood: lum >= 60 && useShape ? 'doya' : 'kyomu' });

    const bR = Math.min(255, Math.round(176 + lum * 0.79));
    const bG = Math.min(255, Math.round(175 + lum * 0.7));
    const bB = Math.round(160 - lum * 1.4);
    const bullets = [[220, 48], [290, 92], [360, 56], [430, 84]];
    bullets.forEach(([x, y], i) => {
        ctx.fillStyle = `rgb(${bR},${bG},${bB})`;
        const r = useShape ? 11 : 4 + lum * 0.04;
        if (useShape && i % 2 === 1) {
            ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.lineTo(x - r, y + r); ctx.closePath(); ctx.fill();
        } else {
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
        if (useShape) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke(); }
    });
    const st = document.getElementById('s2-status');
    const udOk = lum >= 60 && useShape;
    if (st) st.innerHTML = udOk
        ? '現在の視認性：<strong style="color:#86EFAC;">✅ UD合格！（高コントラスト＆形併用）</strong>'
        : '現在の視認性：<strong style="color:#FDA4AF;">⚠ 危険（背景と弾が同化気味）</strong> ／ 明度差60以上＆形マークONでUDクリア！';
    if (udOk) { lightCube(3); s2Ok[1] = true; checkS2Done(); }
}

function renderS2Checks() {
    const w = document.getElementById('s2-checks'); if (!w) return;
    w.innerHTML = `<div class="chk-card ${s2Ok[2] ? 'ok' : ''}"><strong>確認（2025第2回共テ模試型）：</strong><code>RGB(175,176,159)</code> と <code>RGB(176,175,160)</code> の2色の見た目は？
        <div class="opts-row">
            <button type="button" class="opt-btn" onclick="chkS2Q(true,this)">差が小さくほぼ同じ単色に見える</button>
            <button type="button" class="opt-btn" onclick="chkS2Q(false,this)">強烈なコントラストで目立つ</button>
        </div></div>`;
}
function chkS2Q(ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s2Ok[2] = true; lightCube(4); checkS2Done(); } else sound.playAlert();
}
function checkS2Done() {
    if (s2Ok[1] && s2Ok[2]) { clearedStages[2] = true; updateProgress(); }
}

/* S3: [P]/[B]/[D] アイテム判定 */
function renderS3() {
    const w = document.getElementById('s3-items'); if (!w) return;
    const rows = [
        { id: 1, title: '問1（ASCII文字コード・2026年6月進研模試型）：約100種類の英数字・記号を表す基本ビット数は？', opts: ['[P] 7bit（2^7=128通り）', '[D] 3bit（8通り）', '[B] 1bit（2通り）'], ans: 0 },
        { id: 2, title: '問2（日本語3000文字）：3000種類を識別するのに最小で必要なバイト数は？', opts: ['[D] 1Byte（8bit）', '[P] 2Byte（16bit）', '[D] 10Byte（80bit）'], ans: 1 },
        { id: 3, title: '問3（4bit 2の補数・2025第1回共テ模試型）：4bitで表せる整数の範囲は？', opts: ['[D] -7 〜 +8', '[B] -8 〜 +7（負が1個多い）', '[D] 0 〜 +15 のみ'], ans: 1 },
    ];
    w.innerHTML = rows.map(r => `<div class="item-card ${s3Ok[r.id] ? 'ok' : ''}">
        <strong>${r.title}</strong> ${s3Ok[r.id] ? '✅' : ''}
        <div class="opts-row">${r.opts.map((o, i) => `<button type="button" class="opt-btn" onclick="chkS3(${r.id},${i === r.ans},this)">${o}</button>`).join('')}</div>
    </div>`).join('');
}
function chkS3(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) {
        sound.playSuccess(); s3Ok[id] = true;
        const cnt = Object.values(s3Ok).filter(Boolean).length;
        const b3 = document.getElementById('badge-s3'); if (b3) b3.textContent = `${cnt}/3 通過`;
        if (cnt === 3) { clearedStages[3] = true; b3?.classList.add('ok'); lightCube(5); }
        updateProgress(); renderS3();
    } else sound.playAlert();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：RGB・文字コード・2の補数・UD', soundEngine: sound,
    tabs: [
        { label: '1. RGBと24bit', html: '<p>フルカラーRGB = 各8bit × 3 = <strong>24bit（3Byte/画素・約1677万色）</strong>。R+G=黄(#FFFF00)、G+B=シアン(#00FFFF)。</p>' },
        { label: '2. 文字コード', html: '<p>ASCII=7bit(128種)。日本語3000種は12bit以上→バイト単位で<strong>最小2Byte(16bit)</strong>。Unicode変換でも収録差による文字化けは起こり得る。</p>' },
        { label: '3. 補数＆明度UD', html: '<p>4bit 2の補数 = <code>-8〜+7</code>（負の数が1個多い）。近接RGB同士は識別困難なので<strong>明度差＋形</strong>を併用！</p>' },
    ]
});

/* S4: 共通テスト実戦演習（6問・中立SVG・絞込ガイド・バイアス0） */
const quizDataRaw = [
    {
        title: 'Q1. 加法混色 RGB(255, 255, 0) の色',
        text: '図のように赤(R)と緑(G)を最大、青(B)を0にしたときの表示色と16進表記はどれか。',
        svg: '<svg viewBox="0 0 380 60" width="100%" style="max-width:380px;"><rect x="26" y="12" width="90" height="36" rx="5" fill="#DC2626"/><text x="71" y="34" fill="#FFF" font-size="11" text-anchor="middle">R: 255(FF)</text><rect x="144" y="12" width="90" height="36" rx="5" fill="#16A34A"/><text x="189" y="34" fill="#FFF" font-size="11" text-anchor="middle">G: 255(FF)</text><rect x="262" y="12" width="90" height="36" rx="5" fill="#0F172A" stroke="#64748B"/><text x="307" y="34" fill="#94A3B8" font-size="11" text-anchor="middle">B: 0 (00)</text></svg>',
        opts: ['表示色はシアンで #00FFFF', '表示色は黄色で #FFFF00', '表示色はマゼンタで #FF00FF', '表示色は白色で #FFFFFF'],
        ans: 1, exp: '光の三原色（加法混色）で R+G = 黄色（#FFFF00）になります。',
        elimReasons: {
            '表示色はシアンで #00FFFF': 'シアンは G+B の組合せで、R が 00 になります。',
            '表示色はマゼンタで #FF00FF': 'マゼンタは R+B の組合せで、G が 00 になります。',
            '表示色は白色で #FFFFFF': '白色は R・G・B すべてが 255(FF) のときです。'
        }
    },
    {
        title: 'Q2. RGB近接色のコントラスト（2025第2回共テ模試型）',
        text: '図の2色 <code>RGB(175,176,159)</code> と <code>RGB(176,175,160)</code> を並べた時の見え方として適切なものはどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><rect x="36" y="10" width="144" height="36" rx="4" fill="rgb(175,176,159)"/><text x="108" y="32" fill="#0F172A" font-size="10" text-anchor="middle">(175,176,159)</text><rect x="200" y="10" width="144" height="36" rx="4" fill="rgb(176,175,160)"/><text x="272" y="32" fill="#0F172A" font-size="10" text-anchor="middle">(176,175,160)</text></svg>',
        opts: ['強い明度差で鮮明に見える', '差が小さくほぼ単色に見える', '赤と青に完全分離して見える', '常に黒一色として表示される'],
        ans: 1, exp: 'R・G・Bの差がいずれも ±1 しかなく、人間の目にはほぼ単色に見えるため視認性・ノイズ差は出ません。',
        elimReasons: {
            '強い明度差で鮮明に見える': '各成分が1しか違わず明度差はほぼ0です。',
            '赤と青に完全分離して見える': 'どの成分も近い中間グレー寄りの数値です。',
            '常に黒一色として表示される': '黒は(0,0,0)であり、170前後は明るい灰緑色系です。'
        }
    },
    {
        title: 'Q3. ユニバーサルデザインと偽造防止の区別',
        text: '図の工夫のうち、多様な利用者の分かりやすさを高める<strong>ユニバーサルデザイン（UD）</strong>に当たるものはどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><rect x="20" y="12" width="160" height="32" rx="4" fill="#0F172A" stroke="#22D3EE"/><text x="100" y="32" fill="#FFF" font-size="10" text-anchor="middle">UD：誰にでも見やすい設計</text><rect x="200" y="12" width="160" height="32" rx="4" fill="#0F172A" stroke="#F43F5E"/><text x="280" y="32" fill="#FDA4AF" font-size="10" text-anchor="middle">偽造防止：特殊インキ等</text></svg>',
        opts: ['紫外線で光る特殊インキ使用', '重要な額面数字を大きく表示', '傾けると光るパールインキ', '肉眼では読めない超極小文字'],
        ans: 1, exp: '重要な情報を大きく明瞭に表示するのがUD。紫外線インキやパールインキは偽造防止が目的です。',
        elimReasons: {
            '紫外線で光る特殊インキ使用': '一般利用者の見やすさではなく真贋判定・偽造防止目的です。',
            '傾けると光るパールインキ': 'こちらも偽造防止の技術であり、UD設計とは別目的です。',
            '肉眼では読めない超極小文字': '高齢者や弱視の方には読めず、UDの真逆の設計です。'
        }
    },
    {
        title: 'Q4. 文字コードと必要ビット数（2026年6月進研模試型）',
        text: '図のように <strong>3000種類</strong> の文字を識別したいとき、必要な最小ビット数とバイト単位の組合せはどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><rect x="22" y="12" width="100" height="32" rx="4" fill="#0F172A" stroke="#64748B"/><text x="72" y="32" fill="#CBD5E1" font-size="10" text-anchor="middle">11bit=2048種</text><rect x="140" y="12" width="100" height="32" rx="4" fill="#0F172A" stroke="#22D3EE"/><text x="190" y="32" fill="#67E8F9" font-size="10" text-anchor="middle">12bit=4096種</text><rect x="258" y="12" width="100" height="32" rx="4" fill="#0F172A" stroke="#F59E0B"/><text x="308" y="32" fill="#FEF08A" font-size="10" text-anchor="middle">16bit=2Byte</text></svg>',
        opts: ['11bit以上なので最小1Byte', '12bit以上なので最小2Byte', '10bit以上なので最小1Byte', '24bit以上なので最小3Byte'],
        ans: 1, exp: '2^11=2048 では不足、2^12=4096 で足りるため12bit以上必要→バイト単位では最小 2Byte（16bit）です。',
        elimReasons: {
            '11bit以上なので最小1Byte': '11bitは2048種までで3000種を収めきれません。',
            '10bit以上なので最小1Byte': '10bitは1024種までで大幅に不足します。',
            '24bit以上なので最小3Byte': '12bitで足りるため3Byteは最小単位ではありません。'
        }
    },
    {
        title: 'Q5. Unicode の性質と文字化け',
        text: '世界の文字を統合した文字コード <code>Unicode</code> に関する記述として<strong>誤っている</strong>ものはどれか。',
        svg: '<svg viewBox="0 0 380 54" width="100%" style="max-width:380px;"><text x="190" y="31" fill="#67E8F9" font-size="11" font-family="Consolas" text-anchor="middle">UTF-8 / Unicode ⇔ 他文字コード変換</text></svg>',
        opts: ['記号にもコードが割当される', '変換しても文字化けは起きない', '新文字の追加や改訂が行われる', '多言語を1つの体系で扱えるよ'],
        ans: 1, exp: 'Unicodeに存在しても他の文字コードに無い文字を変換すると文字化けが起きます。',
        elimReasons: {
            '記号にもコードが割当される': 'これは正しい特徴であり、誤りの選択肢ではありません。',
            '新文字の追加や改訂が行われる': 'Unicodeは随時改訂・追加されており正しい記述です。',
            '多言語を1つの体系で扱えるよ': '多言語の統一管理こそUnicode本来の目的なので正しいです。'
        }
    },
    {
        title: 'Q6. 4bit「2の補数」表現の範囲（2025第1回共テ模試型）',
        text: '図のように 4bit の2の補数で負の数まで表すとき、表現できる整数の範囲として正しいものはどれか。',
        svg: '<svg viewBox="0 0 380 56" width="100%" style="max-width:380px;"><rect x="28" y="12" width="150" height="32" rx="4" fill="#7F1D1D" stroke="#F43F5E"/><text x="103" y="32" fill="#FEE2E2" font-size="11" font-family="Consolas" text-anchor="middle">最小: 1000 (-8)</text><rect x="202" y="12" width="150" height="32" rx="4" fill="#14532D" stroke="#22C55E"/><text x="277" y="32" fill="#DCFCE7" font-size="11" font-family="Consolas" text-anchor="middle">最大: 0111 (+7)</text></svg>',
        opts: ['表現範囲は -7 〜 +8 である', '表現範囲は -8 〜 +7 である', '表現範囲は -8 〜 +8 である', '表現範囲は 0 〜 +15 である'],
        ans: 1, exp: '4bit 2の補数では 0111=+7 が最大、1000=-8 が最小となり、負の数が正の数より1個多いです。',
        elimReasons: {
            '表現範囲は -7 〜 +8 である': '正と負の符号の広さが逆になっており、最大+8は表せません。',
            '表現範囲は -8 〜 +8 である': '0を含めて計17個になってしまい、4bit(16通り)に収まりません。',
            '表現範囲は 0 〜 +15 である': 'それは符号なし整数の範囲であり、2の補数表現ではありません。'
        }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() {
    const slots = LegoUI.buildBalancedSlots(quizDataRaw.length, 4);
    quizData = quizDataRaw.map((q, idx) => {
        const ansText = q.opts[q.ans], dist = q.opts.filter((_, i) => i !== q.ans);
        const slot = slots[idx] % 4, newOpts = []; let di = 0;
        for (let s = 0; s < 4; s++) newOpts.push(s === slot ? ansText : dist[di++]);
        return { ...q, opts: newOpts, ans: slot };
    });
}
function runQuizGuide(qi) {
    const q = quizData[qi]; if (!q) return;
    const wrongs = q.opts.map((_, idx) => idx).filter(idx => idx !== q.ans).slice(0, 2);
    const lines = wrongs.map(oi => {
        const row = document.getElementById(`qrow-${qi}-${oi}`);
        if (row) { row.classList.add('elim'); row.querySelector('.quiz-elim-btn')?.classList.add('active'); }
        const optText = q.opts[oi];
        const reason = (q.elimReasons && q.elimReasons[optText]) || '図や定義と矛盾する選択肢です。';
        return `<div>✂️ <strong>${oi + 1}. ${optText}</strong> を除外：${reason}</div>`;
    });
    const box = document.getElementById(`qguide-${qi}`);
    if (box) { box.innerHTML = '<strong>💡 絞込ガイド（誤答カット＆理由タコ）：</strong>' + lines.join(''); box.classList.add('show'); }
    sound.playClick();
}
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="quiz-qtitle">${q.title}</div><div class="quiz-qtext">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <div class="quiz-guide-row">
            <button type="button" class="quiz-guide-btn" data-qi="${qi}" onclick="runQuizGuide(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
            <div class="quiz-guide-box" id="qguide-${qi}"></div>
        </div>
        <div class="quiz-opts">${q.opts.map((opt, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${opt}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    oi === q.ans ? sound.playSuccess() : sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解タコ！</strong>' : '❌ <strong>不正解タコ！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; lightCube(6); updateProgress(); } }
}
function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateProgress();
    LegoUI.mountPasscodeBox('passcode-slot', 'RGBと2進数の2形態シフトと明度UD改善を完全解明タコ', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 }, { icon: '👑', label: '全問完全解明', earned: qCnt === 6 }]
    });
}

drawTitle();
renderShiftLab();
updateUd();
renderS2Checks();
renderS3();
prepareQuiz();
renderQuiz();
updateProgress();
