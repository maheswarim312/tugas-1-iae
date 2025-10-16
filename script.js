const apiKey = "8b64d75ac77a47c6922ab30f6cd23e44";
let currentCategory = "general";
let displayedArticles = [];

function displayCurrentDate() {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const today = new Date().toLocaleDateString("id-ID", options);
  document.getElementById("current-date").textContent = today;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return "Baru saja";
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function truncateText(text, maxLength) {
  if (!text) return "Tidak ada deskripsi";
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
}

function changeCategory(event, category) {
  event.preventDefault();
  currentCategory = category;

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.remove("active");
  });
  event.target.classList.add("active");

  displayNews();
}

// Ganti seluruh fungsi displayNews dengan yang ini
async function displayNews(searchQuery = "") {
  try {
    document.getElementById("hero-section").innerHTML =
      '<div class="loading">Memuat berita...</div>';
    document.getElementById("main-articles").innerHTML = "";
    document.getElementById("sidebar-articles").innerHTML = "";

    let apiUrl;
    if (searchQuery) {
      apiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
        searchQuery
      )}&language=en&sortBy=publishedAt&apiKey=${apiKey}`;
    } else {
      apiUrl = `https://newsapi.org/v2/top-headlines?country=us&category=${currentCategory}&apiKey=${apiKey}`;
    }

    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const data = await response.json();

    // Simpan artikel yang sudah difilter ke array global kita
    displayedArticles = data.articles.filter(
      (article) =>
        article.urlToImage &&
        article.title !== "[Removed]" &&
        article.description
    );

    if (displayedArticles.length === 0) {
      document.getElementById("hero-section").innerHTML =
        '<div class="loading">Tidak ada berita tersedia.</div>';
      return;
    }

    // Hero Article (indeks 0)
    const hero = displayedArticles[0];
    const heroImageSrc = hero.urlToImage;
    document.getElementById("hero-section").innerHTML = `
        <div class="hero-article" onclick="showNewsDetail(0)"> 
            <img src="${heroImageSrc}" alt="${hero.title}" class="hero-image">

            <button class="bookmark-btn" data-index="0" onclick="toggleBookmark(event, 0)">
            <svg viewBox="0 0 24 24"><path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z"></path></svg>
        </button>

            <div class="hero-content">
                <div class="hero-category">${hero.source.name}</div>
                <h1 class="hero-title">${hero.title}</h1>
                <p class="hero-excerpt">${truncateText(
                  hero.description,
                  150
                )}</p>
                <div class="hero-meta">${formatDate(hero.publishedAt)}</div>
            </div>
        </div>
    `;

    // Main Articles (indeks 1 sampai 4)
    const mainArticles = displayedArticles.slice(1, 5);
    mainArticles.forEach((article, index) => {
      const articleImageSrc = article.urlToImage;
      // Indeks asli di array 'displayedArticles' adalah index + 1
      const originalIndex = index + 1;
      document.getElementById("main-articles").innerHTML += `
        <article class="article-card" onclick="showNewsDetail(${originalIndex})">
            <img src="${articleImageSrc}" alt="${
        article.title
      }" class="article-image">
      <button class="bookmark-btn" data-index="${originalIndex}" onclick="toggleBookmark(event, ${originalIndex})">
                <svg viewBox="0 0 24 24"><path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z"></path></svg>
            </button>
            <div class="article-category">${article.source.name}</div>
            <h2 class="article-title">${article.title}</h2>
            <p class="article-excerpt">${truncateText(
              article.description,
              150
            )}</p>
            <div class="article-meta">${formatDate(article.publishedAt)}</div>
        </article>
      `;
    });

    // Sidebar Articles (indeks 5 sampai 11)
    const sidebarArticles = displayedArticles.slice(5, 12);
    sidebarArticles.forEach((article, index) => {
      // Indeks asli di array 'displayedArticles' adalah index + 5
      const originalIndex = index + 5;
      document.getElementById("sidebar-articles").innerHTML += `
        <article class="sidebar-article" onclick="showNewsDetail(${originalIndex})">
        
            <h3 class="sidebar-title">${truncateText(article.title, 90)}</h3>
            <div class="sidebar-meta">${article.source.name} · ${formatDate(
        article.publishedAt
      )}</div>
      <button class="bookmark-btn" data-index="${originalIndex}" onclick="toggleBookmark(event, ${originalIndex})">
                <svg viewBox="0 0 24 24"><path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z"></path></svg>
            </button>
        </article>
      `;
    });

    updateBookmarkUI();
  } catch (error) {
    console.error("Error:", error);
    document.getElementById("hero-section").innerHTML =
      '<div class="loading">Gagal memuat berita.</div>';
  }
}

