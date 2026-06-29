const express = require("express");
const router = express.Router();
const prisma = require("../src/config/prisma");
const fallback = require("../src/data/fallbackStore");

async function getDemoUser() {
  return prisma.user.upsert({
    where: { email: "lawyer@courtrules.in" },
    update: {
      name: "Default Lawyer",
      role: "LAWYER",
    },
    create: {
      name: "Default Lawyer",
      email: "lawyer@courtrules.in",
      password: "default-password",
      role: "LAWYER",
    },
  });
}

// Get the demo user used by the static frontend
router.get("/demo-user", async (req, res) => {
  try {
    const user = await getDemoUser();
    res.json({ success: true, data: user });
  } catch (error) {
    res.json({ success: true, data: fallback.demoUser, source: "fallback" });
  }
});

// Get user's bookmarks
router.get("/user/:userId", async (req, res) => {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.params.userId },
      include: {
        act: true,
        section: {
          include: {
            act: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: bookmarks });
  } catch (error) {
    res.json({ success: true, data: fallback.listBookmarks(req.params.userId), source: "fallback" });
  }
});

// Create bookmark
router.post("/", async (req, res) => {
  try {
    let { userId, actId, sectionId, notes } = req.body;

    if (!userId) {
      const user = await getDemoUser();
      userId = user.id;
    }

    if (!actId && !sectionId) {
      return res.status(400).json({
        success: false,
        error: "Either actId or sectionId required",
      });
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        userId,
        actId: actId || null,
        sectionId: sectionId || null,
        notes: notes || null,
      },
      include: {
        act: true,
        section: {
          include: {
            act: true,
          },
        },
      },
    });

    res.status(201).json({ success: true, data: bookmark });
  } catch (error) {
    const bookmark = fallback.createBookmark(req.body);
    res.status(201).json({ success: true, data: bookmark, source: "fallback" });
  }
});

// Delete bookmark
router.delete("/:id", async (req, res) => {
  try {
    const bookmark = await prisma.bookmark.delete({
      where: { id: req.params.id },
    });

    res.json({ success: true, message: "Bookmark deleted", data: bookmark });
  } catch (error) {
    const bookmark = fallback.deleteBookmark(req.params.id);
    if (!bookmark) return res.status(404).json({ success: false, error: "Bookmark not found" });
    res.json({ success: true, message: "Bookmark deleted", data: bookmark, source: "fallback" });
  }
});

// Update bookmark notes
router.patch("/:id", async (req, res) => {
  try {
    const { notes } = req.body;

    const bookmark = await prisma.bookmark.update({
      where: { id: req.params.id },
      data: { notes },
      include: {
        act: true,
        section: {
          include: {
            act: true,
          },
        },
      },
    });

    res.json({ success: true, data: bookmark });
  } catch (error) {
    const bookmark = fallback.updateBookmark(req.params.id, req.body.notes);
    if (!bookmark) return res.status(404).json({ success: false, error: "Bookmark not found" });
    res.json({ success: true, data: bookmark, source: "fallback" });
  }
});

module.exports = router;
