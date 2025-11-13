'use client';
import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Booking {
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
}

interface User {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  isLoggedIn: boolean;
  role: string;
  bookings?: Booking[];
}

const BookingForm: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Booking form fields
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');

  // ✅ Load the logged-in user directly from localStorage
  useEffect(() => {
    try {
      const usersData = localStorage.getItem('users');
      if (usersData) {
        const users: User[] = JSON.parse(usersData);
        const activeUser = users.find((u) => u.isLoggedIn);
        if (activeUser) {
          setCurrentUser(activeUser);
        }
      }
    } catch (e) {
      console.error('Error reading users:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      toast.error('Please log in to book a car.');
      return;
    }

    const newBooking: Booking = {
      pickupLocation,
      dropoffLocation,
      pickupDate,
      pickupTime,
    };

    try {
      const usersData = localStorage.getItem('users');
      if (!usersData) throw new Error('No users found.');

      let users: User[] = JSON.parse(usersData);

      // Update bookings for the logged-in user
      users = users.map((user) =>
        user.email === currentUser.email
          ? { ...user, bookings: [...(user.bookings || []), newBooking] }
          : user
      );

      localStorage.setItem('users', JSON.stringify(users));

      const updatedUser = users.find((u) => u.email === currentUser.email) || null;
      setCurrentUser(updatedUser);

      toast.success('Booking submitted successfully ✅');

      // Clear form
      setPickupLocation('');
      setDropoffLocation('');
      setPickupDate('');
      setPickupTime('');
    } catch (error) {
      console.error('Booking save error:', error);
      toast.error('Error saving booking.');
    }
  };

  // 🕒 While checking user
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-60 bg-gray-100 text-gray-600">
        Checking user session...
      </div>
    );
  }

  return (
    <div className="flex min-h-80 bg-gray-100 py-6 px-2 rounded mt-10 sm:px-6 lg:px-8">
      <div className="w-full bg-white p-8 rounded-lg shadow-lg">
        <ToastContainer />
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Car Booking Form
        </h2>

        {!currentUser ? (
          <p className="text-center text-red-500">
            Please log in to make a booking.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Pick-up Location */}
            <div className="mb-4">
              <label
                htmlFor="pickup-location"
                className="block text-sm font-medium text-gray-700"
              >
                Pick-up Location
              </label>
              <input
                id="pickup-location"
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="mt-2 p-2 w-full border border-gray-300 rounded-md"
                placeholder="Enter pick-up location"
                required
              />
            </div>

            {/* Drop-off Location */}
            <div className="mb-4">
              <label
                htmlFor="dropoff-location"
                className="block text-sm font-medium text-gray-700"
              >
                Drop-off Location
              </label>
              <input
                id="dropoff-location"
                type="text"
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                className="mt-2 p-2 w-full border border-gray-300 rounded-md"
                placeholder="Enter drop-off location"
                required
              />
            </div>

            {/* Pick-up Date */}
            <div className="mb-4">
              <label
                htmlFor="pickup-date"
                className="block text-sm font-medium text-gray-700"
              >
                Pick-up Date
              </label>
              <input
                id="pickup-date"
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="mt-2 p-2 w-full border border-gray-300 rounded-md"
                required
              />
            </div>

            {/* Pick-up Time */}
            <div className="mb-4">
              <label
                htmlFor="pickup-time"
                className="block text-sm font-medium text-gray-700"
              >
                Pick-up Time
              </label>
              <input
                id="pickup-time"
                type="time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="mt-2 p-2 w-full border border-gray-300 rounded-md"
                required
              />
            </div>

            <div className="flex justify-center mt-6">
              <button
                type="submit"
                className="bg-amber-500 text-white py-2 px-6 rounded-md hover:bg-amber-600 transition duration-300"
              >
                Book Now
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingForm;
