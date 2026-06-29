const express = require("express");
const router = express.Router();
const prisma = require("../src/config/prisma");
const fallback = require("../src/data/fallbackStore");

// Get all acts with pagination
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const acts = await prisma.legalAct.findMany({
      where,
      skip: parseInt(skip),
      take: parseInt(limit),
      include: {
        sections: {
          select: {
            id: true,
            sectionNumber: true,
            title: true,
          },
          take: 5,
        },
      },
      orderBy: { year: "desc" },
    });

    const total = await prisma.legalAct.count({ where });

    res.json({
      success: true,
      data: acts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    const result = fallback.listActs(req.query);
    res.json({ success: true, data: result.data, pagination: result.pagination, source: "fallback" });
  }
});

// Get categories
router.get("/categories/all", async (req, res) => {
  try {
    const categories = await prisma.legalAct.findMany({
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    });

    res.json({
      success: true,
      data: categories.map((c) => c.category),
    });
  } catch (error) {
    res.json({ success: true, data: fallback.getCategories(), source: "fallback" });
  }
});

// Get act by short name
router.get("/byName/:shortName", async (req, res) => {
  try {
    const act = await prisma.legalAct.findUnique({
      where: { shortName: req.params.shortName },
      include: {
        sections: {
          orderBy: {
            sectionNumber: "asc",
          },
        },
      },
    });

    if (!act) return res.status(404).json({ success: false, error: "Act not found" });

    res.json({ success: true, data: act });
  } catch (error) {
    const act = fallback.getActByShortName(req.params.shortName);
    if (!act) return res.status(404).json({ success: false, error: "Act not found" });
    res.json({ success: true, data: act, source: "fallback" });
  }
});

// Get single act with all sections
router.get("/:id", async (req, res) => {
  try {
    const act = await prisma.legalAct.findUnique({
      where: { id: req.params.id },
      include: {
        sections: {
          orderBy: {
            sectionNumber: "asc",
          },
        },
      },
    });

    if (!act) return res.status(404).json({ success: false, error: "Act not found" });

    res.json({ success: true, data: act });
  } catch (error) {
    const act = fallback.getActById(req.params.id);
    if (!act) return res.status(404).json({ success: false, error: "Act not found" });
    res.json({ success: true, data: act, source: "fallback" });
  }
});

module.exports = router;
