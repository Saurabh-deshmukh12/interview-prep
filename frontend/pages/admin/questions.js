import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const TOPICS = ['DSA', 'React', 'JavaScript', 'Node.js', 'System Design', 'CSS', 'Optimization'];
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];

const emptyForm = {
  topic: 'DSA',
  difficulty: 'EASY',
  question_text: '',
  expected_answer: '',
  code_snippet: '',
  tags: '',
};

function AdminNav({ active }) {
  const links = [
    { href: '/admin/questions', label: 'Questions' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/experiences', label: 'Experiences' },
    { href: '/admin/qna', label: 'Q&A' },
  ];
  return (
    <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 overflow-x-auto">
      {links.map((l) =>
        l.label === active ? (
          <span key={l.href} className="font-bold text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 pb-4 -mb-4 whitespace-nowrap">
            {l.label}
          </span>
        ) : (
          <Link key={l.href} href={l.href} className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white pb-4 whitespace-nowrap">
            {l.label}
          </Link>
        )
      )}
    </div>
  );
}

export default function AdminQuestions() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  const [questions, setQuestions] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterTopic, setFilterTopic] = useState('All');

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/dashboard');
  }, [user, isAdmin, loading]);

  const fetchQuestions = async () => {
    try {
      const params = filterTopic !== 'All' ? { topic: filterTopic } : {};
      const { data } = await api.get('/questions', { params });
      setQuestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => { if (isAdmin) fetchQuestions(); }, [isAdmin, filterTopic]);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true); };
  const openEdit = (q) => {
    setForm({
      topic: q.topic,
      difficulty: q.difficulty,
      question_text: q.question_text,
      expected_answer: q.expected_answer,
      code_snippet: q.code_snippet || '',
      tags: q.tags?.join(', ') || '',
    });
    setEditingId(q.id);
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        code_snippet: form.code_snippet || null,
      };
      if (editingId) {
        await api.put(`/questions/${editingId}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      setShowModal(false);
      fetchQuestions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this question? This cannot be undone.')) return;
    try {
      await api.delete(`/questions/${id}`);
      fetchQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading || !user || !isAdmin) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AdminNav active="Questions" />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Questions</h1>
        <button onClick={openAdd} className="btn-primary">+ Add Question</button>
      </div>

      {/* Topic filter */}
      <div className="flex gap-3 mb-4 flex-wrap">
        {['All', ...TOPICS].map((t) => (
          <button
            key={t}
            onClick={() => setFilterTopic(t)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              filterTopic === t
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-blue-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {pageLoading ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">Loading...</div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200">Question</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-28">Topic</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-24">Difficulty</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-200 w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {questions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-gray-500 dark:text-gray-400">No questions found</td>
                </tr>
              ) : questions.map((q) => (
                <tr key={q.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="px-4 py-3 text-gray-800 dark:text-gray-200 max-w-md">
                    <p className="truncate">{q.question_text}</p>
                    {q.tags?.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {q.tags.map((tag) => (
                          <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                      {q.topic}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      q.difficulty === 'EASY' ? 'badge-easy' :
                      q.difficulty === 'MEDIUM' ? 'badge-medium' : 'badge-hard'
                    }`}>
                      {q.difficulty}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(q)} className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-xs">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(q.id)} className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium text-xs">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {editingId ? 'Edit Question' : 'Add Question'}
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Topic</label>
                    <select className="input-field" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                      {TOPICS.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty</label>
                    <select className="input-field" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                      {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Question *</label>
                  <textarea className="input-field h-24 resize-none" value={form.question_text} onChange={(e) => setForm({ ...form, question_text: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Expected Answer *</label>
                  <textarea className="input-field h-32 resize-none" value={form.expected_answer} onChange={(e) => setForm({ ...form, expected_answer: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Code Snippet (optional)</label>
                  <textarea className="input-field h-24 resize-none font-mono text-sm" value={form.code_snippet} onChange={(e) => setForm({ ...form, code_snippet: e.target.value })} placeholder="Optional code snippet..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags (comma-separated)</label>
                  <input type="text" className="input-field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="e.g. array, sorting, binary-search" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" className="btn-primary flex-1" disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Update Question' : 'Add Question'}
                  </button>
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
