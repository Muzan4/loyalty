import React, { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';

export default function LoyaltyOffers() {
  const [offers, setOffers] = useState([]);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [editedOffer, setEditedOffer] = useState({ title: '', description: '', type: '', active: true });

  useEffect(() => {
    const fetchOffers = async () => {
      const querySnapshot = await getDocs(collection(db, 'loyaltyOffers'));
      const offersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOffers(offersData);
    };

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

  return (
    <div className="bg-white shadow-md rounded p-4">
      <table className="min-w-full table-auto border">
        <thead>
          <tr className="bg-gray-200">
            <th className="px-4 py-2 border">Title</th>
            <th className="px-4 py-2 border">Description</th>
            <th className="px-4 py-2 border">Type</th>
            <th className="px-4 py-2 border">Active</th>
            <th className="px-4 py-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {offers.map((offer) => (
            <tr key={offer.id} className="text-center">
              {editingOfferId === offer.id ? (
                <>
                  <td className="border px-4 py-2">
                    <input
                      value={editedOffer.title}
                      onChange={(e) => setEditedOffer({ ...editedOffer, title: e.target.value })}
                      className="border p-1"
                    />
                  </td>
                  <td className="border px-4 py-2">
                    <input
                      value={editedOffer.description}
                      onChange={(e) => setEditedOffer({ ...editedOffer, description: e.target.value })}
                      className="border p-1"
                    />
                  </td>
                  <td className="border px-4 py-2">
                    <input
                      value={editedOffer.type}
                      onChange={(e) => setEditedOffer({ ...editedOffer, type: e.target.value })}
                      className="border p-1"
                    />
                  </td>
                  <td className="border px-4 py-2">
                    <select
                      value={editedOffer.active}
                      onChange={(e) => setEditedOffer({ ...editedOffer, active: e.target.value === 'true' })}
                      className="border p-1"
                    >
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </td>
                  <td className="border px-4 py-2">
                    <button
                      onClick={() => handleSave(offer.id)}
                      className="bg-green-500 text-white px-2 py-1 rounded mr-2"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingOfferId(null)}
                      className="bg-gray-400 text-white px-2 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </td>
                </>
              ) : (
                <>
                  <td className="border px-4 py-2">{offer.title}</td>
                  <td className="border px-4 py-2">{offer.description}</td>
                  <td className="border px-4 py-2">{offer.type}</td>
                  <td className="border px-4 py-2">{offer.active ? 'Yes' : 'No'}</td>
                  <td className="border px-4 py-2">
                    <button
                      onClick={() => handleEditClick(offer)}
                      className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(offer.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded"
                    >
                      Delete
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
