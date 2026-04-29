import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const outcomeClass = {
  SELECTED: 'badge-selected',
  REJECTED: 'badge-rejected',
  PENDING: 'badge-pending',
};

export default function AdminExperiences() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  const [experiences, setExperiences] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/dashboard');
  }, [user, isAdmin, loading]);

  const fetchExperiences = async () => {
    try {
      const { data } = await api.get('/experiences');
      setExperiences(data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => { if (isAdmin) fetchExperiences(); }, [isAdmin]);

  const openEdit = (exp) => {
    setForm({
      company: exp.company,
      role: exp.role,
      difficulty_rating: exp.difficulty_rating,
      outcome: exp.outcome,
      interview_date: exp.interview_date?.split('T')[0],
      overall_tips: exp.overall_tips || '',
    });
    setEditingId(exp.id);
    setError('');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/experiences/${editingId}`, form);
      setEditingId(null);
      fetchExperiences();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this experience?')) return;
    try {
      await api.delete(`/experiences/${id}`);
      fetchExperiences();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading || !user || !isAdmin) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Admin Nav */}
      <div className="flex gap-3 sm:gap-4 mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 overflow-x-auto">
        <a href="/admin/questions" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4 whitespace-nowrap text-sm sm:text-base">Questions</a>
        <a href="/admin/users" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4 whitespace-nowrap text-sm sm:text-base">Users</a>
        <span className="font-bold text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 pb-4 -mb-4 whitespace-nowrap text-sm sm:text-base">Experiences</span>
        <a href="/admin/qna" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4 whitespace-nowrap text-sm sm:text-base">Q&A</a>
      </div>

      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Manage Experiences</h1>
        <span className="text-sm text-gray-500 dark:text-gray-400">{experiences.length} total</span>
      </div>

      {pageLoading ? (
        <div className="text-center py-16 text-gray-500">Loading...</div>
      ) : (
        <div className="space-y-4">
          {experiences.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No experiences found</div>
          ) : experiences.map((exp) => (
            <div key={exp.id} className="card">
              {editingId === exp.id ? (
                <form onSubmit={handleUpdate} className="space-y-4">
                  {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                      <input type="text" className="input-field" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                      <input type="text" className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Overall Tips</label>
                    <textarea className="input-field h-20 resize-none" value={form.overall_tips} onChange={(e) => setForm({ ...form, overall_tips: e.target.value })} placeholder="Optional tips..." />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                      <select className="input-field" value={form.difficulty_rating} onChange={(e) => setForm({ ...form, difficulty_rating: e.target.value })}>
                        {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Outcome</label>
                      <select className="input-field" value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })}>
                        {['SELECTED','REJECTED','PENDING'].map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input type="date" className="input-field" value={form.interview_date} onChange={(e) => setForm({ ...form, interview_date: e.target.value })} required />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                    <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-gray-900">{exp.company}</h3>
                      <span className={outcomeClass[exp.outcome] || 'badge-pending'}>{exp.outcome}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-1">{exp.role}</p>
                    <p className="text-gray-500 text-xs">
                      By {exp.candidate?.name} · {new Date(exp.interview_date).toLocaleDateString()} · Difficulty {exp.difficulty_rating}/5
                    </p>
                    {exp.overall_tips && (
                      <p className="text-gray-700 text-sm mt-2 line-clamp-2 italic">{exp.overall_tips}</p>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => openEdit(exp)} className="text-blue-600 hover:text-blue-800 font-medium text-sm">Edit</button>
                    <button onClick={() => handleDelete(exp.id)} className="text-red-600 hover:text-red-800 font-medium text-sm">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
