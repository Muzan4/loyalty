import React, { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';
import './css/LoyaltyOffersTable.css';

export default function LoyaltyOffers() {
  const [offers, setOffers] = useState([]);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [editedOffer, setEditedOffer] = useState({ title: '', description: '', type: '', active: true });

  const fetchOffers = async () => {
    const querySnapshot = await getDocs(collection(db, 'loyaltyOffers'));
    const offersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setOffers(offersData);
  };
    useEffect(() => {
    fetchOffers();
  }, []);

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, 'loyaltyOffers', id));
    setOffers(offers.filter(offer => offer.id !== id));
  };

  const handleEditClick = (offer) => {
    setEditingOfferId(offer.id);
    setEditedOffer({ title: offer.title, description: offer.description, type: offer.type, active: offer.active });
  };

  const handleSave = async (id) => {
    await updateDoc(doc(db, 'loyaltyOffers', id), editedOffer);
    setOffers(offers.map(offer => (offer.id === id ? { ...offer, ...editedOffer } : offer)));
    setEditingOfferId(null);
  };
  const toggleActiveStatus = async (id, currentStatus) => {
      try {
        const docRef = doc(db, "loyaltyOffers", id);
        await updateDoc(docRef, { active: !currentStatus });
        fetchOffers();
      } catch (error) {
        console.error("Error toggling active status: ", error);
        alert("Failed to toggle offer status.");
      }
    };

  return (
    <div className="lo-container">
      <table className="lo-table">
        <thead>
          <tr className="lo-header-row">
            <th>Title</th>
            <th>Description</th>
            <th>Type</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {offers.map((offer) => (
            <tr key={offer.id} className="lo-body-row">
              {editingOfferId === offer.id ? (
                <>
                  <td><input value={editedOffer.title} onChange={(e) => setEditedOffer({ ...editedOffer, title: e.target.value })} /></td>
                  <td><input value={editedOffer.description} onChange={(e) => setEditedOffer({ ...editedOffer, description: e.target.value })} /></td>
                  <td><input value={editedOffer.type} onChange={(e) => setEditedOffer({ ...editedOffer, type: e.target.value })} /></td>
                  <td>
                    <select value={editedOffer.active} onChange={(e) => setEditedOffer({ ...editedOffer, active: e.target.value === 'true' })}>
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </td>
                  <td>
                    <button className="lo-btn lo-btn-save" onClick={() => handleSave(offer.id)}>Save</button>
                    <button className="lo-btn lo-btn-cancel" onClick={() => setEditingOfferId(null)}>Cancel</button>
                  </td>
                </>
              ) : (
                <>
                  <td>{offer.title}</td>
                  <td>{offer.description}</td>
                  <td>{offer.type}</td>
                  <td>{offer.active ? 'Yes' : 'No'}</td>
                  <td>
                    <button className="lo-btn lo-btn-edit" onClick={() => handleEditClick(offer)}>Edit</button>
                    <button className="lo-btn lo-btn-delete" onClick={() => handleDelete(offer.id)}>Delete</button>
                    <button onClick={() => toggleActiveStatus(offer.id, offer.active)} className={`btn ${offer.active ? "btn-danger" : "btn-primary"}`}>
                    {offer.active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
