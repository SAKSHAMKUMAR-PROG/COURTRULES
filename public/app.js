const appState = {
  acts: [],
  sections: [],
  bookmarks: [],
  currentView: "home",
  currentPage: 1,
  searchQuery: "",
  selectedCategory: null,
  currentAct: null,
  currentSection: null,
  userId: null,
  isLoading: false,
  error: null,
};

const API_BASE = "/api";
const PAGE_SIZE = 12;

function renderApp() {
  document.getElementById("root").innerHTML = `
    ${renderHeader()}
    ${renderMain()}
    ${renderFooter()}
  `;
  attachEventListeners();
}

function renderHeader() {
  return `
    <header>
      <div class="header-container">
        <div class="logo">Court Rules India</div>
        <nav>
          <a href="#" onclick="goHome(event)">Home</a>
          <a href="#" onclick="goToView('acts', event)">All Acts</a>
          <a href="#" onclick="goToView('bookmarks', event)">My Bookmarks</a>
        </nav>
      </div>
    </header>
  `;
}

function renderMain() {
  const views = {
    home: renderHome,
    acts: renderActsList,
    "act-detail": renderActDetail,
    search: renderSearchResults,
    "section-detail": renderSectionDetail,
    bookmarks: renderBookmarks,
  };

  const renderView = views[appState.currentView] || renderHome;
  return `<main class="container">${renderView()}</main>`;
}

function renderHome() {
  return `
    <section class="hero">
      <h1>Indian Legal Rules & Acts Reference</h1>
      <h1><a href="./main.html" class="hero-link">Explore Bare Acts & Court Rules</a></h1>
      <p>A searchable guide to major Indian laws, court rules, and legal acts</p>
    </section>

    <section class="search-section">
      <div class="search-box">
        <input type="text" id="searchInput" placeholder="Search acts, sections, articles, rules..." value="${escapeHtml(appState.searchQuery)}" />
        <button onclick="performSearch()">Search</button>
      </div>
      ${renderCategoryFilters()}
    </section>

    <section class="content">
      <h2>Popular Acts and Rules</h2>
      ${renderActsGrid(appState.acts.slice(0, 6))}
    </section>
  `;
}

function renderCategoryFilters() {
  const categories = [
    "Criminal",
    "Criminal Procedure",
    "Evidence",
    "Civil",
    "Civil Procedure",
    "Commercial",
    "Constitutional",
    "Court Rules",
    "Family",
    "Property",
  ];

  return `
    <div class="filter-section" id="categoryFilters">
      <button class="filter-btn ${!appState.selectedCategory ? "active" : ""}" onclick="filterByCategory(null)">All Categories</button>
      ${categories
        .map(
          (category) => `
        <button class="filter-btn ${appState.selectedCategory === category ? "active" : ""}" onclick="filterByCategory('${category}')">${category}</button>
      `,
        )
        .join("")}
    </div>
  `;
}

function renderActsList() {
  return `
    <section class="content">
      <h1>All Indian Legal Acts and Court Rules</h1>
      <div class="search-box" style="margin: 20px 0;">
        <input type="text" id="actsFilterInput" placeholder="Filter acts..." />
        <button onclick="filterActs()">Filter</button>
      </div>
      ${renderCategoryFilters()}
      <div id="actsList">${renderActsGrid(appState.acts)}</div>
    </section>
  `;
}

