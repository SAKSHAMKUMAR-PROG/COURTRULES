const express = require("express");
const router = express.Router();
const prisma = require("../src/config/prisma");
const fallback = require("../src/data/fallbackStore");

// Search sections
router.get("/search", async (req, res) => {
  try {
    const { query, page = 1, limit = 20 } = req.query;

    if (!query || query.trim() === "") {
      return res.status(400).json({ success: false, error: "Query required" });
    }

    const skip = (page - 1) * limit;

    const sections = await prisma.section.findMany({
      where: {
        OR: [
          { sectionNumber: { contains: query, mode: "insensitive" } },
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { fullText: { contains: query, mode: "insensitive" } },
        ],
      },
      include: {
        act: {
          select: {
            id: true,
            name: true,
            shortName: true,
            year: true,
          },
        },
      },
      skip: parseInt(skip),
      take: parseInt(limit),
    });

    const total = await prisma.section.count({
      where: {
        OR: [
          { sectionNumber: { contains: query, mode: "insensitive" } },
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { fullText: { contains: query, mode: "insensitive" } },
        ],
      },
    });

    // Update search index
    const normalizedQuery = query.trim().toLowerCase();
    await prisma.searchIndex.upsert({
      where: { id: `search:${normalizedQuery}` },
      update: { searchCount: { increment: 1 } },
      create: {
        id: `search:${normalizedQuery}`,
        searchKeywords: query,
        searchCount: 1,
      },
    });

    res.json({
      success: true,
      data: sections,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    const section = fallback.getSectionById(req.params.id);
    if (!section) {
      return res.status(404).json({ success: false, error: "Section not found" });
    }
    res.json({ success: true, data: section, source: "fallback" });
  }
});

// Get sections by act
router.get("/act/:actId", async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const sections = await prisma.section.findMany({
      where: { actId: req.params.actId },
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { sectionNumber: "asc" },
    });

    const total = await prisma.section.count({
      where: { actId: req.params.actId },
    });

    res.json({
      success: true,
      data: sections,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    const result = fallback.searchSections(req.query);
    res.json({ success: true, data: result.data, pagination: result.pagination, source: "fallback" });
  }
});

// Get section by ID
router.get("/:id", async (req, res) => {
  try {
    const section = await prisma.section.findUnique({
      where: { id: req.params.id },
      include: {
        act: true,
        relatedSections: {
          select: {
            id: true,
            sectionNumber: true,
            title: true,
          },
        },
      },
    });

    if (!section) {
      return res.status(404).json({ success: false, error: "Section not found" });
    }

    res.json({ success: true, data: section });
  } catch (error) {
    const result = fallback.getSectionsByAct(req.params.actId, req.query);
    res.json({ success: true, data: result.data, pagination: result.pagination, source: "fallback" });
  }
});

module.exports = router;
