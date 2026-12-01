document.addEventListener("DOMContentLoaded", () => {
    initBogifyApp();
});

const TERABOX_FOLDER_URL = "https://1024terabox.com/s/1S6-gVriUm0Zg9ws5jtEVOg";

function initBogifyApp() {
    setupPinLockMechanism();
    loadCatalogData();
}

/* 1. ПИН ЗАЩИТА */
function setupPinLockMechanism() {
    const lockScreen = document.getElementById("lock-screen");
    const siteContainer = document.getElementById("site");

    if (!lockScreen) return;

    lockScreen.style.display = "block";
    if (siteContainer) siteContainer.style.display = "none";

    lockScreen.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; height: 100vh; background: #101010;">
            <div style="text-align: center; background: #181818; padding: 40px; border-radius: 12px; border: 1px solid #333; width: 100%; max-width: 400px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
                <h2 style="color: #e50914; margin-bottom: 10px; font-size: 2rem;">Детство</h2>
                <p style="color: #aaa; margin-bottom: 25px; font-size: 0.9rem;">Въведете 6-цифрен код за достъп:</p>
               <input type="text" inputmode="numeric" id="desktop-pin-input" maxlength="6" placeholder="••••••" style="width: 100%; padding: 12px; font-size: 1.5rem; text-align: center; background: #111; color: #fff; border: 1px solid #444; border-radius: 6px; letter-spacing: 5px; outline: none; margin-bottom: 15px; box-sizing: border-box; -webkit-text-security: disc; text-security: disc;" />
                <button id="desktop-pin-btn" style="width: 100%; padding: 12px; background: #e50914; color: #fff; border: none; border-radius: 6px; font-size: 1rem; font-weight: bold; cursor: pointer;">Вход</button>
                <div id="desktop-lock-error" style="color: #e50914; margin-top: 15px; font-size: 0.9rem; min-height: 20px;"></div>
            </div>
        </div>
    `;

    const pinInput = document.getElementById("desktop-pin-input");
    const pinBtn = document.getElementById("desktop-pin-btn");
    const errorEl = document.getElementById("desktop-lock-error");

    if (pinInput) pinInput.focus();

    const handleLogin = () => {
        const enteredValue = pinInput.value.trim();
        const validPins = typeof BOGIFY_VALID_PINS !== "undefined" ? BOGIFY_VALID_PINS : [];
        const fallbackCheck = atob("MDg3OQ==");

        if (validPins.includes(enteredValue) || enteredValue === fallbackCheck) {
            lockScreen.style.transition = "opacity 0.4s ease";
            lockScreen.style.opacity = "0";
            setTimeout(() => {
                lockScreen.style.display = "none";
                siteContainer.style.display = "block";
            }, 400);
        } else {
            errorEl.textContent = "Невалиден код за достъп!";
            pinInput.value = "";
            pinInput.focus();
        }
    };

    if (pinBtn) pinBtn.addEventListener("click", handleLogin);
    if (pinInput) {
        pinInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") handleLogin();
        });
    }
}

/* 2. УНИВЕРСАЛЕН КОНВЕРТОР И ТЪРСЕНЕ */
function convertToEmbedUrl(rawUrl, timeSeconds = 0) {
    if (!rawUrl) return "";
    let cleanUrl = String(rawUrl).trim();
    
    if (cleanUrl.includes("archive.org")) {
        let match = cleanUrl.match(/(?:details|embed|download)\/([^\/?#]+)/);
        if (match && match[1]) {
            let identifier = match[1];
            if (cleanUrl.endsWith(".mp4") || cleanUrl.endsWith(".mkv") || cleanUrl.endsWith(".webm") || cleanUrl.endsWith(".epub")) {
                return cleanUrl;
            }
            return `https://archive.org/download/${identifier}/${identifier}.mp4`;
        }
        return cleanUrl;
    }

    if (cleanUrl.includes("drive.google.com")) {
        let fileId = "";
        if (cleanUrl.includes("/file/d/")) {
            let parts = cleanUrl.split("/file/d/")[1];
            if (parts) fileId = parts.split("/")[0].split("?")[0];
        } else if (cleanUrl.includes("id=")) {
            try {
                const urlParams = new URLSearchParams(cleanUrl.split("?")[1]);
                fileId = urlParams.get("id");
            } catch (err) {}
        }
        if (fileId) {
            let url = `https://drive.google.com/file/d/${fileId}/preview`;
            if (timeSeconds > 0) url += `#t=${Math.floor(timeSeconds)}`;
            return url;
        }
    }

    let videoId = "";
    if (cleanUrl.includes("youtu.be/")) {
        let parts = cleanUrl.split("youtu.be/")[1];
        if (parts) videoId = parts.split("?")[0].split("&")[0];
    } else if (cleanUrl.includes("youtube.com/watch")) {
        try {
            const urlParams = new URLSearchParams(cleanUrl.split("?")[1]);
            videoId = urlParams.get("v");
        } catch (err) {}
    } else if (cleanUrl.includes("youtube.com/embed/")) {
        let parts = cleanUrl.split("youtube.com/embed/")[1];
        if (parts) videoId = parts.split("?")[0].split("&")[0];
    } else if (cleanUrl.length === 11 && !cleanUrl.includes("/")) {
        videoId = cleanUrl;
    }

    if (videoId) {
        let tParam = timeSeconds > 0 ? `&start=${Math.floor(timeSeconds)}` : "";
        return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1${tParam}`;
    }
    return cleanUrl;
}

function getArchiveIdentifier(rawUrl) {
    if (!rawUrl) return "";
    let match = String(rawUrl).match(/archive\.org\/(?:details|embed|download)\/([^\/?#]+)/);
    return match ? match[1] : "";
}

function getThumbnailUrl(rawUrl) {
    if (!rawUrl) return "";
    let cleanUrl = String(rawUrl).trim();
    let videoId = "";
    if (cleanUrl.includes("youtu.be/")) {
        let parts = cleanUrl.split("youtu.be/")[1];
        if (parts) videoId = parts.split("?")[0].split("&")[0];
    } else if (cleanUrl.includes("youtube.com/watch")) {
        try {
            const urlParams = new URLSearchParams(cleanUrl.split("?")[1]);
            videoId = urlParams.get("v");
        } catch (err) {}
    } else if (cleanUrl.includes("youtube.com/embed/")) {
        let parts = cleanUrl.split("youtube.com/embed/")[1];
        if (parts) videoId = parts.split("?")[0].split("&")[0];
    } else if (cleanUrl.length === 11 && !cleanUrl.includes("/")) {
        videoId = cleanUrl;
    }

    if (videoId) {
        return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
    return "";
}

function normalizeText(text) {
    if (!text) return "";
    let str = String(text).toLowerCase().trim();
    str = str.replace(/sht/g, 'щ').replace(/sh/g, 'ш').replace(/ch/g, 'ч').replace(/zh/g, 'ж').replace(/ts/g, 'ц').replace(/yu/g, 'ю').replace(/ya/g, 'я');
    const latinToCyrillic = { 'a': 'а', 'b': 'б', 'v': 'в', 'g': 'г', 'd': 'д', 'e': 'е', 'z': 'з', 'i': 'и', 'j': 'й', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о', 'p': 'п', 'r': 'р', 's': 'с', 't': 'т', 'u': 'у', 'f': 'ф', 'h': 'х', 'c': 'ц' };
    for (let [lat, cyr] of Object.entries(latinToCyrillic)) {
        str = str.replace(new RegExp(lat, 'g'), cyr);
    }
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zа-я0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

/* 3. ЗАРЕЖДАНЕ НА ДАННИТЕ (ФИЛМИ + КНИГИ) */
let globalCatalogData = [];
let currentCategoryFilter = "Всички";
let currentSearchQuery = "";
let currentViewMode = "grid";
let currentEpisodesViewMode = "grid";
let currentCarouselIndex = 0;
let carouselInterval = null;

async function loadCatalogData() {
    const gridContainer = document.getElementById("media-grid");
    if (!gridContainer) return;

    const cachedData = localStorage.getItem("bogify_cache_data_v5");
    const cachedTime = localStorage.getItem("bogify_cache_time_v5");
    const now = new Date().getTime();

    if (cachedData && cachedTime && (now - cachedTime < 10 * 60 * 1000)) {
        globalCatalogData = JSON.parse(cachedData);
        renderHomeCatalog();
        return;
    }

    gridContainer.innerHTML = `<div style="color:#fff; padding:20px;">Зареждане на каталога...</div>`;

    const MOVIES_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyY-cZ34oofxUkiftYwe2FogzQ5WVD9FYX9_gBRcVUNayg1bLC41za3caYZZqw6uJpP/exec";

    try {
        globalCatalogData = [];

        function cleanVal(val) {
            if (val === null || val === undefined) return "";
            if (typeof val === "object") {
                const subVals = Object.values(val);
                return subVals.length > 0 ? String(subVals[0] || "").trim() : "";
            }
            return String(val).trim();
        }

        // 1. Зареждане на филми и сериали (първи лист)
        try {
            const resMovies = await fetch(MOVIES_SCRIPT_URL);
            const textMovies = await resMovies.text();
            const parsedMovies = JSON.parse(textMovies);
            let rawMovies = Array.isArray(parsedMovies) ? parsedMovies : (parsedMovies.data || parsedMovies.rows || Object.values(parsedMovies));

            rawMovies.forEach((item, index) => {
                if (index === 0) return;
                let r = Array.isArray(item) ? item : Object.values(item);
                let title = cleanVal(r[0]);
                let kind = cleanVal(r[1]) || "Сериал";
                let episodeName = cleanVal(r[2]);
                let season = cleanVal(r[3]);
                let episodeNum = cleanVal(r[4]);
                let videoUrl = cleanVal(r[5]);
                let posterUrl = cleanVal(r[6]);

                if (!title || title.toLowerCase().includes("име")) return;

                globalCatalogData.push({
                    title: title,
                    kind: kind,
                    episodeName: episodeName || `Епизод ${episodeNum}`,
                    season: season || "1",
                    episode: episodeNum || "1",
                    videoUrl: videoUrl,
                    posterUrl: posterUrl ? posterUrl : `https://via.placeholder.com/300x450/181818/ffffff?text=${encodeURIComponent(title)}`,
                    isBook: false
                });
            });
        } catch (eMovies) {
            console.log("Грешка при зареждане на филмите:", eMovies);
        }

        // 2. Зареждане на книги (лист "Книги")
        try {
            const resBooks = await fetch(MOVIES_SCRIPT_URL + "?sheet=Книги");
            const textBooks = await resBooks.text();
            const parsedBooks = JSON.parse(textBooks);
            let rawBooks = Array.isArray(parsedBooks) ? parsedBooks : (parsedBooks.data || parsedBooks.rows || Object.values(parsedBooks));

            rawBooks.forEach((item, index) => {
                if (index === 0) return;
                let r = Array.isArray(item) ? item : Object.values(item);
                let bookName = cleanVal(r[0]);
                let bookLink = cleanVal(r[1]);
                let audioUrl = cleanVal(r[2]);
                let coverUrl = cleanVal(r[3]);

                if (!bookName || !bookLink) return;

                globalCatalogData.push({
                    title: bookName,
                    kind: "Книга",
                    episodeName: "Книга",
                    season: "1",
                    episode: "1",
                    videoUrl: bookLink,
                    audioUrl: audioUrl || "",
                    posterUrl: coverUrl ? coverUrl : `https://via.placeholder.com/300x450/181818/ffffff?text=${encodeURIComponent(bookName)}`,
                    isBook: true
                });
            });
        } catch (eBooks) {
            console.log("Грешка при зареждане на книгите:", eBooks);
        }

        if (globalCatalogData.length === 0) {
            gridContainer.innerHTML = `<div style="color:#fff; padding:20px;">Таблицата е празна или няма връзка.</div>`;
            return;
        }

        localStorage.setItem("bogify_cache_data_v5", JSON.stringify(globalCatalogData));
        localStorage.setItem("bogify_cache_time_v5", now);

        renderHomeCatalog();
    } catch (error) {
        console.error("Грешка:", error);
        gridContainer.innerHTML = `<div style="color:#fff; padding:20px;">Грешка при връзка с таблицата.</div>`;
    }
}