function renderActsGrid(acts) {
  if (appState.isLoading) {
    return '<div class="loading"><div class="spinner"></div><p>Loading...</p></div>';
  }

  if (appState.error) {
    return `<div class="error-state"><p>Error: ${escapeHtml(appState.error)}</p><button class="btn btn-primary" onclick="loadActs()">Retry</button></div>`;
  }

  if (!acts.length) {
    return '<div class="empty-state"><p>No acts found. Try a different search or category.</p></div>';
  }

  return `
    <div class="grid">
      ${acts
        .map(
          (act) => `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(act.shortName)}</h3>
              <p class="card-subtitle">${act.year}</p>
            </div>
            <button class="btn-bookmark ${isBookmarked("act", act.id) ? "bookmarked" : ""}" onclick="toggleBookmark('act', '${act.id}')" title="Bookmark">Save</button>
          </div>
          <div class="card-content">
            <p>${escapeHtml(truncate(act.description, 140))}</p>
            <p><strong>Category:</strong> ${escapeHtml(act.category)}</p>
            <p><strong>Entries:</strong> ${act.sections?.length || 0}</p>
          </div>
          <div class="card-footer">
            <button class="btn btn-primary" onclick="viewActDetail('${act.id}')">View Details</button>
          </div>
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

function renderActDetail() {
  if (appState.isLoading || !appState.currentAct) {
    return '<div class="empty-state"><p>Loading act...</p></div>';
  }

  const act = appState.currentAct;

  return `
    <section class="content">
      <button class="btn btn-secondary" onclick="goToView('acts')">Back to Acts</button>
      <div class="section-detail">
        <div class="section-main">
          <h1>${escapeHtml(act.name)}</h1>
          <div class="tag">${escapeHtml(act.category)}</div>
          <div class="tag">${act.year}</div>
          <h3 style="margin-top: 30px;">Description</h3>
          <p>${escapeHtml(act.description)}</p>
          <h3 style="margin-top: 30px;">Entries (${act.sections?.length || 0})</h3>
          <div id="sections">
            ${
              (act.sections || [])
                .map(
                  (section) => `
              <div class="card" style="margin-bottom: 15px;">
                <h4>${escapeHtml(section.sectionNumber)}: ${escapeHtml(section.title)}</h4>
                <p>${escapeHtml(truncate(section.description, 180))}</p>
                <button class="btn btn-secondary" onclick="viewSectionDetail('${section.id}')">View Full Entry</button>
              </div>
            `,
                )
                .join("") || "<p>No entries available</p>"
            }
          </div>
        </div>

        <div class="section-sidebar">
          <h3>Act Info</h3>
          <div class="sidebar-section"><strong>Short Name:</strong><p>${escapeHtml(act.shortName)}</p></div>
          <div class="sidebar-section"><strong>Year:</strong><p>${act.year}</p></div>
          <div class="sidebar-section"><strong>Jurisdiction:</strong><p>${escapeHtml(act.jurisdiction)}</p></div>
          <div class="sidebar-section"><strong>Category:</strong><p>${escapeHtml(act.category)}</p></div>
          <button class="btn btn-primary" onclick="toggleBookmark('act', '${act.id}')" style="width: 100%; margin-top: 10px;">Save This Act</button>
        </div>
      </div>
    </section>
  `;
}

function renderSearchResults() {
  return `
    <section class="content">
      <h1>Search Results for "${escapeHtml(appState.searchQuery)}"</h1>
      <div class="search-box" style="margin: 20px 0;">
        <input type="text" id="searchInput" placeholder="Search again..." value="${escapeHtml(appState.searchQuery)}" />
        <button onclick="performSearch()">Search</button>
      </div>
      ${renderSearchResultsContent()}
    </section>
  `;
}

function renderSearchResultsContent() {
  if (appState.isLoading) {
    return '<div class="loading"><div class="spinner"></div><p>Searching...</p></div>';
  }

  if (!appState.sections.length) {
    return '<div class="empty-state"><p>No results found. Try a different search.</p></div>';
  }

  return `
    <div class="grid-2">
      ${appState.sections
        .map(
          (section) => `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(section.sectionNumber)}</h3>
              <p class="card-subtitle">${escapeHtml(section.act?.shortName || "")} (${section.act?.year || ""})</p>
            </div>
            <button class="btn-bookmark ${isBookmarked("section", section.id) ? "bookmarked" : ""}" onclick="toggleBookmark('section', '${section.id}')">Save</button>
          </div>
          <h4>${escapeHtml(section.title)}</h4>
          <div class="card-content">
            <p>${escapeHtml(truncate(section.description, 180))}</p>
          </div>
          <div class="card-footer">
            <button class="btn btn-primary" onclick="viewSectionDetail('${section.id}')">View Full Entry</button>
          </div>
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

