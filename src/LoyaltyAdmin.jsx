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
  where,
} from "firebase/firestore";
import { db } from "./firebaseConfig";


function LoyaltyOffers() {
  const [loyaltyOffers, setLoyaltyOffers] = useState([]);
  const [loadingLoyaltyOffers, setLoadingLoyaltyOffers] = useState(true);
  const [errorLoyaltyOffers, setErrorLoyaltyOffers] = useState(null);

  const fetchLoyalty = async () => {
    setLoadingLoyaltyOffers(true);
    try {
      const ref = collection(db, "loyaltyOffers");
      // If this component is for admin, fetch all; if for public, add where("active", "==", true)
      const q = query(ref); // For admin view, fetch all to manage active status
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLoyaltyOffers(data);
      setLoadingLoyaltyOffers(false);
    } catch (err) {
      console.error("Failed to fetch loyalty offers:", err);
      setErrorLoyaltyOffers("Failed to load loyalty offers.");
      setLoadingLoyaltyOffers(false);
    }
  };

  useEffect(() => {
    fetchLoyalty();
  }, []);

  

  const toggleLoyaltyOfferActiveStatus = async (id, currentStatus) => {
    try {
      const docRef = doc(db, "loyaltyOffers", id);
      await updateDoc(docRef, {
        active: !currentStatus, // Toggle the 'active' field
      });
      fetchLoyalty(); // Refresh the data to show updated status
    } catch (error) {
      console.error("Error toggling loyalty offer active status: ", error);
      alert("Failed to toggle loyalty offer status.");
    }
  };

  if (loadingLoyaltyOffers) {
    return <p>Loading loyalty offers...</p>;
  }

  if (errorLoyaltyOffers) {
    return <p className="text-red-600">{errorLoyaltyOffers}</p>;
  }

  if (loyaltyOffers.length === 0) {
    return <p>No loyalty offers available.</p>;
  }



   return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
      {loyaltyOffersTable.map((offer) => (
        <div key={offer.id} className="bg-yellow-50 border border-yellow-300 p-4 rounded shadow">
          <h3 className="text-lg font-bold mb-2">{offer.title}</h3>
          <p className="mb-1">{offer.description}</p>
          <p className="text-sm text-gray-700">Type: <span className="font-medium">{offer.type}</span></p>
          <div className="mt-2">
            <button
              onClick={() => toggleLoyaltyOfferActiveStatus(offer.id, offer.active)}
              className={`px-2 py-1 rounded text-white text-sm ${ offer.active ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}
            >
              {offer.active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LoyaltyAdmin() {
  const [offers, setOffers] = useState([]); // State for POS Offers
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formState, setFormState] = useState({
    id: null,
    title: "",
    description: "",
    offerPrice: "",
    items: "",
    active: true, // Default to active for new offers
  });

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const offersRef = collection(db, "Offers");
      // Fetch all offers for admin management (including inactive ones)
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
      await deleteDoc(doc(db, "Offers", id));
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

    // Parse items string into array of item objects with itemName only
    const itemsArray = items
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map((itemName) => ({ itemName }));

    try {
      if (id) {
        // Update existing offer
        const offerRef = doc(db, "Offers", id);
        await updateDoc(offerRef, {
          title,
          description,
          offerPrice: parseFloat(offerPrice),
          items: itemsArray,
          active,
        });
      } else {
        // Add new offer
        const offersRef = collection(db, "Offers");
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

  // ✅ THIS IS THE MISSING FUNCTION THAT CAUSED "toggleActiveStatus is not defined"
  // It manages the 'active' status for offers in the "Offers" collection (POS Offers)
  const toggleActiveStatus = async (id, currentStatus) => {
    try {
      const docRef = doc(db, "Offers", id); // Target the "Offers" collection
      await updateDoc(docRef, {
        active: !currentStatus, // Toggle the 'active' field
      });
      fetchOffers(); // Refresh the data after update
    } catch (error) {
      console.error("Error toggling active status for POS offer: ", error);
      alert("Failed to toggle POS offer status.");
    }
  };



  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Loyalty Program Admin</h1>
      {error && <div className="text-red-600 mb-4">{error}</div>}

     {/* POS Offer Form */}
      <form onSubmit={handleSubmit} className="mb-8 bg-white p-4 rounded shadow">

        <div className="mb-4">
          <label className="block font-semibold mb-1" htmlFor="title">
            Offer Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formState.title}
            onChange={handleInputChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>


        
        <div className="mb-4">
          <label className="block font-semibold mb-1" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formState.description}
            onChange={handleInputChange}
            className="w-full border rounded px-3 py-2"
            rows={3}
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1" htmlFor="offerPrice">
            Offer Price (£) *
          </label>
          <input
            type="number"
            id="offerPrice"
            name="offerPrice"
            value={formState.offerPrice}
            onChange={handleInputChange}
            className="w-full border rounded px-3 py-2"
            step="0.01"
            min="0"
            required
          />
        </div>



        <div className="mb-4">
          <label className="block font-semibold mb-1" htmlFor="items">
            Items (comma separated names)
          </label>
          <input
            type="text"
            id="items"
            name="items"
            value={formState.items}
            onChange={handleInputChange}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g. Chicken Burger, Fries, Soda"
          />
        </div>

        <div className="mb-4 flex items-center">
          <input
            type="checkbox"
            id="active"
            name="active"
            checked={formState.active}
            onChange={handleInputChange}
            className="mr-2"
          />
          <label htmlFor="active" className="font-semibold">
            Active
          </label>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {formState.id ? "Update Offer" : "Add Offer"}
          </button>
          {formState.id && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* POS Offers Table */}
      <h2 className="text-2xl font-semibold mb-4">Current Offers</h2>
      {loading ? (
        <p>Loading offers...</p>
      ) : offers.length === 0 ? (
        <p>No offers found.</p>
      ) : (
        <table className="w-full border border-gray-300 rounded">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-3 py-2 text-left">Title</th>
              <th className="border px-3 py-2 text-left">Description</th>
              <th className="border px-3 py-2 text-left">Offer Price (£)</th>
              <th className="border px-3 py-2 text-left">Items</th>
              <th className="border px-3 py-2 text-left">Active</th>
              <th className="border px-3 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {offers.map((offer) => (
              <tr key={offer.id} className="hover:bg-gray-50">
                <td className="border px-3 py-2">{offer.title}</td>
                <td className="border px-3 py-2">{offer.description}</td>
                <td className="border px-3 py-2">£{offer.offerPrice}</td>
                <td className="border px-3 py-2">
                  {offer.items ? offer.items.map(item => item.itemName).join(", ") : ""}
                </td>
                <td className="border px-3 py-2 text-center">
                  {offer.active ? "Yes" : "No"}
                </td>
                <td className="border px-3 py-2">
                  <button
                    onClick={() => handleEdit(offer)}
                    className="mr-2 bg-yellow-400 px-2 py-1 rounded hover:bg-yellow-500"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(offer.id)}
                    className="bg-red-500 px-2 py-1 rounded text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => toggleActiveStatus(offer.id, offer.isActive)}
                    className={`px-2 py-1 rounded ${ offer.isActive ? 'bg-red-500' : 'bg-green-500'} text-white`}
                   >
                   {offer.isActive ? 'Deactivate' : 'Activate'}
                   </button>

                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2 className="text-2xl font-semibold mt-10 mb-4">Loyaltly Program Offers</h2>
      <LoyaltyOffersTable />

</div>
             
  );
}

  


