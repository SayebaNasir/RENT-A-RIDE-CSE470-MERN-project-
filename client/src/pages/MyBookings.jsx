import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { assets } from '../assets/assets';
import Title from '../components/Title';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const currency = import.meta.env.VITE_CURRENCY || '৳';

  const fetchMyBookings = async () => {
    try {
      const { data } = await axios.get('/api/bookings/user');
      if (data.success) {
        setBookings(data.bookings || []);
      } else {
        toast.error(data.message || 'Failed to fetch bookings');
      }
    } catch (error) {
      console.error(error);
      toast.error('Unable to fetch bookings. Please try again.');
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const calculateBookingPrice = (booking) => {
    if (!booking.pickupDate || !booking.returnDate || !booking.car?.pricePerDay) return 0;
    const start = new Date(booking.pickupDate);
    const end = new Date(booking.returnDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return days * booking.car.pricePerDay;
  };

  if (!bookings.length) {
    return (
      <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-16 text-center">
        <Title title="My Bookings" subtitle="View and Manage Your Car Bookings Here!" align="center" />
        <p className="mt-10 text-gray-500">No bookings found.</p>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-16 text-sm max-w-8xl">
      <Title title="My Bookings" subtitle="View and Manage Your Car Bookings Here!" align="center" />
      {bookings.map((booking, index) => (
        <div
          key={booking._id || index}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 border border-gray-200 rounded-lg mt-5 first:mt-12"
        >
          {/* Car Info */}
          <div className="md:col-span-1">
            <img
              src={booking.car?.image || assets.car_placeholder}
              alt={`${booking.car?.brand || ''} ${booking.car?.model || ''}`}
              className="w-full h-auto aspect-video object-cover rounded-md mb-3"
            />
            <p className="text-lg font-medium mt-2">
              {booking.car?.brand} {booking.car?.model}
            </p>
            <p className="text-gray-600">
              {booking.car?.year} - {booking.car?.category} - {booking.car?.location}
            </p>
          </div>

          {/* Booking Info */}
          <div className="md:col-span-2">
            {/* Booking number and status */}
            <div className="flex items-center gap-2">
              <p className="px-3 py-1.5 bg-gray-100 rounded">Booking #{index + 1}</p>
              <p
                className={`px-3 py-1 text-xs rounded-full ${
                  booking.status === 'confirmed'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {booking.status}
              </p>
            </div>

            {/* Checkout info from CarDetails */}
            <div className="mt-3 space-y-1">
              {booking.name && (
                <>
                  <p className="text-gray-500 text-sm">Name</p>
                  <p>{booking.name}</p>
                </>
              )}
              {booking.address && (
                <>
                  <p className="text-gray-500 text-sm mt-1">Pickup Address</p>
                  <p>{booking.address}</p>
                </>
              )}
              {booking.contact && (
                <>
                  <p className="text-gray-500 text-sm mt-1">Contact Number</p>
                  <p>{booking.contact}</p>
                </>
              )}
            </div>

            {/* Rental Period */}
            <div className="flex items-start gap-2 mt-3">
              <img src={assets.calendar_icon_colored} alt="" className="w-4 h-4 mt-1" />
              <div>
                <p className="text-gray-500">Rental Period</p>
                <p>
                  {booking.pickupDate?.split('T')[0]} to {booking.returnDate?.split('T')[0]}
                </p>
              </div>
            </div>

            {/* Pickup Location */}
            <div className="flex items-start gap-2 mt-3">
              <img src={assets.location_icon_colored} alt="" className="w-4 h-4 mt-1" />
              <div>
                <p className="text-gray-500">PickUp Location</p>
                <p>{booking.car?.location}</p>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="md:col-span-1 flex flex-col justify-between gap-6 text-right text-gray-500">
            <p>Total Price</p>
            <h1 className="text-2xl font-semibold text-primary">
              {currency} {calculateBookingPrice(booking)}
            </h1>
            <p>Booked on {booking.createdAt?.split('T')[0]}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyBookings;
