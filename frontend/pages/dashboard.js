import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const TOPICS = ['DSA', 'React', 'JavaScript', 'Node.js', 'System Design', 'CSS', 'Optimization'];

export default function Dashboard() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ practiced: 0, mockSessions: 0, experiences: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      try {
        const [progressRes, sessionsRes, expRes] = await Promise.allSettled([
          api.get(`/practice/progress/${user.id}`),
          api.get(`/mock/sessions/${user.id}`),
          api.get('/experiences'),
        ]);
        setStats({
          practiced: progressRes.status === 'fulfilled' ? progressRes.value.data.length : 0,
          mockSessions: sessionsRes.status === 'fulfilled' ? sessionsRes.value.data.length : 0,
          experiences: expRes.status === 'fulfilled' ? expRes.value.data.length : 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  if (loading || !user) return null;

  const quickLinks = [
    { href: '/questions', label: 'Browse Questions', icon: '📖', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40' },
    { href: '/practice/DSA', label: 'Practice DSA', icon: '💡', color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/40' },
    { href: '/mock-interview', label: 'Mock Interview', icon: '⏱️', color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/40' },
    { href: '/experiences', label: 'Experiences', icon: '🗣️', color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/40' },
    ...(isAdmin ? [{ href: '/admin/questions', label: 'Admin Panel', icon: '⚙️', color: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40' }] : []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user.name}! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm sm:text-base">
          {isAdmin ? (
            <span className="inline-flex items-center gap-1 flex-wrap">
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-semibold px-2 py-0.5 rounded-full">Admin</span>
              You have full access to manage the platform.
            </span>
          ) : (
            'Keep up the great work on your interview preparation!'
          )}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
        {[
          { value: stats.practiced, label: 'Questions Practiced', color: 'text-blue-600 dark:text-blue-400' },
          { value: stats.mockSessions, label: 'Mock Interviews', color: 'text-green-600 dark:text-green-400' },
          { value: stats.experiences, label: 'Experiences', color: 'text-orange-600 dark:text-orange-400' },
        ].map((s) => (
          <div key={s.label} className="card text-center p-3 sm:p-6">
            <div className={`text-2xl sm:text-4xl font-bold mb-1 ${s.color}`}>
              {statsLoading ? '...' : s.value}
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-medium leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <div className={`border rounded-xl p-3 sm:p-5 text-center cursor-pointer transition-colors ${link.color}`}>
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{link.icon}</div>
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-xs sm:text-sm leading-tight">{link.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Practice by Topic */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">Practice by Topic</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-3">
          {TOPICS.map((topic) => (
            <Link key={topic} href={`/practice/${encodeURIComponent(topic)}`}>
              <div className="card text-center py-3 sm:py-4 cursor-pointer hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all p-3 sm:p-6">
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-xs sm:text-sm">{topic}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
