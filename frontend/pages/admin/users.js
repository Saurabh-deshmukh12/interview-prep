import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

function AdminNav({ active }) {
  const links = [
    { href: '/admin/questions', label: 'Questions' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/experiences', label: 'Experiences' },
    { href: '/admin/qna', label: 'Q&A' },
  ];
  return (
    <div className="flex gap-3 sm:gap-4 mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 overflow-x-auto">
      {links.map((l) =>
        l.label === active ? (
          <span key={l.href} className="font-bold text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 pb-4 -mb-4 whitespace-nowrap text-sm sm:text-base">
            {l.label}
          </span>
        ) : (
          <Link key={l.href} href={l.href} className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4 whitespace-nowrap text-sm sm:text-base">
            {l.label}
          </Link>
        )
      )}
    </div>
  );
}

export default function AdminUsers() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/dashboard');
  }, [user, isAdmin, loading]);

  useEffect(() => {
    if (!isAdmin) return;
    api.get('/admin/users').then(({ data }) => setUsers(data)).catch(console.error).finally(() => setPageLoading(false));
  }, [isAdmin]);

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this user? They will no longer be able to log in.')) return;
    try {
      await api.patch(`/admin/users/${id}/deactivate`);
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, is_active: false } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to deactivate user');
    }
  };

  const filtered = users.filter((u) =>
    search ? u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) : true
  );

  if (loading || !user || !isAdmin) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <AdminNav active="Users" />

      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Manage Users</h1>
        <span className="text-sm text-gray-500 dark:text-gray-400">{users.length} total</span>
      </div>

      <div className="mb-4">
        <input type="text" className="input-field max-w-sm" placeholder="Search by name or email..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {pageLoading ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">Loading...</div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">Email</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-24">Role</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-24">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-32">Joined</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">No users found</td></tr>
                ) : filtered.map((u) => (
                  <tr key={u.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${!u.is_active ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center shrink-0">
                          <span className="text-blue-700 dark:text-blue-300 font-semibold text-xs">{u.name?.charAt(0).toUpperCase()}</span>
                        </div>
                        <span className="font-medium text-gray-800 dark:text-gray-200">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-sm">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.is_active ? 'badge-selected' : 'badge-rejected'}`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      {u.is_active && u.id !== user.id ? (
                        <button onClick={() => handleDeactivate(u.id)} className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium text-xs">Deactivate</button>
                      ) : u.id === user.id ? (
                        <span className="text-xs text-gray-400">You</span>
                      ) : (
                        <span className="text-xs text-gray-400">Deactivated</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">No users found</div>
            ) : filtered.map((u) => (
              <div key={u.id} className={`card p-4 ${!u.is_active ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-blue-700 dark:text-blue-300 font-semibold">{u.name?.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{u.name}</p>
                      <p className="text-gray-500 dark:text-gray-400 text-xs truncate">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>{u.role}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.is_active ? 'badge-selected' : 'badge-rejected'}`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-400">Joined {new Date(u.created_at).toLocaleDateString()}</span>
                  {u.is_active && u.id !== user.id ? (
                    <button onClick={() => handleDeactivate(u.id)} className="text-red-600 hover:text-red-800 dark:text-red-400 font-medium text-xs">Deactivate</button>
                  ) : u.id === user.id ? (
                    <span className="text-xs text-gray-400">You</span>
                  ) : (
                    <span className="text-xs text-gray-400">Deactivated</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
