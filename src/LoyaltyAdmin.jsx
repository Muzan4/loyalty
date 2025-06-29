import React, { useState, useEffect } from "react";
import LoyaltyOffersTable from './LoyaltyOffersTable';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import './css/LoyaltyAdmin.css';

export default function LoyaltyAdmin() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formState, setFormState] = useState({
    id: null,
    title: "",
    description: "",
    offerPrice: "",
    items: "",
    active: true,
  });

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const offersRef = collection(db, "spoffers");
      const snapshot = await getDocs(offersRef);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOffers(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch offers");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setFormState({
      id: null,
      title: "",
      description: "",
      offerPrice: "",
      items: "",
      active: true,
    });
  };

  const handleEdit = (offer) => {
    setFormState({
      id: offer.id,
      title: offer.title || "",
      description: offer.description || "",
      offerPrice: offer.offerPrice || "",
      items: offer.items ? offer.items.map(item => item.itemName).join(", ") : "",
      active: offer.active !== undefined ? offer.active : true,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this offer?")) return;
    try {
      await deleteDoc(doc(db, "spoffers", id));
      fetchOffers();
    } catch (err) {
      alert("Failed to delete offer");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { id, title, description, offerPrice, items, active } = formState;

    if (!title || !offerPrice) {
      alert("Title and Offer Price are required");
      return;
    }

    const itemsArray = items
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map((itemName) => ({ itemName }));

    try {
      if (id) {
        const offerRef = doc(db, "spoffers", id);
        await updateDoc(offerRef, {
          title,
          description,
          offerPrice: parseFloat(offerPrice),
          items: itemsArray,
          active,
        });
      } else {
        const offersRef = collection(db, "spoffers");
        await addDoc(offersRef, {
          title,
          description,
          offerPrice: parseFloat(offerPrice),
          items: itemsArray,
          active,
        });
      }
      resetForm();
      fetchOffers();
    } catch (err) {
      alert("Failed to save offer");
    }
  };

  const toggleActiveStatus = async (id, currentStatus) => {
    try {
      const docRef = doc(db, "spoffers", id);
      await updateDoc(docRef, { active: !currentStatus });
      fetchOffers();
    } catch (error) {
      console.error("Error toggling active status: ", error);
      alert("Failed to toggle offer status.");
    }
  };

  return (
    <div className="container">
      <h1 className="heading">Loyalty Program Admin</h1>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label className="label" htmlFor="title">Offer Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formState.title}
            onChange={handleInputChange}
            className="input"
            required
          />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formState.description}
            onChange={handleInputChange}
            className="textarea"
            rows={3}
          />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="offerPrice">Offer Price (£) *</label>
          <input
            type="number"
            id="offerPrice"
            name="offerPrice"
            value={formState.offerPrice}
            onChange={handleInputChange}
            className="input"
            step="0.01"
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="items">Items (comma separated)</label>
          <input
            type="text"
            id="items"
            name="items"
            value={formState.items}
            onChange={handleInputChange}
            className="input"
          />
        </div>

        <div className="checkbox-group">
          <input
            type="checkbox"
            id="active"
            name="active"
            checked={formState.active}
            onChange={handleInputChange}
            className="checkbox"
          />
          <label htmlFor="active" className="label">Active</label>
        </div>

        <div className="button-group">
          <button type="submit" className="btn btn-primary">
            {formState.id ? "Update Offer" : "Add Offer"}
          </button>
          {formState.id && (
            <button type="button" onClick={resetForm} className="btn btn-secondary">
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="subheading">Current Offers</h2>
      {loading ? (
        <p>Loading offers...</p>
      ) : offers.length === 0 ? (
        <p>No offers found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Price (£)</th>
              <th>Items</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {offers.map((offer) => (
              <tr key={offer.id}>
                <td>{offer.title}</td>
                <td>{offer.description}</td>
                <td>£{offer.offerPrice}</td>
                <td>{offer.items ? offer.items.map(i => i.itemName).join(", ") : ""}</td>
                <td>{offer.active ? "Yes" : "No"}</td>
                <td>
                  <button onClick={() => handleEdit(offer)} className="btn btn-warning">Edit</button>{' '}
                  <button onClick={() => handleDelete(offer.id)} className="btn btn-danger">Delete</button>{' '}
                  <button onClick={() => toggleActiveStatus(offer.id, offer.active)} className={`btn ${offer.active ? "btn-danger" : "btn-primary"}`}>
                    {offer.active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 className="subheading">Loyalty Program Offers</h2>
      <LoyaltyOffersTable />
    </div>
  );
}
