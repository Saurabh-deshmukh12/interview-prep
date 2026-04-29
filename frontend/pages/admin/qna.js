import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const emptyForm = {
  question: '',
  answer: '',
  category: 'General',
  tags: '',
};

const CATEGORIES = ['General', 'Technical', 'Behavioral', 'System Design', 'Coding', 'HR', 'Other'];

export default function AdminQnA() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  const [qnas, setQnas] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/dashboard');
  }, [user, isAdmin, loading]);

  const fetchQnAs = async () => {
    try {
      // For now, we'll use the questions endpoint as a placeholder
      // In production, you'd create a separate QnA table and API
      const { data } = await api.get('/questions');
      setQnas(data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => { if (isAdmin) fetchQnAs(); }, [isAdmin]);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true); };
  const openEdit = (qna) => {
    setForm({
      question: qna.question_text,
      answer: qna.expected_answer,
      category: qna.topic || 'General',
      tags: qna.tags?.join(', ') || '',
    });
    setEditingId(qna.id);
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        topic: form.category,
        difficulty: 'MEDIUM',
        question_text: form.question,
        expected_answer: form.answer,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      if (editingId) {
        await api.put(`/questions/${editingId}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      setShowModal(false);
      fetchQnAs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save Q&A');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this Q&A? This cannot be undone.')) return;
    try {
      await api.delete(`/questions/${id}`);
      fetchQnAs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading || !user || !isAdmin) return null;

  const filtered = qnas.filter((q) => {
    const matchCategory = filterCategory === 'All' || q.topic === filterCategory;
    const matchSearch = !search || q.question_text.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin Nav */}
      <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <Link href="/admin/questions" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4">
          Questions
        </Link>
        <Link href="/admin/users" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4">
          Users
        </Link>
        <Link href="/admin/experiences" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4">
          Experiences
        </Link>
        <span className="font-bold text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 pb-4 -mb-4">
          Q&A
        </span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Q&A Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage interview questions and answers</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Add Q&A</button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            className="input-field flex-1"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="input-field md:w-48"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option>All</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        {filtered.length} Q&A{filtered.length !== 1 ? 's' : ''} found
      </p>

      {pageLoading ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">No Q&As found</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((qna) => (
            <div key={qna.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2.5 py-0.5 rounded-full">
                      {qna.topic}
                    </span>
                    {qna.tags?.map((tag) => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 leading-relaxed">
                    Q: {qna.question_text}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                    A: {qna.expected_answer}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEdit(qna)}
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(qna.id)}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {editingId ? 'Edit Q&A' : 'Add Q&A'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none"
                >
                  &times;
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Question *
                  </label>
                  <textarea
                    className="input-field h-24 resize-none"
                    placeholder="Enter the question..."
                    value={form.question}
                    onChange={(e) => setForm({ ...form, question: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Answer *
                  </label>
                  <textarea
                    className="input-field h-32 resize-none"
                    placeholder="Enter the answer..."
                    value={form.answer}
                    onChange={(e) => setForm({ ...form, answer: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. react, hooks, performance"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit" className="btn-primary flex-1" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Update Q&A' : 'Add Q&A'}
                  </button>
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
