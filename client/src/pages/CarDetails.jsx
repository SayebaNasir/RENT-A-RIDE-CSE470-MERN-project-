import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { assets } from '../assets/assets';
import { useAppcontext } from '../context/AppContext';

function CarDetails() {
  const { id } = useParams();
  const { cars, axios, pickupDate, setPickupDate, returnDate, setReturnDate, user } = useAppcontext();
  const navigate = useNavigate();
  const currency = import.meta.env.VITE_CURRENCY || '৳';

  const [car, setCar] = useState(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  // Load car details
  useEffect(() => {
    if (cars && cars.length > 0) {
      const foundCar = cars.find(c => c._id === id);
      setCar(foundCar || null);
    }
  }, [cars, id]);

  // Check if car is in wishlist
  useEffect(() => {
    if (car && user && user.wishlist) {
      setIsWishlisted(user.wishlist.some(c => c._id === car._id));
    }
  }, [car, user]);

  // Fetch reviews
  useEffect(() => {
    const fetchReviews = async () => {
      if (!id) return;
      try {
        const { data } = await axios.get(`/api/cars/reviews/${id}`);
        if (data.success) {
          const fixed = data.reviews.map(r => ({
            ...r,
            rating: Number(r.rating)
          }));
          setReviews(fixed);
        }
      } catch (error) {
        console.error("Fetch reviews error:", error);
      }
    };
    fetchReviews();
  }, [axios, id]);

  function calculateDays() {
    if (!pickupDate || !returnDate) return 0;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    let count = 0;
    let current = new Date(start);
    while (current < end) {
      count++;
      current.setDate(current.getDate() + 1);
    }
    return count;
  }

  const days = calculateDays();
  const totalPrice = (days > 0 ? days : 1) * (car ? car.pricePerDay : 0);

  const isValidContact = contact.length === 11 && contact.startsWith('01');
  const disableConfirm = !name.trim() || !isValidContact;

  const openBookingPopup = (e) => {
    e.preventDefault();
    if (!car) {
      toast.error("Car details not loaded yet!");
      return;
    }
    setPopupVisible(true);
  };

  const confirmBooking = async () => {
    if (!car) return;
    if (disableConfirm) {
      setErrorMessage('Please fill all the required fields correctly!');
      return;
    }
    setErrorMessage('');
    try {
      const { data } = await axios.post('/api/bookings/create', {
        car: car._id,
        pickupDate,
        returnDate,
        name,
        address: car.location, // Use car.location directly
        contact,
        totalPrice
      });

      if (data.success) {
        toast.success(data.message);
        setPopupVisible(false);
        setName('');
        setContact('');
        setPickupDate('');
        setReturnDate('');
        navigate('/my-bookings');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const submitReview = async () => {
    if (!reviewComment.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }
    try {
      const { data } = await axios.post('/api/cars/review', {
        carId: car._id,
        rating: reviewRating,
        comment: reviewComment
      });
      if (data.success) {
        toast.success(data.message);
        setReviewComment('');
        setReviewRating(5);
        setReviews(prev => [
          ...prev,
          {
            ...data.review,
            rating: Number(data.review.rating),
            user: { name: user?.name || "You" }
          }
        ]);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast.error("Login to use wishlist!");
      return;
    }
    try {
      if (!isWishlisted) {
        await axios.post("/api/wishlist/add", { carId: car._id });
        setIsWishlisted(true);
        toast.success("Car added to wishlist!");
      } else {
        await axios.delete("/api/wishlist/remove", { data: { carId: car._id } });
        setIsWishlisted(false);
        toast.success("Car removed from wishlist!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  if (!car) return <p className="text-center mt-20">Loading car details...</p>;

  const carDetails = [
    { icon: assets.users_icon, label: `${car.seating_capacity} seats` },
    { icon: assets.fuel_icon, label: car.fuel_type },
    { icon: assets.car_icon, label: car.transmission },
    { icon: assets.location_icon, label: car.location },
  ];

  const featuresList = ['Music Player', 'Bluetooth', 'GPS', 'Rear View Mirror', 'Comfortable Seats', 'Cup Holder'];

  return (
    <div className="relative px-6 md:px-16 lg:px-24 mt-16">
      <div className={popupVisible ? 'blur-sm pointer-events-none select-none' : ''}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-6 text-gray-600 cursor-pointer">
          <img src={assets.arrow_icon} alt="back" className="rotate-180 opacity-70 w-4 h-4" />
          Back to all the cars
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
          {/* Car Info */}
          <div className="lg:col-span-2 relative">
            <img src={car.image} alt={`${car.brand} ${car.model}`} className="w-full max-h-200 object-cover rounded-lg shadow mb-6" />

            {/* Wishlist Button */}
            {user && (
              <button onClick={toggleWishlist} className="absolute top-4 right-4">
                {isWishlisted ? (
                  <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                )}
              </button>
            )}

            <div className="space-y-5">
              <div>
                <h1 className="text-3xl font-bold">{car.brand} {car.model}</h1>
                <p className="text-gray-600 text-lg">{car.category} - {car.year}</p>
              </div>
              <hr className="border-gray-300" />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {carDetails.map(({ icon, label }) => (
                  <div key={label} className="flex flex-col items-center bg-gray-100 p-3 rounded">
                    <img src={icon} alt="" className="h-5 mb-1" />
                    <span className="text-gray-700 text-sm">{label}</span>
                  </div>
                ))}
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-2">Description:</h2>
                <p className="text-gray-600">{car.description}</p>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-2">Features:</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-600">
                  {featuresList.map(feat => (
                    <li key={feat} className="flex items-center">
                      <img src={assets.check_icon} alt="check" className="h-4 mr-2" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Reviews Section */}
              <div className="mt-6">
                <h2 className="text-xl font-semibold mb-2">Reviews:</h2>
                {reviews.length === 0 ? (
                  <p className="text-gray-500">No reviews yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {reviews.map((rev, idx) => (
                      <li key={idx} className="border rounded p-3 bg-gray-50">
                        <p className="font-semibold">{rev.user?.name || "Anonymous"}</p>
                        <p className="text-yellow-500">
                          {"★".repeat(Number(rev.rating))}{"☆".repeat(5 - Number(rev.rating))}
                        </p>
                        <p>{rev.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Add Review Form */}
                {user && (
                  <div className="mt-4">
                    <h3 className="font-semibold mb-1">Add your review:</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <label>Rating:</label>
                      <select
                        value={reviewRating}
                        onChange={e => setReviewRating(Number(e.target.value))}
                        className="border px-2 py-1 rounded"
                      >
                        {[5,4,3,2,1].map(n => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={e => setReviewComment(e.target.value)}
                      placeholder="Write your comment..."
                      className="w-full border px-3 py-2 rounded mb-2"
                    ></textarea>
                    <button
                      onClick={submitReview}
                      className="bg-pink-400 hover:bg-pink-500 text-white px-4 py-2 rounded"
                    >
                      Submit Review
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <form onSubmit={openBookingPopup} className="shadow rounded-lg p-6 space-y-6 bg-white text-gray-700">
            <p className="text-2xl font-semibold flex justify-between">
              {currency}{car.pricePerDay}
              <span className="text-base font-normal text-gray-400"> per day</span>
            </p>
            <hr className="border-gray-300" />

            <div className="flex flex-col gap-2">
              <label htmlFor="pickup-date" className="font-medium">Pickup Date</label>
              <input
                type="date"
                id="pickup-date"
                min={today}
                value={pickupDate}
                onChange={e => setPickupDate(e.target.value)}
                required
                className="border border-gray-300 rounded px-3 py-2"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="return-date" className="font-medium">Return Date</label>
              <input
                type="date"
                id="return-date"
                min={pickupDate || today}
                value={returnDate}
                onChange={e => setReturnDate(e.target.value)}
                required
                className="border border-gray-300 rounded px-3 py-2"
              />
            </div>

            <button type="submit" className="w-full bg-pink-400 hover:bg-pink-500 transition text-white py-3 rounded font-semibold cursor-pointer">
              Book Now!
            </button>
          </form>
        </div>
      </div>

      {/* Booking Popup */}
      {popupVisible && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="absolute inset-0 backdrop-blur-sm bg-transparent"></div>
          <div className="relative bg-white p-6 rounded-lg shadow-lg w-[90%] max-w-md z-10">
            <h2 className="text-xl font-semibold mb-4 text-center">Confirm Your Booking</h2>

            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-3"
            />

            {/* Fixed address to car.location */}
            <input
              type="text"
              value={car.location}
              disabled
              className="w-full border px-3 py-2 rounded mb-3 bg-gray-100 text-gray-700 cursor-not-allowed"
            />

            <input
              type="text"
              placeholder="Contact Number (11 digits, starts with 01)"
              maxLength={11}
              value={contact}
              onChange={e => {
                const val = e.target.value;
                if (val.length <= 11 && !isNaN(Number(val))) setContact(val);
              }}
              className="w-full border px-3 py-2 rounded mb-3"
            />

            <input
              type="text"
              value={`Total Bill: ${currency}${totalPrice}`}
              disabled
              className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-700 font-medium mb-3 cursor-not-allowed"
            />

            {errorMessage && <p className="text-red-500 text-sm mb-3">{errorMessage}</p>}

            <div className="flex justify-between">
              <button
                type="button"
                onClick={confirmBooking}
                disabled={disableConfirm}
                className={`px-4 py-2 rounded text-white ${
                  disableConfirm ? 'bg-gray-400 cursor-not-allowed' : 'bg-pink-500 hover:bg-purple-700 cursor-pointer'
                }`}
              >
                Confirm
              </button>
              <button
                onClick={() => setPopupVisible(false)}
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CarDetails;