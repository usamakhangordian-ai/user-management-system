'use client';
import React, { useLayoutEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Hero from './components/Hero';
import Navbar from './components/Navbar';

interface User {
  name: string;
  email: string;
  role: string;
  isLoggedIn: boolean;
}

export default function Home() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true); // Prevent paint until check completes

  // ✅ Run before paint to prevent flicker
  useLayoutEffect(() => {
    try {
      const usersData = localStorage.getItem('users');
      if (usersData) {
        const users: User[] = JSON.parse(usersData);
        const loggedInUser = users.find((u) => u.isLoggedIn);

        if (loggedInUser) {
          setCurrentUser(loggedInUser);

          // Redirect non-client users BEFORE paint
          const nonClientRoles = ['admin', 'driver', 'dispatcher', 'manager'];
          if (nonClientRoles.includes(loggedInUser.role.toLowerCase())) {
            router.replace('/dashboard'); // 🔄 replace() avoids flicker on back nav
            return;
          }
        }
      }
    } catch (error) {
      console.error('Error reading users:', error);
    } finally {
      setChecking(false); // allow rendering
    }
  }, [router]);

  // 🕒 Avoid rendering until the check finishes
  if (checking) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-black text-white text-xl">
        Checking user session...
      </div>
    );
  }

  // 🏠 Client (or guest) UI
  return (
    <div className="bg-black flex flex-col min-h-screen">
      <Navbar />

      {currentUser ? (
        <Hero />
      ) : (
        <div className="flex-grow flex items-center justify-center bg-slate-800">
          <div className="text-center">
            <p className="text-gray-200 text-2xl">
              <span className="text-amber-500 p-2 rounded-2xl">
                Please log in to book a car
              </span>
            </p>
            <div className="mt-4">
              <a
                href="/login"
                className="text-amber-600 hover:text-amber-400 font-semibold"
              >
                Login here
              </a>
            </div>
            <div className="mt-4 text-md text-white">
              <p>
                New to our service? <br />
                Don’t worry, signing up is easy and takes just a few minutes.
              </p>
              <p className="mt-2">
                After logging in, you’ll be able to book cars for your travels in no time.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
