'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Booking {
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
}

interface Task {
  title: string;
  description: string;
  status: 'pending' | 'completed';
}

interface User {
  name: string;
  email: string;
  password?: string;
  role: string;
  isLoggedIn: boolean;
  bookings?: Booking[];
  tasks?: Task[];
}

const AdminPanel = () => {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'driver',
  });

  const roles = ['driver', 'dispatcher', 'manager', 'admin', 'client'];

  // ✅ Load users & check admin access
  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem('users');
      if (storedUsers) {
        const parsedUsers: User[] = JSON.parse(storedUsers);
        setUsers(parsedUsers);

        const loggedInUser = parsedUsers.find((u) => u.isLoggedIn);
        if (loggedInUser && loggedInUser.role === 'admin') {
          setCurrentUser(loggedInUser);
          setAuthorized(true);
        } else {
          setAuthorized(false);
        }
      } else {
        setAuthorized(false);
      }
    } catch (err) {
      console.error('Error loading users:', err);
      setAuthorized(false);
    }
  }, []);

  // ✅ Create a new user
  const handleCreateUser = () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      alert('⚠️ Please fill in all fields before saving.');
      return;
    }

    if (users.some((u) => u.email === newUser.email)) {
      alert('❌ A user with this email already exists.');
      return;
    }

    const updatedUsers = [
      ...users,
      { ...newUser, isLoggedIn: false, bookings: [], tasks: [] },
    ];

    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setNewUser({ name: '', email: '', password: '', role: 'driver' });
    setShowCreateForm(false);
    alert('✅ User created successfully!');
  };

  // ✅ Assign task to non-client user
  const handleAssignTask = () => {
    if (!selectedUser || !taskTitle.trim()) {
      alert('⚠️ Please select a user and enter a task title.');
      return;
    }

    const updatedUsers = users.map((user) =>
      user.email === selectedUser
        ? {
            ...user,
            tasks: [
              ...(user.tasks || []),
              { title: taskTitle, description: taskDesc, status: 'pending' },
            ],
          }
        : user
    ) as User[];

    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setTaskTitle('');
    setTaskDesc('');
    setSelectedUser('');
    alert('✅ Task assigned successfully!');
  };

  // ✅ Assign booking to a non-client user
  const handleAssignBooking = (booking: Booking, userEmail: string) => {
    if (!userEmail) return;
    const updatedUsers = users.map((u) =>
      u.email === userEmail
        ? { ...u, bookings: [...(u.bookings || []), booking] }
        : u
    );

    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    alert('✅ Booking assigned successfully!');
  };

  // ✅ Delete user
  const handleDeleteUser = (email: string) => {
    const updatedUsers = users.filter((u) => u.email !== email);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
  };

  // 🚪 Logout (no external isLoggedIn flag)
  const handleLogout = () => {
    const updatedUsers = users.map((u) =>
      u.email === currentUser?.email ? { ...u, isLoggedIn: false } : u
    );
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    setCurrentUser(null);
    setAuthorized(false);
    router.push('/login');
  };

  // 🕒 Loading state
  if (authorized === null)
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-600">
        Checking admin access...
      </div>
    );

  // 🚫 Unauthorized view
  if (!authorized)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-200">
        <h1 className="text-3xl font-bold text-red-600 mb-4">Access Denied</h1>
        <p className="text-gray-700 mb-6">
          You are not authorized to view this page.
        </p>
        <a
          href="/"
          className="px-6 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-400"
        >
          Go Home
        </a>
      </div>
    );

  // ✅ Filter users
  const nonClientUsers = users.filter((u) => u.role !== 'client');
  const clientUsers = users.filter((u) => u.role === 'client');

  // ✅ UI
  return (
    <div className="min-h-screen bg-gray-100 p-10 relative">
      {/* Logout */}
      <button
        onClick={handleLogout}
        className="absolute top-6 right-6 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
      >
        Logout
      </button>

      <h1 className="text-3xl font-bold text-amber-600 mb-6">Admin Panel</h1>
      <p className="text-gray-700 mb-8">
        Welcome back, <strong>{currentUser?.name}</strong> 👋
      </p>

      {/* ✅ Task Assignment */}
      <div className="bg-white p-5 rounded-lg shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">Assign Task to User</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            className="border p-2 rounded"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            <option value="">Select User</option>
            {nonClientUsers
              .filter((u) => u.role !== 'admin')
              .map((u) => (
                <option key={u.email} value={u.email}>
                  {u.name} ({u.role})
                </option>
              ))}
          </select>

          <input
            type="text"
            placeholder="Task Title"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            className="border p-2 rounded"
          />

          <input
            type="text"
            placeholder="Task Description"
            value={taskDesc}
            onChange={(e) => setTaskDesc(e.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <button
          onClick={handleAssignTask}
          className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Assign Task
        </button>
      </div>

      {/* ✅ Create User */}
      <div className="flex justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">All Users</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-amber-500 text-white px-4 py-2 rounded-md hover:bg-amber-600"
        >
          {showCreateForm ? 'Cancel' : 'Create New User'}
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <h3 className="font-bold mb-2 text-lg">Add New User</h3>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              className="border p-2 rounded"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email Address"
              className="border p-2 rounded"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
            />
            <input
              type="password"
              placeholder="Password"
              className="border p-2 rounded"
              value={newUser.password}
              onChange={(e) =>
                setNewUser({ ...newUser, password: e.target.value })
              }
            />
            <select
              className="border p-2 rounded"
              value={newUser.role}
              onChange={(e) =>
                setNewUser({ ...newUser, role: e.target.value })
              }
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleCreateUser}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Save User
          </button>
        </div>
      )}

      {/* ✅ Non-client Table */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">
        Non-Client Users (Tasks)
      </h2>
      <table className="min-w-full bg-white border border-gray-300 rounded-lg overflow-hidden mb-10">
        <thead>
          <tr className="bg-amber-500 text-white">
            <th className="px-4 py-2 text-left">Name</th>
            <th className="px-4 py-2 text-left">Email</th>
            <th className="px-4 py-2 text-left">Role</th>
            <th className="px-4 py-2 text-left">Tasks</th>
            <th className="px-4 py-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {nonClientUsers.map((user, i) => (
            <tr key={i} className="border-b hover:bg-gray-50">
              <td className="px-4 py-2">{user.name}</td>
              <td className="px-4 py-2">{user.email}</td>
              <td className="px-4 py-2 capitalize">{user.role}</td>
              <td className="px-4 py-2">
                {user.tasks?.length ? (
                  <ul className="list-disc pl-4 text-gray-600">
                    {user.tasks.map((t, j) => (
                      <li key={j}>
                        {t.title}{' '}
                        <span
                          className={`text-sm ${
                            t.status === 'completed'
                              ? 'text-green-600'
                              : 'text-orange-500'
                          }`}
                        >
                          ({t.status})
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-gray-400">No tasks</span>
                )}
              </td>
              <td className="px-4 py-2">
                <button
                  onClick={() => handleDeleteUser(user.email)}
                  className="text-red-500 hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✅ Client Users Table */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">
        Client Users (Bookings)
      </h2>
      <table className="min-w-full bg-white border border-gray-300 rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-green-500 text-white">
            <th className="px-4 py-2 text-left">Client</th>
            <th className="px-4 py-2 text-left">Email</th>
            <th className="px-4 py-2 text-left">Bookings</th>
            <th className="px-4 py-2 text-left">Assign To</th>
          </tr>
        </thead>
        <tbody>
          {clientUsers.map((client, i) => (
            <tr key={i} className="border-b hover:bg-gray-50">
              <td className="px-4 py-2">{client.name}</td>
              <td className="px-4 py-2">{client.email}</td>
              <td className="px-4 py-2">
                {client.bookings?.length ? (
                  <ul className="list-disc pl-4 text-gray-600 space-y-2">
                    {client.bookings.map((b, j) => (
                      <li key={j}>
                        {b.pickupLocation} → {b.dropoffLocation} (
                        {b.pickupDate} at {b.pickupTime})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-gray-400">No bookings</span>
                )}
              </td>
              <td className="px-4 py-2">
                {client.bookings?.length ? (
                  client.bookings.map((booking, j) => (
                    <div key={j} className="mb-2">
                      <select
                        className="border p-2 rounded w-full"
                        defaultValue=""
                        onChange={(e) =>
                          handleAssignBooking(booking, e.target.value)
                        }
                      >
                        <option value="">Assign to user...</option>
                        {nonClientUsers.map((user) => (
                          <option key={user.email} value={user.email}>
                            {user.name} ({user.role})
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminPanel;
