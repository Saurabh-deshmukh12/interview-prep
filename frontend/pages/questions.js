import { useEffect, useState } from 'react';
import api from '../utils/api';

const TOPICS = ['All', 'DSA', 'React', 'JavaScript', 'Node.js', 'System Design', 'CSS', 'Optimization'];
const DIFFICULTIES = ['All', 'EASY', 'MEDIUM', 'HARD'];
const difficultyClass = { EASY: 'badge-easy', MEDIUM: 'badge-medium', HARD: 'badge-hard' };

export default function Questions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const params = {};
        if (topic !== 'All') params.topic = topic;
        if (difficulty !== 'All') params.difficulty = difficulty;
        const { data } = await api.get('/questions', { params });
        setQuestions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [topic, difficulty]);

  const filtered = questions.filter((q) =>
    search ? q.question_text.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">Question Bank</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Browse and filter interview questions by topic and difficulty.</p>
      </div>

      {/* Filters */}
      <div className="card mb-4 sm:mb-6 p-4 sm:p-6">
        <div className="flex flex-col gap-3">
          <input type="text" className="input-field" placeholder="Search questions..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="flex flex-col sm:flex-row gap-3">
            <select className="input-field sm:w-48" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select className="input-field sm:w-40" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 sm:mb-4">
        {filtered.length} question{filtered.length !== 1 ? 's' : ''} found
      </p>

      {loading ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">Loading questions...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">No questions found for the selected filters.</div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {filtered.map((q) => (
            <div key={q.id} className="card hover:shadow-md transition-shadow p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-2">
                    <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                      {q.topic}
                    </span>
                    <span className={difficultyClass[q.difficulty] || 'badge-medium'}>{q.difficulty}</span>
                    {q.tags?.map((tag) => (
                      <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-gray-800 dark:text-gray-200 font-medium text-sm sm:text-base">{q.question_text}</p>
                </div>
                <button
                  onClick={() => setExpanded(expanded === q.id ? null : q.id)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0"
                >
                  {expanded === q.id ? 'Hide' : 'Answer'}
                </button>
              </div>

              {expanded === q.id && (
                <div className="mt-3 sm:mt-4 space-y-3">
                  <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-1">Expected Answer</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{q.expected_answer}</p>
                  </div>
                  {q.code_snippet && (
                    <div className="p-3 bg-gray-900 rounded-lg overflow-x-auto">
                      <pre className="text-xs text-green-400 whitespace-pre-wrap">{q.code_snippet}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
