const categories = ['Electro', 'Jazz', 'Classical', 'Rock', 'Ambient'];

function initApp() {
    const container = document.getElementById('square-music-container');
    if (!container) return;

    categories.forEach(cat => {
        // 创建分类标题
        const sectionTitle = document.createElement('h2');
        sectionTitle.className = 'section-title';
        sectionTitle.innerText = `${cat.toUpperCase()}_SECTOR`;
        container.appendChild(sectionTitle);

        const grid = document.createElement('div');
        grid.className = 'music-grid';

        // 每个分类生成 50 首歌
        for (let i = 1; i <= 50; i++) {
            const trackId = `${cat.toLowerCase()}_${i}`;
            const imgUrl = `https://picsum.photos/seed/${trackId}/300`; // 专辑图片地址

            const card = document.createElement('div');
            card.className = 'music-card';
            card.innerHTML = `
                <img src="${imgUrl}" alt="${trackId}">
                <div class="card-info">
                    <p class="track-name">${cat}_SYS_${i}</p>
                </div>
            `;

            // 点击跳转并携带图片 URL 和歌曲 ID
            card.onclick = () => {
                window.location.href = `play.html?id=${trackId}&img=${encodeURIComponent(imgUrl)}`;
            };
            grid.appendChild(card);
        }
        container.appendChild(grid);
    });
}

window.onload = initApp;