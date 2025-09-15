const express = require("express");
const router = express.Router();
const { addPet, getPets, deletePet, updatePet, upload } = require("../Controller/mypetsController");
const requireAuth = require("../Middleware/requireAuth"); // default import

// Add new pet
router.post("/", requireAuth, upload.single("picture"), addPet);

// Get all pets for logged-in user
router.get("/", requireAuth, getPets);

// PUT - Update pet (NO multer here)
router.put("/:id", requireAuth, updatePet);

// Delete a pet
router.delete("/:id", requireAuth, deletePet);

module.exports = router;
