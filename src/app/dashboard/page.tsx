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
  role: string;
  isLoggedIn: boolean;
  bookings?: Booking[];
  tasks?: Task[];
}

const DashboardPage: React.FC = () => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // ✅ Fetch current logged-in user from localStorage
  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    if (!storedUsers) {
      router.push('/login');
      return;
    }

    const users: User[] = JSON.parse(storedUsers);
    const loggedInUser = users.find((u) => u.isLoggedIn);

    if (!loggedInUser) {
      router.push('/login');
      return;
    }

    if (loggedInUser.role === 'admin') {
      router.push('/admin');
      return;
    }

    setCurrentUser(loggedInUser);
  }, [router]);

  if (!currentUser) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  // ✅ Role-based dashboard rendering
  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'driver':
        return <DriverDashboard />;
      case 'dispatcher':
        return <DispatcherDashboard />;
      case 'manager':
        return <ManagerDashboard />;
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-gray-200">
            <p className="text-lg text-red-500 font-semibold">
              🚫 Access Denied — You are not authorized to view this dashboard.
            </p>
            <a
              href="/"
              className="mt-4 px-6 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-400"
            >
              Go Home
            </a>
          </div>
        );
    }
  };

  const handleLogout = () => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers && currentUser) {
      const users: User[] = JSON.parse(storedUsers);
      const updatedUsers = users.map((u) =>
        u.email === currentUser.email ? { ...u, isLoggedIn: false } : u
      );
      localStorage.setItem('users', JSON.stringify(updatedUsers));
    }
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('currentUser');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-10 relative">
      {/* ✅ Logout Button */}
      <button
        onClick={handleLogout}
        className="absolute top-6 right-6 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
      >
        Logout
      </button>

      <h1 className="text-3xl font-bold text-amber-600 mb-6">
        Welcome, {currentUser.name} 👋
      </h1>
      <p className="mb-8 text-gray-600">
        Role: {currentUser.role.toUpperCase()}
      </p>

      {renderDashboard()}
    </div>
  );
};

export default DashboardPage;

//
// ================== ROLE DASHBOARDS ===================
//

// ✅ Helper function to safely update localStorage
const updateUserTasks = (email: string, updatedTasks: Task[]): void => {
  const storedUsers = localStorage.getItem('users');
  if (!storedUsers) return;

  const users: User[] = JSON.parse(storedUsers);
  const updatedUsers = users.map((u) =>
    u.email === email ? { ...u, tasks: updatedTasks } : u
  );

  localStorage.setItem('users', JSON.stringify(updatedUsers));
};

// 🚗 DRIVER DASHBOARD
const DriverDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      const users: User[] = JSON.parse(storedUsers);
      const loggedIn = users.find((u) => u.isLoggedIn);
      if (loggedIn) {
        setUser(loggedIn);
        setTasks(loggedIn.tasks || []);
      }
    }
  }, []);

  const toggleTask = (index: number) => {
  const updatedTasks: Task[] = tasks.map((t, i) =>
    i === index
      ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' }
      : t
  ) as Task[]; // ✅ Explicitly cast as Task[]

  setTasks(updatedTasks);
  if (user) updateUserTasks(user.email, updatedTasks);
};

  if (!user) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">
        🚗 Driver Dashboard
      </h2>

      <p className="text-gray-700 mb-2">
        Assigned Trips: {user.bookings?.length || 0}
      </p>
      {user.bookings?.length ? (
        <ul className="list-disc pl-5 text-gray-600">
          {user.bookings.map((b, i) => (
            <li key={i}>
              {b.pickupLocation} → {b.dropoffLocation} on {b.pickupDate} at{' '}
              {b.pickupTime}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No trips assigned yet.</p>
      )}

      <TaskSection tasks={tasks} toggleTask={toggleTask} />
    </div>
  );
};

// 📦 DISPATCHER DASHBOARD
const DispatcherDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      const users: User[] = JSON.parse(storedUsers);
      const loggedIn = users.find((u) => u.isLoggedIn);
      if (loggedIn) {
        setUser(loggedIn);
        setTasks(loggedIn.tasks || []);
      }
    }
  }, []);

  const toggleTask = (index: number) => {
  const updatedTasks: Task[] = tasks.map((t, i) =>
    i === index
      ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' }
      : t
  ) as Task[]; // ✅ Explicitly cast as Task[]

  setTasks(updatedTasks);
  if (user) updateUserTasks(user.email, updatedTasks);
};

  if (!user) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">
        📦 Dispatcher Dashboard
      </h2>
      <TaskSection tasks={tasks} toggleTask={toggleTask} />
    </div>
  );
};

// 🧑‍💼 MANAGER DASHBOARD
const ManagerDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      const users: User[] = JSON.parse(storedUsers);
      const loggedIn = users.find((u) => u.isLoggedIn);
      if (loggedIn) {
        setUser(loggedIn);
        setTasks(loggedIn.tasks || []);
      }
    }
  }, []);

  const toggleTask = (index: number): void => {
  const updatedTasks: Task[] = tasks.map((t, i): Task => {
    if (i === index) {
      return {
        ...t,
        status: t.status === 'completed' ? 'pending' : 'completed',
      };
    }
    return t;
  });

  setTasks(updatedTasks);
  if (user) updateUserTasks(user.email, updatedTasks);
};

  if (!user) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">
        🧑‍💼 Manager Dashboard
      </h2>
      <TaskSection tasks={tasks} toggleTask={toggleTask} />
    </div>
  );
};

// 🧩 REUSABLE TASK SECTION COMPONENT
const TaskSection: React.FC<{
  tasks: Task[];
  toggleTask: (index: number) => void;
}> = ({ tasks, toggleTask }) => (
  <div className="mt-6">
    <h3 className="text-lg font-semibold text-gray-700 mb-2">📋 Your Tasks</h3>
    {tasks.length === 0 ? (
      <p className="text-gray-500">No tasks assigned yet.</p>
    ) : (
      <ul className="space-y-3">
        {tasks.map((t, i) => (
          <li key={i} className="flex justify-between items-center border-b pb-2">
            <div>
              <strong>{t.title}</strong> — {t.description}{' '}
              <span
                className={`ml-2 text-sm ${
                  t.status === 'completed' ? 'text-green-600' : 'text-orange-500'
                }`}
              >
                ({t.status})
              </span>
            </div>
            <button
              onClick={() => toggleTask(i)}
              className={`px-3 py-1 rounded-md text-white text-sm ${
                t.status === 'completed'
                  ? 'bg-gray-500 hover:bg-gray-600'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {t.status === 'completed' ? 'Mark Pending' : 'Mark Done'}
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);