// Ganti fungsi showNewsDetail dengan yang ini
function showNewsDetail(articleIndex) {
  // Ambil objek artikel dari array menggunakan indeksnya
  const article = displayedArticles[articleIndex];
  
  // Create modal HTML
  const modalHTML = `
    <div id="news-detail-modal" class="news-modal" onclick="closeNewsDetail(event)">
      <div class="news-modal-content" onclick="event.stopPropagation()">
        <div class="news-modal-header">
          <button class="news-modal-close" onclick="closeNewsDetail()">&times;</button>
        </div>
        <div class="news-modal-body">
          <img src="${article.urlToImage}" class="news-modal-image" alt="${article.title}">
          <div class="news-modal-info">
            <div class="news-modal-category">${article.source.name}</div>
            <h1 class="news-modal-title">${article.title}</h1>
            <div class="news-modal-meta">${formatDate(article.publishedAt)}</div>
            <p class="news-modal-description">${article.description || 'Tidak ada deskripsi tersedia.'}</p>
            <div class="news-modal-actions">
              <button class="btn-read-more" onclick="window.open('${article.url}', '_blank')">
                Baca Selengkapnya di Sumber Asli
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  document.body.style.overflow = 'hidden';
}

function closeNewsDetail(event) {
  if (event && event.target !== event.currentTarget) return;

  const modal = document.getElementById("news-detail-modal");
  if (modal) {
    modal.remove();
    document.body.style.overflow = "auto";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  displayCurrentDate();
  displayNews();
  displayWeather();

  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      const query = this.value.trim();
      if (query) {
        // Redirect ke halaman cari dengan query parameter
        window.location.href = `cari.html?q=${encodeURIComponent(query)}`;
      }
    }
  });
});

// Tambahkan di script.js kamu

// Weather API Configuration
const weatherApiKey = "1f5809c3da4d4cc87b72b3876f08dba1";
const weatherCity = "Bandung";

// Function untuk fetch dan display weather
async function displayWeather() {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${weatherCity}&units=metric&lang=id&appid=${weatherApiKey}`
    );

    if (!response.ok) throw new Error("Weather data not available");

    const data = await response.json();

    const weatherHTML = `
      <div class="weather-widget">
        <div class="weather-icon">
          <img src="https://openweathermap.org/img/wn/${
            data.weather[0].icon
          }@2x.png" 
               alt="${data.weather[0].description}">
        </div>
        <div class="weather-info">
          <div class="weather-temp">${Math.round(data.main.temp)}°C</div>
          <div class="weather-desc">${data.weather[0].description}</div>
          <div class="weather-location">${data.name}</div>
        </div>
        <div class="weather-details">
          <div class="weather-detail">
            <span>💧</span> ${data.main.humidity}%
          </div>
          <div class="weather-detail">
            <span>💨</span> ${data.wind.speed} m/s
          </div>
        </div>
      </div>
    `;

    document.getElementById("weather-container").innerHTML = weatherHTML;
  } catch (error) {
    console.error("Error fetching weather:", error);
    document.getElementById("weather-container").innerHTML =
      '<div class="weather-error">Cuaca tidak tersedia</div>';
  }
}

// Update weather setiap 30 menit
setInterval(displayWeather, 1800000);


function toggleBookmark(event, articleIndex) {
  event.stopPropagation(); // Mencegah modal berita terbuka saat tombol bookmark diklik

  // 1. Ambil data berita yang tersimpan dari LocalStorage
  let savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];
  
  // 2. Ambil artikel yang akan di-bookmark dari array utama
  const articleToSave = displayedArticles[articleIndex];

  // 3. Cek apakah artikel sudah ada di dalam daftar tersimpan
  const existingIndex = savedNews.findIndex(news => news.url === articleToSave.url);

  if (existingIndex > -1) {
    // Jika sudah ada, hapus dari array
    savedNews.splice(existingIndex, 1);
    console.log('Berita dihapus dari daftar.');
  } else {
    // Jika belum ada, tambahkan ke array
    savedNews.push(articleToSave);
    console.log('Berita disimpan.');
  }

  // 4. Simpan kembali array yang sudah diperbarui ke LocalStorage
  localStorage.setItem('savedNews', JSON.stringify(savedNews));

  // 5. Perbarui tampilan UI
  updateBookmarkUI();
}

function updateBookmarkUI() {
    let savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];
    
    // Cari semua tombol bookmark yang ada di halaman
    const bookmarkButtons = document.querySelectorAll('.bookmark-btn');

    bookmarkButtons.forEach(button => {
        const articleIndex = parseInt(button.dataset.index);
        const article = displayedArticles[articleIndex];
        
        // Cek apakah artikel ini ada di daftar yang disimpan
        const isSaved = savedNews.some(news => news.url === article.url);

        if (isSaved) {
            button.classList.add('saved');
        } else {
            button.classList.remove('saved');
        }
    });
}

// Fungsi untuk extract query parameter dari URL
function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Fungsi untuk set kategori dari halaman lain
function setCategory(category) {
  currentCategory = category;
  displayNews();
}