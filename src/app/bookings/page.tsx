'use client';
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';

interface Booking {
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
}

interface User {
  name: string;
  email: string;
  isLoggedIn?: boolean;
  bookings?: Booking[];
}

const BookingsPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true); // ✅ Prevent flicker

  // 🔹 Fetch the logged-in user from localStorage
  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem('users');
      if (storedUsers) {
        const users: User[] = JSON.parse(storedUsers);
        const activeUser = users.find((u) => u.isLoggedIn);

        if (activeUser) {
          setUser(activeUser);
          setBookings(activeUser.bookings || []);
        }
      }
    } catch (error) {
      console.error('Error parsing users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🕒 Convert 24-hour time to 12-hour format
  const convertTo12HourFormat = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  // 🕒 Show loading state to prevent flicker
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-600">
        Checking your bookings...
      </div>
    );
  }

  // 🚫 If no user or not logged in
  if (!user || !user.isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-200">
        <p className="text-xl text-gray-700">Please log in to view your bookings.</p>
        <a
          href="/login"
          className="mt-4 px-6 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-400"
        >
          Login Here
        </a>
      </div>
    );
  }

  // ✅ Render user's bookings
  return (
    <div>
      <Navbar />
      <div className="space-y-6 py-4 px-8">
        <h2 className="text-amber-500 font-bold text-lg">
          Welcome {user.name}!
        </h2>

        {bookings.length === 0 ? (
          <p className="text-gray-500">No bookings yet.</p>
        ) : (
          <>
            <p className="font-semibold">Your Bookings:</p>
            {bookings.map((item, i) => (
              <div key={i} className="overflow-x-auto mb-6">
                <p className="w-full bg-amber-500 text-white text-center font-bold py-1">
                  Booking #{i + 1}
                </p>

                <table className="min-w-full table-auto border border-gray-300">
                  <tbody>
                    <tr className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm font-medium text-gray-800">
                        Pickup Location
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {item.pickupLocation}
                      </td>
                    </tr>

                    <tr className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm font-medium text-gray-800">
                        Drop-off Location
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {item.dropoffLocation}
                      </td>
                    </tr>

                    <tr className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm font-medium text-gray-800">
                        Pickup Date
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {item.pickupDate}
                      </td>
                    </tr>

                    <tr className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm font-medium text-gray-800">
                        Pickup Time
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {convertTo12HourFormat(item.pickupTime)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default BookingsPage;
