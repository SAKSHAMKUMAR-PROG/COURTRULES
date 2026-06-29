const sampleData = require("../../seeds/sampleData");

const demoUser = {
  id: "demo-user",
  name: "Default Lawyer",
  email: "lawyer@courtrules.in",
  role: "LAWYER",
};

const acts = sampleData.acts.map((act, actIndex) => {
  const actId = slugify(`${act.shortName}-${actIndex}`);
  const normalizedAct = {
    ...act,
    id: actId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  normalizedAct.sections = act.sections.map((section, sectionIndex) => ({
    ...section,
    id: slugify(`${act.shortName}-${section.sectionNumber}-${sectionIndex}`),
    actId,
    act: {
      id: actId,
      name: act.name,
      shortName: act.shortName,
      year: act.year,
      category: act.category,
      jurisdiction: act.jurisdiction,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  return normalizedAct;
});

const bookmarks = [];

function listActs({ page = 1, limit = 10, category, search }) {
  const pageNumber = parseInt(page, 10) || 1;
  const pageSize = parseInt(limit, 10) || 10;
  const query = String(search || "").trim().toLowerCase();

  let filtered = acts;
  if (category) {
    filtered = filtered.filter((act) => act.category === category);
  }
  if (query) {
    filtered = filtered.filter((act) =>
      [act.name, act.shortName, act.description, act.category, act.jurisdiction]
        .some((value) => String(value || "").toLowerCase().includes(query))
    );
  }

  const total = filtered.length;
  const start = (pageNumber - 1) * pageSize;

  return {
    data: filtered.slice(start, start + pageSize).map((act) => ({
      ...act,
      sections: act.sections.slice(0, 5),
    })),
    pagination: {
      total,
      page: pageNumber,
      limit: pageSize,
      pages: Math.ceil(total / pageSize),
    },
  };
}

function getActById(id) {
  return acts.find((act) => act.id === id);
}

function getActByShortName(shortName) {
  return acts.find((act) => act.shortName.toLowerCase() === String(shortName).toLowerCase());
}

function getCategories() {
  return [...new Set(acts.map((act) => act.category))].sort();
}

function searchSections({ query, page = 1, limit = 20 }) {
  const pageNumber = parseInt(page, 10) || 1;
  const pageSize = parseInt(limit, 10) || 20;
  const normalizedQuery = String(query || "").trim().toLowerCase();

  const allSections = acts.flatMap((act) => act.sections.map((section) => ({
    ...section,
    act: {
      id: act.id,
      name: act.name,
      shortName: act.shortName,
      year: act.year,
      category: act.category,
    },
  })));

  const filtered = allSections.filter((section) =>
    [section.sectionNumber, section.title, section.description, section.fullText, section.explanation, section.examples, section.act?.name, section.act?.shortName]
      .some((value) => String(value || "").toLowerCase().includes(normalizedQuery))
  );

  const total = filtered.length;
  const start = (pageNumber - 1) * pageSize;

  return {
    data: filtered.slice(start, start + pageSize),
    pagination: {
      total,
      page: pageNumber,
      limit: pageSize,
      pages: Math.ceil(total / pageSize),
    },
  };
}

function getSectionById(id) {
  return acts.flatMap((act) => act.sections).find((section) => section.id === id);
}

function getSectionsByAct(actId, { page = 1, limit = 50 }) {
  const act = getActById(actId);
  const pageNumber = parseInt(page, 10) || 1;
  const pageSize = parseInt(limit, 10) || 50;
  const sections = act?.sections || [];
  const start = (pageNumber - 1) * pageSize;

  return {
    data: sections.slice(start, start + pageSize),
    pagination: {
      total: sections.length,
      page: pageNumber,
      limit: pageSize,
    },
  };
}

function listBookmarks(userId = demoUser.id) {
  return bookmarks
    .filter((bookmark) => bookmark.userId === userId)
    .map(hydrateBookmark)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function createBookmark({ userId = demoUser.id, actId, sectionId, notes = "" }) {
  const existing = bookmarks.find((bookmark) =>
    bookmark.userId === userId &&
    ((actId && bookmark.actId === actId) || (sectionId && bookmark.sectionId === sectionId))
  );

  if (existing) return hydrateBookmark(existing);

  const bookmark = {
    id: slugify(`bookmark-${Date.now()}-${Math.random()}`),
    userId,
    actId: actId || null,
    sectionId: sectionId || null,
    notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  bookmarks.push(bookmark);
  return hydrateBookmark(bookmark);
}

function deleteBookmark(id) {
  const index = bookmarks.findIndex((bookmark) => bookmark.id === id);
  if (index === -1) return null;
  const [bookmark] = bookmarks.splice(index, 1);
  return hydrateBookmark(bookmark);
}

function updateBookmark(id, notes) {
  const bookmark = bookmarks.find((item) => item.id === id);
  if (!bookmark) return null;
  bookmark.notes = notes;
  bookmark.updatedAt = new Date().toISOString();
  return hydrateBookmark(bookmark);
}

function hydrateBookmark(bookmark) {
  return {
    ...bookmark,
    act: bookmark.actId ? getActById(bookmark.actId) : null,
    section: bookmark.sectionId ? getSectionById(bookmark.sectionId) : null,
  };
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

module.exports = {
  demoUser,
  listActs,
  getActById,
  getActByShortName,
  getCategories,
  searchSections,
  getSectionById,
  getSectionsByAct,
  listBookmarks,
  createBookmark,
  deleteBookmark,
  updateBookmark,
};