function renderSectionDetail() {
  if (!appState.currentSection) {
    return '<div class="empty-state"><p>Loading entry...</p></div>';
  }

  const section = appState.currentSection;
  const actId = section.actId || section.act?.id;

  return `
    <section class="content">
      <button class="btn btn-secondary" onclick="viewActDetail('${actId}')">Back to Act</button>
      <div class="section-detail">
        <div class="section-main">
          <h1>${escapeHtml(section.sectionNumber)}: ${escapeHtml(section.title)}</h1>
          <p class="card-subtitle">${escapeHtml(section.act?.name || "")}</p>
          <h3>Description</h3>
          <p>${escapeHtml(section.description || "")}</p>
          ${section.explanation ? `<h3>Explanation</h3><p>${escapeHtml(section.explanation)}</p>` : ""}
          ${section.examples ? `<h3>Example</h3><p>${escapeHtml(section.examples)}</p>` : ""}
        </div>
        <div class="section-sidebar">
          <h3>Reference</h3>
          <div class="sidebar-section"><strong>Act:</strong><p>${escapeHtml(section.act?.shortName || "")}</p></div>
          <div class="sidebar-section"><strong>Entry:</strong><p>${escapeHtml(section.sectionNumber)}</p></div>
          <button class="btn btn-primary" onclick="toggleBookmark('section', '${section.id}')" style="width: 100%; margin-top: 10px;">Save This Entry</button>
        </div>
      </div>
    </section>
  `;
}

function renderBookmarks() {
  return `
    <section class="content">
      <h1>My Bookmarks</h1>
      ${renderBookmarksContent()}
    </section>
  `;
}

function renderBookmarksContent() {
  if (!appState.bookmarks.length) {
    return '<div class="empty-state"><p>No bookmarks yet. Save acts or entries to see them here.</p></div>';
  }

  return `
    <div class="grid">
      ${appState.bookmarks
        .map(
          (bookmark) => `
        <div class="card">
          <h3>${escapeHtml(bookmark.act?.shortName || bookmark.section?.sectionNumber || "Bookmark")}</h3>
          <p>${escapeHtml(bookmark.act?.name || bookmark.section?.title || "")}</p>
          <button class="btn btn-primary" onclick="${bookmark.actId ? `viewActDetail('${bookmark.actId}')` : `viewSectionDetail('${bookmark.sectionId}')`}">Open</button>
          <button class="btn btn-secondary" onclick="removeBookmark('${bookmark.id}')">Remove</button>
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

function renderFooter() {
  return `
    <footer>
      <p>&copy; 2026 Court Rules India. Educational and reference use only.</p>
      <p>Check the official bare act or court rules before relying on any entry.</p>
    </footer>
  `;
}

function attachEventListeners() {
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("keypress", (event) => {
      if (event.key === "Enter") performSearch();
    });
  }

  const actsFilterInput = document.getElementById("actsFilterInput");
  if (actsFilterInput) {
    actsFilterInput.addEventListener("keypress", (event) => {
      if (event.key === "Enter") filterActs();
    });
  }
}

function performSearch() {
  const query = document.getElementById("searchInput")?.value.trim() || "";
  if (!query) return;

  appState.searchQuery = query;
  appState.currentView = "search";
  searchSections(query);
}

function filterByCategory(category) {
  appState.selectedCategory = category;
  appState.currentView = "acts";
  loadActs();
}

function filterActs() {
  const query = document.getElementById("actsFilterInput")?.value.trim() || "";
  loadActs(query);
}

function goHome(event) {
  if (event) event.preventDefault();
  appState.currentView = "home";
  appState.currentPage = 1;
  appState.selectedCategory = null;
  loadActs();
}

