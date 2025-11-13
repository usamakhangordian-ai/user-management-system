'use client';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  name: string;
  email: string;
  password?: string;
  isLoggedIn?: boolean;
  role?: string;
  bookings?: any[];
}

const Navbar = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // ✅ Prevent flicker
  const pathName = usePathname();
  const router = useRouter();

  // ✅ Active link helper
  const isActive = (path: string) =>
    pathName === path ? 'text-amber-500' : 'text-white';

  // ✅ Load logged-in user only once
  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem('users');
      if (storedUsers) {
        const users: User[] = JSON.parse(storedUsers);
        const loggedInUser = users.find((u) => u.isLoggedIn);
        if (loggedInUser) {
          setCurrentUser(loggedInUser);
        }
      }
    } catch (error) {
      console.error('Error reading user info:', error);
    } finally {
      setLoading(false); // ✅ Stop flickering after check
    }
  }, []);

  // ✅ Logout function
  const handleLogout = () => {
    try {
      const storedUsers = localStorage.getItem('users');
      if (storedUsers) {
        const users: User[] = JSON.parse(storedUsers);
        const updatedUsers = users.map((u) =>
          u.isLoggedIn ? { ...u, isLoggedIn: false } : u
        );
        localStorage.setItem('users', JSON.stringify(updatedUsers));
      }

      setCurrentUser(null);
      router.push('/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // 🕒 While checking login, avoid flicker
  if (loading) {
    return (
      <div className="h-14 bg-slate-700 flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center h-14 bg-slate-700 text-white pl-5 pr-5">
      {/* Logo Section */}
      <div className="flex items-center">
        <span className="text-2xl font-bold text-amber-500">Book </span>
        <Image src="/logo.png" width={100} height={100} alt="Logo" />
        <span className="text-2xl font-bold text-amber-500">Me</span>
      </div>

      {/* Navigation Links */}
      <div className="flex gap-5 items-center">
        <Link
          href="/"
          className={`${isActive('/')} hover:text-amber-500 font-bold`}
        >
          Home
        </Link>

        <Link
          href="/bookings"
          className={`hover:text-amber-500 font-bold ${isActive('/bookings')}`}
        >
          Bookings
        </Link>

        {/* ✅ Show dashboard only for non-client roles */}
        {currentUser && currentUser.role !== 'client' && (
          <Link
            href="/dashboard"
            className={`hover:text-amber-500 font-bold ${isActive('/dashboard')}`}
          >
            Dashboard
          </Link>
        )}
      </div>

      {/* Auth Buttons */}
      <div className="flex gap-4 items-center">
        {currentUser ? (
          <button
            onClick={handleLogout}
            className="font-bold hover:text-amber-500 transition"
          >
            Logout
          </button>
        ) : (
          <div className="flex gap-4">
            <Link
              href="/registeration"
              className={`hover:text-amber-500 font-bold ${isActive('/registeration')}`}
            >
              Register
            </Link>
            <Link
              href="/login"
              className={`hover:text-amber-500 font-bold ${isActive('/login')}`}
            >
              Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
