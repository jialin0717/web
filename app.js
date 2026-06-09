const categories = ["ELECTRO", "SYNTHWAVE", "PSYCHEDELIC", "METAL", "AMBIENT", "GLITCH", "LO-FI", "PULSE"];

function initApp() {
    const container = document.getElementById('music-grid-container');
    if (!container) return;

    categories.forEach(cat => {
        const row = document.createElement('div');
        row.className = 'category-row';
        row.innerHTML = `<h3 class="category-title">${cat} SECTOR</h3><div class="music-grid" id="row-${cat}"></div>`;
        container.appendChild(row);
        
        const rowInner = document.getElementById(`row-${cat}`);
        for(let i=1; i<=12; i++) {
            const card = document.createElement('div');
            card.className = 'music-card';
            
            // 使用 Picsum 生成随机封面图
            const imgUrl = `https://picsum.photos/seed/${cat}${i}/300/300?grayscale`;
            card.style.backgroundImage = `linear-gradient(transparent, rgba(0,0,0,0.8)), url('${imgUrl}')`;

            const trackName = `${cat}_SYS_${i}`;
            card.innerHTML = `<span class="track-label">${trackName}</span>`;
            
            // 跳转到播放页并传参
            card.onclick = () => {
                const songSrc = `music/${cat.toLowerCase()}_${i}.mp3`;
                window.location.href = `player.html?id=${trackName}&title=${trackName}&cover=${encodeURIComponent(imgUrl)}&src=${encodeURIComponent(songSrc)}`;
            };
            rowInner.appendChild(card);
        }
    });
}

function showPage(pageId) {
    document.querySelectorAll('.sub-page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(pageId);
    if (target) target.classList.add('active');
}

window.onload = initApp;