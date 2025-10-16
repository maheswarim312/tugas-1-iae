// tersimpan.js

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('saved-articles-container');
    const savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];

    if (savedNews.length === 0) {
        container.innerHTML = '<p class="col-12">Anda belum menyimpan berita apapun.</p>';
        return;
    }

    let articlesHTML = '';
    savedNews.forEach(article => {
        articlesHTML += `
            <div class="col-md-6 col-lg-4 mb-4">
                <article class="article-card h-100">
                    <img src="${article.urlToImage}" alt="${article.title}" class="article-image">
                    <div class="p-3">
                        <div class="article-category">${article.source.name}</div>
                        <h2 class="article-title">${article.title}</h2>
                        <a href="${article.url}" target="_blank" class="btn btn-primary mt-3">Baca Selengkapnya</a>
                    </div>
                </article>
            </div>
        `;
    });

    container.innerHTML = articlesHTML;
});