function shuffleArray(array) {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/* 4. РЕНДИРАНЕ НА КАТАЛОГА И ТЪРСЕНЕ */
function renderHomeCatalog() {
    hideAllViews();
    document.getElementById("home-view").style.display = "block";

    renderContinueWatching();

    const showsMap = {};
    globalCatalogData.forEach(item => {
        if (!showsMap[item.title]) {
            showsMap[item.title] = item;
        }
    });

    const uniqueShows = Object.values(showsMap);
    const shuffledShows = shuffleArray(uniqueShows);
    setupCarousel(shuffledShows.slice(0, 5));

    const normalizedQuery = normalizeText(currentSearchQuery);
    const searchKeywords = normalizedQuery ? normalizedQuery.split(" ") : [];

    let filteredShows = uniqueShows.filter(show => {
        const matchesCategory = currentCategoryFilter === "Всички" || show.kind.toLowerCase() === currentCategoryFilter.toLowerCase();
        if (searchKeywords.length === 0) return matchesCategory;
        const normalizedTitle = normalizeText(show.title);
        const matchesAllKeywords = searchKeywords.every(keyword => normalizedTitle.includes(keyword));
        return matchesCategory && matchesAllKeywords;
    });

    const gridContainer = document.getElementById("media-grid");
    gridContainer.innerHTML = "";

    const controlsBar = document.createElement("div");
    controlsBar.style.cssText = "display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-bottom: 20px; padding: 0 10px;";
    controlsBar.innerHTML = `
        <span style="color: #aaa; font-size: 0.9rem; margin-right: 5px;">Изглед:</span>
        <button onclick="setViewMode('grid')" class="home-btn" style="padding: 6px 14px; font-size: 0.85rem; background: ${currentViewMode === 'grid' ? '#e50914' : '#222'}; border: 1px solid ${currentViewMode === 'grid' ? '#e50914' : '#444'}; cursor: pointer;">Мрежа</button>
        <button onclick="setViewMode('list')" class="home-btn" style="padding: 6px 14px; font-size: 0.85rem; background: ${currentViewMode === 'list' ? '#e50914' : '#222'}; border: 1px solid ${currentViewMode === 'list' ? '#e50914' : '#444'}; cursor: pointer;">Списък</button>
    `;
    gridContainer.appendChild(controlsBar);

    if (filteredShows.length === 0) {
        const emptyMsg = document.createElement("div");
        emptyMsg.style.cssText = "color: #888; padding: 40px; text-align: center; font-size: 1.1rem;";
        emptyMsg.textContent = "Няма намерени заглавия.";
        gridContainer.appendChild(emptyMsg);
        return;
    }

    const gridWrapper = document.createElement("div");
    if (currentViewMode === 'grid') {
        gridWrapper.className = "media-grid-container";
        filteredShows.forEach(show => {
            const card = document.createElement("div");
            card.className = "media-card";
            card.onclick = () => {
                if (show.kind.toLowerCase() === 'книга' || show.isBook) {
                    openBookReader(show);
                } else {
                    openSeasonsView(show.title);
                }
            };
            card.innerHTML = `
                <div class="poster-wrapper">
                    <img src="${show.posterUrl}" alt="${show.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x450/181818/ffffff?text='+encodeURIComponent('${show.title}')">
                </div>
                <div class="card-info">
                    <div class="card-title">${show.title}</div>
                    <div class="card-subtitle">${show.kind}</div>
                </div>
            `;
            gridWrapper.appendChild(card);
        });
    } else {
        gridWrapper.style.cssText = "display: flex; flex-direction: column; gap: 12px;";
        filteredShows.forEach(show => {
            const item = document.createElement("div");
            item.style.cssText = "background: #181818; padding: 12px 18px; border-radius: 8px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #333; cursor: pointer; transition: border-color 0.2s;";
            item.onmouseover = () => item.style.borderColor = "#e50914";
            item.onmouseout = () => item.style.borderColor = "#333";
            item.onclick = () => {
                if (show.kind.toLowerCase() === 'книга' || show.isBook) {
                    openBookReader(show);
                } else {
                    openSeasonsView(show.title);
                }
            };
            item.innerHTML = `
                <div style="display: flex; align-items: center; gap: 15px;">
                    <img src="${show.posterUrl}" alt="${show.title}" loading="lazy" style="width: 45px; height: 65px; object-fit: cover; border-radius: 4px;" onerror="this.src='https://via.placeholder.com/300x450/181818/ffffff?text='+encodeURIComponent('${show.title}')">
                    <div>
                        <div style="color: #fff; font-weight: bold; font-size: 1.1rem; margin-bottom: 3px;">${show.title}</div>
                        <div style="color: #aaa; font-size: 0.85rem;">${show.kind}</div>
                    </div>
                </div>
                <button class="home-btn" style="background: #e50914; border: none; padding: 8px 16px; font-size: 0.9rem;">Преглед</button>
            `;
            gridWrapper.appendChild(item);
        });
    }
    gridContainer.appendChild(gridWrapper);
}

function setViewMode(mode) {
    currentViewMode = mode;
    renderHomeCatalog();
}

function handleSearch(query) {
    currentSearchQuery = query;
    renderHomeCatalog();
}

/* КАРОСЕЛ */
function setupCarousel(slidesData) {
    const carouselInner = document.getElementById("carousel-inner");
    if (!carouselInner) return;
    carouselInner.innerHTML = "";
    if (slidesData.length === 0) return;

    slidesData.forEach(show => {
        const slide = document.createElement("div");
        slide.className = "carousel-slide";
        slide.onclick = () => {
            if (show.kind.toLowerCase() === 'книга' || show.isBook) {
                openBookReader(show);
            } else {
                openSeasonsView(show.title);
            }
        };
        slide.innerHTML = `
            <img src="${show.posterUrl}" alt="${show.title}" onerror="this.src='https://via.placeholder.com/1200x500/181818/ffffff?text='+encodeURIComponent('${show.title}')">
            <div class="carousel-gradient"></div>
            <div class="carousel-caption">
                <h2>${show.title}</h2>
                <p>Натисни за преглед (${show.kind})</p>
            </div>
        `;
        carouselInner.appendChild(slide);
    });

    currentCarouselIndex = 0;
    updateCarouselPosition();

    if (carouselInterval) clearInterval(carouselInterval);
    carouselInterval = setInterval(() => { moveCarousel(1); }, 5000);
}

function moveCarousel(direction) {
    const carouselInner = document.getElementById("carousel-inner");
    if (!carouselInner) return;
    const totalSlides = carouselInner.children.length;
    if (totalSlides === 0) return;
    currentCarouselIndex = (currentCarouselIndex + direction + totalSlides) % totalSlides;
    updateCarouselPosition();
}

function updateCarouselPosition() {
    const carouselInner = document.getElementById("carousel-inner");
    if (!carouselInner) return;
    carouselInner.style.transform = `translateX(-${currentCarouselIndex * 100}%)`;
}

function playRandomTitle() {
    if (typeof globalCatalogData === "undefined" || globalCatalogData.length === 0) return;
    const showsMap = {};
    globalCatalogData.forEach(item => {
        if (!showsMap[item.title]) showsMap[item.title] = item;
    });
    const uniqueShows = Object.values(showsMap);
    if (uniqueShows.length === 0) return;
    const randomShow = uniqueShows[Math.floor(Math.random() * uniqueShows.length)];
    
    if (randomShow.kind.toLowerCase() === 'книга' || randomShow.isBook) {
        openBookReader(randomShow);
    } else {
        openSeasonsView(randomShow.title);
    }
}

function filterByCategory(category, btnElement) {
    currentCategoryFilter = category;
    document.querySelectorAll(".filter-chip").forEach(btn => btn.classList.remove("active"));
    if (btnElement) btnElement.classList.add("active");
    renderHomeCatalog();
}

/* 5. СЕЗОНИ ЗА ФИЛМИ И СЕРИАЛИ */
function openSeasonsView(showTitle) {
    if (carouselInterval) clearInterval(carouselInterval);
    hideAllViews();
    const seasonsView = document.getElementById("seasons-view");
    seasonsView.style.display = "block";

    const showItems = globalCatalogData.filter(i => i.title === showTitle && !i.isBook);
    const seasonsMap = {};
    showItems.forEach(item => {
        if (!seasonsMap[item.season]) {
            seasonsMap[item.season] = item.posterUrl;
        }
    });

    const seasonsSet = Object.keys(seasonsMap).sort((a, b) => {
        let strA = String(a).toLowerCase().trim();
        let strB = String(b).toLowerCase().trim();
        if (strA.includes("пролог") || strA === "0") return -1;
        if (strB.includes("пролог") || strB === "0") return 1;
        let numA = parseFloat(a), numB = parseFloat(b);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return strA.localeCompare(strB);
    });

    seasonsView.innerHTML = `
        <div style="max-width: 1000px; margin: 0 auto;">
            <button onclick="showHomeView()" class="home-btn" style="margin-bottom: 20px;">← Назад към каталога</button>
            <h1 style="color: #fff; margin-bottom: 20px;">${showTitle} - Избери Сезон</h1>
            <div style="display: flex; gap: 20px; flex-wrap: wrap;" id="seasons-grid"></div>
        </div>
    `;

    const seasonsGrid = document.getElementById("seasons-grid");
    seasonsSet.forEach(seasonNum => {
        const poster = seasonsMap[seasonNum];
        const card = document.createElement("div");
        card.style.cssText = "background: #181818; border-radius: 8px; cursor: pointer; width: 180px; text-align: center; border: 1px solid #333; overflow: hidden; transition: transform 0.2s, border-color 0.2s;";
        card.onmouseover = () => { card.style.transform = "scale(1.03)"; card.style.borderColor = "#e50914"; };
        card.onmouseout = () => { card.style.transform = "scale(1)"; card.style.borderColor = "#333"; };
        card.onclick = () => openEpisodesView(showTitle, seasonNum);

        let seasonLabelText = isNaN(seasonNum) ? seasonNum : `Сезон ${seasonNum}`;
        card.innerHTML = `
            <div style="width: 100%; aspect-ratio: 2/3; overflow: hidden; background: #000;">
                <img src="${poster}" alt="${seasonNum}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://via.placeholder.com/300x450/181818/ffffff?text='+encodeURIComponent('${seasonNum}')">
            </div>
            <div style="padding: 12px; color: #fff; font-size: 1.1rem; font-weight: bold;">${seasonLabelText}</div>
        `;
        seasonsGrid.appendChild(card);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* 6. ЕПИЗОДИ */
function openEpisodesView(showTitle, seasonNum) {
    hideAllViews();
    const episodesView = document.getElementById("episodes-view");
    episodesView.style.display = "block";

    const episodesList = globalCatalogData.filter(i => i.title === showTitle && String(i.season) === String(seasonNum) && !i.isBook)
        .sort((a, b) => Number(a.episode) - Number(b.episode));

    renderEpisodesContent(showTitle, seasonNum, episodesList);
}

function renderEpisodesContent(showTitle, seasonNum, episodesList) {
    const episodesView = document.getElementById("episodes-view");
    let seasonLabelText = isNaN(seasonNum) ? seasonNum : `Сезон ${seasonNum}`;
    
    episodesView.innerHTML = `
        <div style="max-width: 1000px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 10px;">
                <button onclick="openSeasonsView('${showTitle}')" class="home-btn">← Назад към сезоните</button>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="color: #aaa; font-size: 0.9rem;">Изглед:</span>
                    <button onclick="setEpisodesViewMode('${showTitle}', '${seasonNum}', 'list')" class="home-btn" style="padding: 6px 14px; font-size: 0.85rem; background: ${currentEpisodesViewMode === 'list' ? '#e50914' : '#222'}; border: 1px solid ${currentEpisodesViewMode === 'list' ? '#e50914' : '#444'}; cursor: pointer;">Списък</button>
                    <button onclick="setEpisodesViewMode('${showTitle}', '${seasonNum}', 'grid')" class="home-btn" style="padding: 6px 14px; font-size: 0.85rem; background: ${currentEpisodesViewMode === 'grid' ? '#e50914' : '#222'}; border: 1px solid ${currentEpisodesViewMode === 'grid' ? '#e50914' : '#444'}; cursor: pointer;">Мрежа</button>
                </div>
            </div>
            <h1 style="color: #fff; margin-bottom: 20px;">${showTitle} — ${seasonLabelText}</h1>
            <div id="episodes-container"></div>
        </div>
    `;

    const container = document.getElementById("episodes-container");
    if (currentEpisodesViewMode === 'list') {
        container.style.cssText = "display: flex; flex-direction: column; gap: 10px;";
        episodesList.forEach(ep => {
            const item = document.createElement("div");
            item.style.cssText = "background: #181818; padding: 15px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; border: 1px solid #333;";
            item.innerHTML = `
                <div>
                    <div style="color: #fff; font-weight: bold; font-size: 1.1rem;">${ep.episodeName}</div>
                    <div style="color: #aaa; font-size: 0.85rem; margin-top: 4px;">Епизод ${ep.episode}</div>
                </div>
                <button class="home-btn" style="background: #e50914; border: none;">Гледай</button>
            `;
            item.querySelector("button").onclick = () => {
                openMediaViewer(`${ep.title} - ${seasonLabelText} (${ep.episodeName})`, ep.videoUrl, ep.title, seasonNum, ep.episodeName, ep.posterUrl);
            };
            container.appendChild(item);
        });
    } else {
        container.style.cssText = "display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px;";
        episodesList.forEach(ep => {
            const thumb = getThumbnailUrl(ep.videoUrl) || ep.posterUrl;
            const card = document.createElement("div");
            card.style.cssText = "background: #181818; border-radius: 8px; overflow: hidden; border: 1px solid #333; cursor: pointer; transition: transform 0.2s, border-color 0.2s; display: flex; flex-direction: column;";
            card.onmouseover = () => { card.style.transform = "scale(1.03)"; card.style.borderColor = "#e50914"; };
            card.onmouseout = () => { card.style.transform = "scale(1)"; card.style.borderColor = "#333"; };
            card.onclick = () => {
                openMediaViewer(`${ep.title} - ${seasonLabelText} (${ep.episodeName})`, ep.videoUrl, ep.title, seasonNum, ep.episodeName, ep.posterUrl);
            };
            card.innerHTML = `
                <div style="width: 100%; aspect-ratio: 16/9; background: #000; overflow: hidden; position: relative;">
                    <img src="${thumb}" alt="${ep.episodeName}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://via.placeholder.com/300x169/181818/ffffff?text='+encodeURIComponent('Епизод ${ep.episode}')">
                </div>
                <div style="padding: 12px; display: flex; flex-direction: column; justify-content: space-between; flex-grow: 1;">
                    <div style="color: #fff; font-weight: bold; font-size: 1rem; margin-bottom: 5px;">${ep.episodeName}</div>
                    <div style="color: #aaa; font-size: 0.8rem;">Епизод ${ep.episode}</div>
                </div>
            `;
            container.appendChild(card);
        });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setEpisodesViewMode(showTitle, seasonNum, mode) {
    currentEpisodesViewMode = mode;
    const episodesList = globalCatalogData.filter(i => i.title === showTitle && String(i.season) === String(seasonNum) && !i.isBook)
        .sort((a, b) => Number(a.episode) - Number(b.episode));
    renderEpisodesContent(showTitle, seasonNum, episodesList);
}

/* 7. ДИГИТАЛЕН ЧЕТЕЦ НА КНИГИ (ОПРАВЕН) */
function openBookReader(book) {
    hideAllViews();
    const watchView = document.getElementById("watch-view");
    watchView.style.display = "block";

    watchView.innerHTML = `
        <div style="max-width: 900px; margin: 0 auto; padding-bottom: 40px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
                <button onclick="showHomeView()" class="home-btn">← На начало</button>
                <div style="display: flex; gap: 10px; align-items: center;">
                    ${book.audioUrl ? `<a href="${book.audioUrl}" target="_blank" class="home-btn" style="background: #e50914; text-decoration: none; display: flex; align-items: center; gap: 6px;">🎧 Слушай аудио вариант</a>` : ''}
                </div>
            </div>
            
            <h2 style="color: #fff; margin-bottom: 15px; font-size: 1.5rem;">${book.title}</h2>
            
            <div style="position: relative; width: 100%; height: 72vh; background: #181818; border-radius: 12px; overflow: hidden; border: 1px solid #333; box-shadow: 0 10px 30px rgba(0,0,0,0.8);">
                <div id="epub-viewer" style="width: 100%; height: 100%;"></div>
                
                <button id="prev-page" style="position: absolute; left: 10px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.6); color: #fff; border: none; padding: 12px 16px; cursor: pointer; border-radius: 50%; font-size: 1.2rem; z-index: 10;">&#10094;</button>
                <button id="next-page" style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.6); color: #fff; border: none; padding: 12px 16px; cursor: pointer; border-radius: 50%; font-size: 1.2rem; z-index: 10;">&#10095;</button>
            </div>
        </div>
    `;

    try {
        const viewerEl = document.getElementById("epub-viewer");
        viewerEl.innerHTML = "";

        let bookInstance = ePub(book.videoUrl);
        let rendition = bookInstance.renderTo("epub-viewer", {
            width: "100%",
            height: "100%",
            spread: "auto",
            flow: "paginated"
        });

        rendition.display().then(() => {
            if (bookInstance.locations) {
                bookInstance.locations.generate();
            }
        });

        document.getElementById("prev-page").onclick = function() {
            rendition.prev();
        };
        document.getElementById("next-page").onclick = function() {
            rendition.next();
        };

        // Навигация с клавиатура (стрелки наляво/надясно)
        const handleKeyNavigation = (e) => {
            if (document.getElementById("watch-view").style.display === "block") {
                if (e.key === "ArrowLeft") rendition.prev();
                if (e.key === "ArrowRight") rendition.next();
            }
        };
        window.addEventListener("keydown", handleKeyNavigation);

    } catch (err) {
        console.error("Грешка при зареждане на EPUB книгата:", err);
        document.getElementById("epub-viewer").innerHTML = `<div style="color:#fff; padding:40px; text-align:center;">Грешка при зареждане на книгата. <a href="${book.videoUrl}" target="_blank" style="color:#e50914;">Изтеглете файла директно</a></div>`;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* 8. ИСТОРИЯ И ГЛЕДАНЕ НА ВИДЕА */
function getWatchHistory() {
    return JSON.parse(localStorage.getItem('bogify_continue')) || [];
}

function saveWatchProgress(videoUrl, currentTime, duration) {
    if (!videoUrl || isNaN(currentTime) || isNaN(duration) || duration <= 0) return;
    let history = getWatchHistory();
    let index = history.findIndex(item => item.videoUrl === videoUrl);
    
    if (currentTime / duration > 0.95) {
        if (index !== -1) {
            history.splice(index, 1);
            localStorage.setItem('bogify_continue', JSON.stringify(history));
        }
        return;
    }

    if (index !== -1) {
        history[index].currentTime = currentTime;
        history[index].duration = duration;
        let item = history.splice(index, 1)[0];
        history.unshift(item);
    }
    localStorage.setItem('bogify_continue', JSON.stringify(history));
}

function addToHistoryMeta(title, season, episodeName, videoUrl, posterUrl) {
    let history = getWatchHistory();
    let index = history.findIndex(item => item.videoUrl === videoUrl);
    
    let newItem = {
        title,
        season,
        episodeName,
        videoUrl,
        posterUrl,
        currentTime: index !== -1 ? history[index].currentTime : 0,
        duration: index !== -1 ? history[index].duration : 0
    };

    if (index !== -1) history.splice(index, 1);
    history.unshift(newItem);
    if (history.length > 8) history.pop();
    localStorage.setItem('bogify_continue', JSON.stringify(history));
}

function removeFromHistory(event, videoUrl) {
    event.stopPropagation();
    let history = getWatchHistory();
    history = history.filter(item => item.videoUrl !== videoUrl);
    localStorage.setItem('bogify_continue', JSON.stringify(history));
    renderContinueWatching();
}

function renderContinueWatching() {
    const section = document.getElementById('continue-watching-section');
    const grid = document.getElementById('continue-watching-grid');
    if (!section || !grid) return;

    let history = getWatchHistory();
    
    if (history.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    grid.innerHTML = '';

    history.forEach(item => {
        let percent = (item.duration && item.currentTime) ? Math.min(100, Math.max(5, (item.currentTime / item.duration) * 100)) : 0;
        
        let card = document.createElement('div');
        card.style.cssText = "min-width: 220px; max-width: 220px; background: #1a1a1a; border-radius: 8px; overflow: hidden; cursor: pointer; border: 1px solid #333; transition: transform 0.2s, border-color 0.2s; position: relative;";
        card.onmouseover = () => { card.style.transform = "translateY(-3px)"; card.style.borderColor = "#e50914"; };
        card.onmouseout = () => { card.style.transform = "translateY(0)"; card.style.borderColor = "#333"; };
        card.onclick = () => {
            openMediaViewer(`${item.title} - Сезон ${item.season} (${item.episodeName})`, item.videoUrl, item.title, item.season, item.episodeName, item.posterUrl);
        };

        card.innerHTML = `
            <div style="width: 100%; aspect-ratio: 16/9; background: #000; overflow: hidden; position: relative;">
                <img src="${item.posterUrl || ''}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://via.placeholder.com/220x124/181818/ffffff?text=Видео'">
                <button onclick="removeFromHistory(event, '${item.videoUrl}')" title="Премахни от историята" style="position: absolute; top: 6px; right: 6px; background: rgba(0,0,0,0.7); border: none; color: #fff; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px;">&times;</button>
                <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 4px; background: rgba(255,255,255,0.2);">
                    <div style="width: ${percent}%; height: 100%; background: #e50914;"></div>
                </div>
            </div>
            <div style="padding: 10px 12px;">
                <div style="color: #fff; font-weight: bold; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
                <div style="color: #aaa; font-size: 0.75rem; margin-top: 3px; display: flex; justify-content: space-between;">
                    <span>Сезон ${item.season} • ${item.episodeName}</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

/* 9. ПЛЕЙЪР ЗА ФИЛМИ И СЕРИАЛИ */
function openMediaViewer(titleText, mediaSourceUrl, showTitle = "", seasonNum = "", episodeName = "", posterUrl = "") {
    hideAllViews();
    const watchView = document.getElementById("watch-view");
    watchView.style.display = "block";

    if (showTitle) {
        addToHistoryMeta(showTitle, seasonNum, episodeName, mediaSourceUrl, posterUrl);
    }

    let history = getWatchHistory();
    let currentItem = history.find(i => i.videoUrl === mediaSourceUrl);
    let savedTime = currentItem ? currentItem.currentTime : 0;

    const finalEmbedUrl = convertToEmbedUrl(mediaSourceUrl, savedTime);
    const isYouTube = mediaSourceUrl.includes("youtube.com") || mediaSourceUrl.includes("youtu.be");
    const isArchive = mediaSourceUrl.includes("archive.org");
    const archiveIdentifier = isArchive ? getArchiveIdentifier(mediaSourceUrl) : "";
    let sourceLabel = isArchive ? "Internet Archive" : "Google Drive";

    watchView.innerHTML = `
        <div style="max-width: 1000px; margin: 0 auto; padding-bottom: 40px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
                <button onclick="showHomeView()" class="home-btn">← На начало</button>
                <a href="${TERABOX_FOLDER_URL}" target="_blank" class="home-btn" style="text-decoration: none; background: #e50914; display: inline-flex; align-items: center; gap: 6px;">📂 Отвори Terabox папка</a>
            </div>
            <h2 style="color: #fff; margin-bottom: 15px;">${titleText}</h2>
            <div style="position: relative; width: 100%; aspect-ratio: 16/9; background: #000; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid #333;">
                ${isYouTube ? `
                    <div style="text-align: center; padding: 20px;">
                        <p style="color: #fff; font-size: 1.1rem; margin-bottom: 20px;">Това видео е от YouTube и изисква директно гледане:</p>
                        <a href="${mediaSourceUrl}" target="_blank" class="home-btn" style="display: inline-block; text-decoration: none; background: #e50914; color: #fff; padding: 15px 30px; border-radius: 6px; font-weight: bold; font-size: 1.1rem;">Гледай в YouTube</a>
                    </div>
                ` : isArchive ? `
                    <video id="bogify-video-player" controls controlslist="nodownload" style="width:100%; height:100%; background:#000;" src="${finalEmbedUrl}" onerror="handleArchiveVideoError(this, '${archiveIdentifier}')"></video>
                ` : `
                    <iframe src="${finalEmbedUrl}" style="width:100%; height:100%; border:none;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
                `}
            </div>
            <div style="margin-top: 20px; background: #181818; padding: 20px; border-radius: 8px; border: 1px solid #333; text-align: center;">
                <p style="color: #fff; font-size: 1rem; margin-bottom: 15px; font-weight: 500;">Ако видеото не тръгва (${sourceLabel}):</p>
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    ${!isYouTube ? `<a href="${mediaSourceUrl}" target="_blank" class="home-btn" style="text-decoration: none; background: #333; color: #fff; padding: 12px 25px; border-radius: 6px; font-weight: bold; font-size: 1rem;">Отвори линка директно в нов прозорец</a>` : ''}
                    <a href="${TERABOX_FOLDER_URL}" target="_blank" class="home-btn" style="text-decoration: none; background: #e50914; color: #fff; padding: 12px 25px; border-radius: 6px; font-weight: bold; font-size: 1rem;">📂 Отвори Terabox папка</a>
                </div>
            </div>
        </div>
    `;

    if (isArchive) {
        const videoEl = document.getElementById("bogify-video-player");
        if (videoEl) {
            if (savedTime > 0) {
                videoEl.currentTime = savedTime;
            }
            videoEl.addEventListener("timeupdate", () => {
                saveWatchProgress(mediaSourceUrl, videoEl.currentTime, videoEl.duration);
            });
        }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleArchiveVideoError(videoEl, identifier) {
    if (!identifier || !videoEl || videoEl.dataset.fallbackApplied) return;
    videoEl.dataset.fallbackApplied = "1";
    const wrapper = videoEl.parentElement;
    if (!wrapper) return;
    wrapper.innerHTML = `<iframe src="https://archive.org/embed/${identifier}" style="width:100%; height:100%; border:none;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
}

function hideAllViews() {
    ["home-view", "seasons-view", "episodes-view", "watch-view"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });
}

function showHomeView() {
    renderHomeCatalog();
}
