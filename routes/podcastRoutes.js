const express = require("express");
const router = express.Router();
const podcastController = require("../controllers/podcastController");
const { requireAuth, requireAdmin } = require("../middlewares/requireAuth");

// Baca data: terbuka
router.get("/", podcastController.getAll);
router.get("/:id", podcastController.getById);

// Penulisan data memerlukan login; penghapusan khusus admin.
router.post("/", requireAuth, podcastController.create);
router.put("/:id", requireAuth, podcastController.update);
router.delete("/:id", requireAuth, requireAdmin, podcastController.remove);

module.exports = router;
