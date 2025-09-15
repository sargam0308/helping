const Pet = require("../Model/MyPetModel");
const User = require("../Model/UserModel");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
const multer = require("multer");

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// Add new pet
const addPet = async (req, res) => {
  try {
    const { name, age, breed, type, description, vaccinations } = req.body;
    const file = req.file;

    if (!name || !age || !breed || !type || !file) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const pet = await Pet.create({
      name,
      age,
      breed,
      type,
      description,
      vaccinations: JSON.parse(vaccinations || "[]"),
      filename: file.filename,
      user: req.user._id,
      status: "Pending",
    });

    // Fetch user info for email
    const userInfo = await User.findById(req.user._id).select("email userName");

    if (userInfo) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_APP_PASS,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: userInfo.email,
        subject: "Pet Added Successfully",
        text: `Dear ${userInfo.userName},\n\nYour pet "${name}" has been successfully added and is pending approval.\n\nThanks,\nPawFinds Team`,
      };

      transporter.sendMail(mailOptions).catch((err) => {
        console.error("Email error:", err);
      });
    }

    res.status(201).json(pet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get all pets for logged-in user
const getPets = async (req, res) => {
  try {
    const pets = await Pet.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(pets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a pet
const deletePet = async (req, res) => {
  try {
    const pet = await Pet.findOne({ _id: req.params.id, user: req.user._id });
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    const filePath = path.join(__dirname, "../uploads", pet.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await pet.deleteOne();

    res.status(200).json({ message: "Pet deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Update Pet Controller
const updatePet = async (req, res) => {
  try {
    const petId = req.params.id;

    // Get existing pet
    let pet = await Pet.findById(petId);
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    // Extract fields
    let {
      name,
      age,
      breed,
      type,
      description,
      vaccinations
    } = req.body;

    // ✅ Fix: Handle vaccinations whether string or object
    if (typeof vaccinations === "string") {
      try {
        vaccinations = JSON.parse(vaccinations);
      } catch (err) {
        console.error("Vaccination parse error", err);
        vaccinations = [];
      }
    }

    // ✅ Update pet fields
    pet.name = name || pet.name;
    pet.age = age || pet.age;
    pet.breed = breed || pet.breed;
    pet.type = type || pet.type;
    pet.description = description || pet.description;
    pet.vaccinations = vaccinations?.length ? vaccinations : pet.vaccinations;

    // ✅ If new picture was uploaded
    if (req.file) {
      pet.picture = req.file.filename;
    }

    await pet.save();

    res.status(200).json({ message: "Pet updated successfully", pet });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Failed to update pet" });
  }
};


module.exports = {
  addPet,
  getPets,
  deletePet,
  updatePet,
  upload,
};
