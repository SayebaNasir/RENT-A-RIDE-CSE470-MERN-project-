import React, { useEffect, useState } from 'react';
import { useAppcontext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

function Wishlist() {
  const { axios, user } = useAppcontext();
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();
  const currencyy = import.meta.env.VITE_CURRENCY;
  
  useEffect(() => {
    if (!user) {
      toast.error("Login to view your wishlist!");
      navigate('/login');
      return;
    }
    const fetchWishlist = async () => {
      try {
        const { data } = await axios.get('/api/wishlist');
        setWishlist(data.wishlist);
      } catch (error) {
        toast.error(error.response?.data?.message || error.message);
      }
    };
    fetchWishlist();
  }, [axios, user, navigate]);

  const removeFromWishlist = async (carId) => {
    try {
      await axios.delete('/api/wishlist/remove', { data: { carId } });
      setWishlist(prev => prev.filter(car => car._id !== carId));
      toast.success("Car removed from wishlist!");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  if (!user) return null;

  return (
    <div className="px-6 md:px-16 lg:px-24 mt-16">
      <h1 className="text-3xl font-bold mb-6">My Wishlist</h1>
      {wishlist.length === 0 ? (
        <p>No cars in your wishlist yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(car => (
            <div key={car._id} className="border rounded-lg shadow p-4 relative bg-white">
              <img src={car.image} alt={car.model} className="w-full h-48 object-cover rounded mb-3" />
              <h2 className="font-semibold text-lg">{car.brand} {car.model}</h2>
              <p className="text-gray-600">{car.category} - {car.year}</p>
              <p className="text-pink-500 font-bold">{car.pricePerDay}{currencyy} /day</p>

              {/* Remove button inside white box */}
              <button
                onClick={() => removeFromWishlist(car._id)}
                className="absolute top-3 right-3 bg-white border border-gray-300 px-3 py-1 rounded shadow text-red-500 hover:bg-gray-100 transition font-medium"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
