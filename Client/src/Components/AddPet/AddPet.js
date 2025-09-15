import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthContext } from "../../hooks/UseAuthContext";
import postPet from "./images/postPet.png"; // Adjust path

const AddPet = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const editingPet = location.state?.pet || null;

  const [name, setName] = useState(editingPet?.name || "");
  const [age, setAge] = useState(editingPet?.age || "");
  const [breed, setBreed] = useState(editingPet?.breed || "");
  const [type, setType] = useState(editingPet?.type || "None");
  const [description, setDescription] = useState(editingPet?.description || "");
  const [picture, setPicture] = useState(null);
  const [fileName, setFileName] = useState(editingPet?.filename || "");
  const [vaccinations, setVaccinations] = useState(
    editingPet?.vaccinations || [{ vaccineName: "", date: "", nextDue: "" }]
  );
  const [formError, setFormError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPicture(file);
      setFileName(file.name);
    }
  };

  const handleVaccinationChange = (index, field, value) => {
    const updated = [...vaccinations];
    updated[index][field] = value;
    setVaccinations(updated);
  };

  const addVaccinationRow = () => {
    setVaccinations([...vaccinations, { vaccineName: "", date: "", nextDue: "" }]);
  };

  const removeVaccinationRow = (index) => {
    const updated = vaccinations.filter((_, i) => i !== index);
    setVaccinations(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !age || !breed || type === "None" || (!picture && !editingPet)) {
      setFormError(true);
      return;
    }

    setIsSubmitting(true);

    try {
      let response;

      if (editingPet) {
        if (picture) {
          const formData = new FormData();
          formData.append("name", name);
          formData.append("age", age);
          formData.append("breed", breed);
          formData.append("type", type);
          formData.append("description", description);
          formData.append("vaccinations", JSON.stringify(vaccinations));
          formData.append("picture", picture);

          response = await fetch(
            `${process.env.REACT_APP_API_URL}/api/mypets/${editingPet._id}`,
            {
              method: "PUT",
              headers: { Authorization: `Bearer ${user.token}` },
              body: formData,
            }
          );
        } else {
          response = await fetch(
            `${process.env.REACT_APP_API_URL}/api/mypets/${editingPet._id}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${user.token}`,
              },
              body: JSON.stringify({ name, age, breed, type, description, vaccinations }),
            }
          );
        }
      } else {
        const formData = new FormData();
        formData.append("name", name);
        formData.append("age", age);
        formData.append("breed", breed);
        formData.append("type", type);
        formData.append("description", description);
        formData.append("vaccinations", JSON.stringify(vaccinations));
        if (picture) formData.append("picture", picture);

        response = await fetch(`${process.env.REACT_APP_API_URL}/api/mypets`, {
          method: "POST",
          headers: { Authorization: `Bearer ${user.token}` },
          body: formData,
        });
      }

      if (!response.ok) throw new Error("Failed to save pet");

      navigate("/mypets");
    } catch (err) {
      console.error(err);
      setFormError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section style={{ maxWidth: "1000px", margin: "40px auto", padding: "20px" }}>
      <h2 style={{ textAlign: "center", fontSize: "30px", marginBottom: "25px" }}>
        {editingPet ? "Edit Your Pet" : "Add Your Pet"}
      </h2>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "40px",
          background: "#fff",
          padding: "25px",
          borderRadius: "15px",
          boxShadow: "0px 6px 15px rgba(0,0,0,0.15)",
        }}
      >
        {/* Image */}
        <div style={{ flex: "0 0 280px", textAlign: "center" }}>
          <img
            src={postPet}
            alt="Add Pet"
            style={{
              width: "100%",
              height: "auto",
              borderRadius: "15px",
              objectFit: "cover",
            }}
          />
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          style={{ flex: "1", display: "flex", flexDirection: "column", gap: "20px" }}
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pet Name"
            style={{ padding: "12px", fontSize: "16px", borderRadius: "8px" }}
          />

          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="Age in years"
            style={{ padding: "12px", fontSize: "16px", borderRadius: "8px" }}
          />

          <input
            type="text"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            placeholder="Breed"
            style={{ padding: "12px", fontSize: "16px", borderRadius: "8px" }}
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{ padding: "12px", fontSize: "16px", borderRadius: "8px" }}
          >
            <option value="None">Select Type</option>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Rabbit">Rabbit</option>
            <option value="Bird">Bird</option>
            <option value="Fish">Fish</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ padding: "6px", fontSize: "15px" }}
          />
          <small>{fileName ? `Selected: ${fileName}` : "No file chosen (optional)"}</small>

          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            style={{ padding: "12px", fontSize: "16px", borderRadius: "8px" }}
          />

          {/* Vaccination Table */}
          <h3>Vaccinations</h3>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{ width: "100%", borderCollapse: "collapse", marginBottom: "10px" }}
            >
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Next Due</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {vaccinations.map((v, i) => (
                  <tr key={i}>
                    <td>
                      <input
                        type="text"
                        value={v.vaccineName}
                        onChange={(e) =>
                          handleVaccinationChange(i, "vaccineName", e.target.value)
                        }
                        style={{ padding: "8px", fontSize: "14px", borderRadius: "6px", width: "100%" }}
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={v.date}
                        onChange={(e) =>
                          handleVaccinationChange(i, "date", e.target.value)
                        }
                        style={{ padding: "8px", fontSize: "14px", borderRadius: "6px", width: "100%" }}
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={v.nextDue}
                        onChange={(e) =>
                          handleVaccinationChange(i, "nextDue", e.target.value)
                        }
                        style={{ padding: "8px", fontSize: "14px", borderRadius: "6px", width: "100%" }}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => removeVaccinationRow(i)}
                        style={{
                          backgroundColor: "orange",
                          border: "none",
                          padding: "6px 10px",
                          borderRadius: "6px",
                          color: "#fff",
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={addVaccinationRow}
            style={{
              backgroundColor: "orange",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
              alignSelf: "flex-start",
            }}
          >
            Add Vaccination
          </button>

          {formError && <p style={{ color: "red" }}>Please fill all fields correctly.</p>}

          <button
            type="submit"
            style={{
              backgroundColor: "orange",
              border: "none",
              padding: "12px 20px",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            {isSubmitting ? "Saving..." : editingPet ? "Update Pet" : "Add Pet"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AddPet;
