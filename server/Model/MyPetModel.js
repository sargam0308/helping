const mongoose = require("mongoose");

const vaccinationSchema = new mongoose.Schema({
  vaccineName: { type: String, required: true },
  date: { type: String, required: true },
  nextDue: { type: String, required: true },
});

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    breed: { type: String, required: true },
    type: { type: String, required: true },
    description: { type: String },
    filename: { type: String, required: true },
    vaccinations: [vaccinationSchema],
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserPets", petSchema);