function goToView(view, event) {
  if (event) event.preventDefault();
  appState.currentView = view;
  if (view === "acts") loadActs();
  if (view === "bookmarks") loadBookmarks();
  renderApp();
}

async function viewActDetail(actId) {
  try {
    appState.currentView = "act-detail";
    appState.isLoading = true;
    renderApp();

    const data = await getJson(`${API_BASE}/acts/${actId}`);
    appState.currentAct = data.data;
    appState.isLoading = false;
    renderApp();
  } catch (error) {
    setError(error);
  }
}

async function viewSectionDetail(sectionId) {
  try {
    const data = await getJson(`${API_BASE}/sections/${sectionId}`);
    appState.currentSection = data.data;
    appState.currentView = "section-detail";
    renderApp();
  } catch (error) {
    alert("Error loading entry: " + error.message);
  }
}

async function toggleBookmark(type, id) {
  try {
    const existing = appState.bookmarks.find(
      (bookmark) =>
        (type === "act" && bookmark.actId === id) ||
        (type === "section" && bookmark.sectionId === id),
    );

    if (existing) {
      await removeBookmark(existing.id);
      return;
    }

    const userId = await ensureUserId();
    const data = await postJson(`${API_BASE}/bookmarks`, {
      userId,
      actId: type === "act" ? id : null,
      sectionId: type === "section" ? id : null,
      notes: "",
    });

    appState.bookmarks.push(data.data);
    renderApp();
  } catch (error) {
    alert("Bookmark error: " + error.message);
  }
}

async function removeBookmark(bookmarkId, shouldRender = true) {
  const response = await fetch(`${API_BASE}/bookmarks/${bookmarkId}`, {
    method: "DELETE",
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to remove bookmark");
  }

  appState.bookmarks = appState.bookmarks.filter(
    (bookmark) => bookmark.id !== bookmarkId,
  );
  if (shouldRender) renderApp();
}

async function loadActs(search = "") {
  try {
    appState.isLoading = true;
    appState.error = null;
    renderApp();

    const params = new URLSearchParams({
      page: appState.currentPage,
      limit: PAGE_SIZE,
    });

    if (appState.selectedCategory)
      params.set("category", appState.selectedCategory);
    if (search) params.set("search", search);

    const data = await getJson(`${API_BASE}/acts?${params}`);
    appState.acts = data.data || [];
    appState.isLoading = false;
    renderApp();
  } catch (error) {
    setError(error);
  }
}

async function searchSections(query) {
  try {
    appState.isLoading = true;
    appState.error = null;
    renderApp();

    const data = await getJson(
      `${API_BASE}/sections/search?query=${encodeURIComponent(query)}&page=1&limit=50`,
    );
    appState.sections = data.data || [];
    appState.isLoading = false;
    renderApp();
  } catch (error) {
    setError(error);
  }
}

async function loadBookmarks() {
  try {
    const userId = await ensureUserId();
    const data = await getJson(`${API_BASE}/bookmarks/user/${userId}`);
    appState.bookmarks = data.data || [];
    appState.error = null;
    renderApp();
  } catch (error) {
    setError(error);
  }
}

async function ensureUserId() {
  if (appState.userId) return appState.userId;

  const data = await getJson(`${API_BASE}/bookmarks/demo-user`);
  appState.userId = data.data.id;
  return appState.userId;
}

async function getJson(url) {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

function setError(error) {
  appState.error = error.message;
  appState.isLoading = false;
  console.error(error);
  renderApp();
}

function isBookmarked(type, id) {
  return appState.bookmarks.some(
    (bookmark) =>
      (type === "act" && bookmark.actId === id) ||
      (type === "section" && bookmark.sectionId === id),
  );
}

function truncate(value, maxLength) {
  if (!value) return "";
  return value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

window.addEventListener("load", async () => {
  renderApp();
  await ensureUserId();
  await loadBookmarks();
  await loadActs();
});
