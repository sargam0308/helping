import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../../hooks/UseAuthContext";

const MyPets = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch user pets
  const fetchPets = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/mypets`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await response.json();
      if (response.ok) setPets(data);
      else console.error("Failed to fetch pets:", data.error);
    } catch (err) {
      console.error("Error fetching pets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, [user]);

  // Delete pet
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this pet?")) return;

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/mypets/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setPets(pets.filter((pet) => pet._id !== id));
      } else {
        console.error("Failed to delete pet:", data.error);
      }
    } catch (err) {
      console.error("Error deleting pet:", err);
    }
  };

  // Edit pet - navigate to AddPet form with pet data
  const handleEdit = (pet) => {
    navigate("/add-pet", { state: { pet } });
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "40px auto", padding: "20px" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>My Pets</h2>

      <button
        onClick={() => navigate("/add-pet")}
        style={{
          marginBottom: "20px",
          padding: "10px 20px",
          backgroundColor: "#FF7F50",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        Add Pet
      </button>

      {loading ? (
        <p style={{ textAlign: "center" }}>Loading your pets...</p>
      ) : pets.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {pets.map((pet) => (
            <div
              key={pet._id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                backgroundColor: "#fff",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {pet.filename && (
                <img
                  src={`${process.env.REACT_APP_API_URL}/uploads/${pet.filename}`}
                  alt={pet.name}
                  style={{ width: "100%", height: "200px", objectFit: "cover" }}
                />
              )}
              <div style={{ padding: "15px", flex: 1 }}>
                <h3 style={{ margin: "0 0 10px 0" }}>{pet.name}</h3>
                <p><strong>Breed:</strong> {pet.breed}</p>
                <p><strong>Age:</strong> {pet.age}</p>
                <p><strong>Type:</strong> {pet.type}</p>
                <p><strong>Status:</strong> {pet.status}</p>
                {pet.description && <p><strong>About:</strong> {pet.description}</p>}

                {pet.vaccinations && pet.vaccinations.length > 0 && (
                  <div>
                    <strong>Vaccinations:</strong>
                    <ul style={{ paddingLeft: "20px" }}>
                      {pet.vaccinations.map((v, idx) => (
                        <li key={idx}>
                          {v.vaccineName} | Date: {v.date} | Next Due: {v.nextDue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", justifyContent: "space-around", padding: "10px 0" }}>
                <button
                  onClick={() => handleEdit(pet)}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#4CAF50",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(pet._id)}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#F44336",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ textAlign: "center" }}>You don't have any pets added yet.</p>
      )}

      <button
        onClick={() => navigate("/profile")}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#ccc",
          color: "#333",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        Back to Profile
      </button>
    </div>
  );
};

export default MyPets;
