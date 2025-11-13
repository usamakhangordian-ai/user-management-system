'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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

const LoginPage: React.FC = () => {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState<User[]>([]);

  // ✅ Create default admin user if not exists
  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    let parsedUsers: User[] = storedUsers ? JSON.parse(storedUsers) : [];

    const adminExists = parsedUsers.some((u) => u.role === 'admin');
    if (!adminExists) {
      const adminUser: User = {
        name: 'Super Admin',
        email: 'admin@example.com',
        password: 'Admin@123',
        confirmPassword: 'Admin@123',
        isLoggedIn: false,
        role: 'admin',
        bookings: [],
      };

      parsedUsers.push(adminUser);
      localStorage.setItem('users', JSON.stringify(parsedUsers));
      console.log('✅ Default admin created:', adminUser);
    }

    setUsers(parsedUsers);
  }, []);

  // ✅ Handle login
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('⚠️ Please fill in all fields.');
      return;
    }

    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!foundUser) {
      toast.error('❌ Invalid email or password.');
      return;
    }

    // ✅ Update login states for all users
    const updatedUsers = users.map((u) =>
      u.email === foundUser.email
        ? { ...u, isLoggedIn: true }
        : { ...u, isLoggedIn: false }
    );

    // Save updated user list
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    // Store current user
    localStorage.setItem('currentUser', JSON.stringify({ ...foundUser, isLoggedIn: true }));

    toast.success(`🎉 Welcome back, ${foundUser.name}!`);

    // ✅ Redirect based on role
    setTimeout(() => {
      if (foundUser.role === 'admin') {
        router.push('/admin');
      } else if (
        ['driver', 'dispatcher', 'manager'].includes(foundUser.role.toLowerCase())
      ) {
        router.push('/dashboard');
      } else {
        router.push('/');
      }
    }, 1500);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-500 to-slate-700">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
        <ToastContainer position="top-center" autoClose={2000} theme="colored" />

        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Login
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your email"
              required
            />
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your password"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-amber-500 transition duration-300"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            Don’t have an account?{' '}
            <a
              href="/registeration"
              className="text-indigo-600 hover:text-amber-500"
            >
              Register
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
