
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Title from '../../components/owner/Title';
import { useAppcontext } from '../../context/AppContext';

const ManageBookings = () => {
  const { currency, axios } = useAppcontext();
  const [bookings, setBookings] = useState([]);

  const fetchOwnerBookings = async () => {
    try {
      const { data } = await axios.get('/api/bookings/owner');
      if (data.success && Array.isArray(data.bookings)) {
        const safeBookings = data.bookings.map(b => ({
          ...b,
          car: b.car || {},
          user: b.user || {},
          name: b.name || b.user?.name || "", // fallback to user.name
          address: b.address || "", 
        }));
        setBookings(safeBookings);
      } else {
        setBookings([]);
        toast.error(data.message || "Failed to fetch bookings");
      }
    } catch (error) {
      setBookings([]);
      toast.error(error.message);
    }
  };

  const changeBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await axios.post('/api/bookings/change-status', { bookingId, status });
      if (data.success) {
        toast.success(data.message || "Status updated");
        fetchOwnerBookings();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const calculateBookingPrice = (booking) => {
    if (!booking.pickupDate || !booking.returnDate || !booking.car?.pricePerDay) return 0;
    const start = new Date(booking.pickupDate);
    const end = new Date(booking.returnDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return days * booking.car.pricePerDay;
  };

  useEffect(() => {
    fetchOwnerBookings();
  }, []);

  return (
    <div className="px-4 pt-10 md:px-10 w-full">
      <Title
        title="Manage Bookings"
        subtitle="Track all customer bookings, approve or cancel requests and manage booking status"
      />

      <div className="max-w-5xl w-full rounded-md overflow-hidden border border-borderColor mt-6">
        <table className="w-full border-collapse text-left text-sm text-gray-600">
          <thead className="text-gray-500">
            <tr>
              <th className="p-3 font-medium">Car</th>
              <th className="p-3 font-medium max-md:hidden">Customer</th> {/* Name & Email */}
              <th className="p-3 font-medium max-md:hidden">Date Range</th>
              <th className="p-3 font-medium">Total</th>
              <th className="p-3 font-medium max-md:hidden">Payment</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">
                  No bookings yet.
                </td>
              </tr>
            )}
            {bookings.map((booking) => (
              <tr key={booking._id} className="border-t border-borderColor text-gray-500">
                <td className="p-3 flex items-center gap-3">
                  <img
                    src={booking.car?.image || "/placeholder.png"}
                    alt={booking.car?.brand || "Car"}
                    className="h-12 w-12 aspect-ratio rounded-md object-cover"
                  />
                  <p className="font-medium max-md:hidden">
                    {booking.car?.brand || "-"} {booking.car?.model || "-"}
                  </p>
                </td>

                {/* Customer Name & Email */}
                <td className="p-3 max-md:hidden">
                  <p>{booking.name || "-"}</p>
                  <p className="text-gray-400 text-sm">{booking.user?.email || "-"}</p>
                </td>

                <td className="p-3 max-md:hidden">
                  {booking.pickupDate ? booking.pickupDate.split('T')[0] : "-"} to {booking.returnDate ? booking.returnDate.split('T')[0] : "-"}
                </td>

                <td className="p-3">{currency}{calculateBookingPrice(booking)}</td>

                <td className="p-3 max-md:hidden">
                  <span className="bg-gray-100 px-3 py-1 rounded-full text-xs">offline</span>
                </td>

                <td className="p-3">
                  {booking.status === 'pending' ? (
                    <select
                      onChange={(e) => changeBookingStatus(booking._id, e.target.value)}
                      value={booking.status}
                      className="px-2 py-1.5 mt-1 text-gray-500 border border-borderColor rounded-md outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="confirmed">Confirmed</option>
                    </select>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'confirmed'
                          ? 'bg-green-100 text-green-500'
                          : 'bg-red-100 text-red-500'
                      }`}
                    >
                      {booking.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageBookings;
