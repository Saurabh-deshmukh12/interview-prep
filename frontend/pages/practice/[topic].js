import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import CodeEditor from '../../components/CodeEditor';

export default function PracticeTopic() {
  const router = useRouter();
  const { topic } = router.query;
  const { user, loading } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [progress, setProgress] = useState({});
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [useCodeEditor, setUseCodeEditor] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading]);

  useEffect(() => {
    if (!topic || !user) return;
    const fetchData = async () => {
      setPageLoading(true);
      try {
        const [qRes, pRes] = await Promise.all([
          api.get(`/practice/${encodeURIComponent(topic)}`),
          api.get(`/practice/progress/${user.id}`),
        ]);
        setQuestions(qRes.data);
        const progressMap = {};
        pRes.data.forEach((p) => { progressMap[p.question_id] = p.status; });
        setProgress(progressMap);
      } catch (err) {
        console.error(err);
      } finally {
        setPageLoading(false);
      }
    };
    fetchData();
  }, [topic, user]);

  const currentQuestion = questions[currentIndex];

  const handleProgressUpdate = async (status) => {
    if (!currentQuestion) return;
    setSaving(true);
    try {
      await api.post('/practice/progress', { question_id: currentQuestion.id, status });
      setProgress((prev) => ({ ...prev, [currentQuestion.id]: status }));
      setTimeout(() => {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex((i) => i + 1);
          setAnswer('');
          setShowAnswer(false);
        }
      }, 500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const gotItCount = questions.filter((q) => progress[q.id] === 'GOT_IT').length;
  const progressPercent = questions.length > 0 ? Math.round((gotItCount / questions.length) * 100) : 0;

  if (loading || !user) return null;
  if (pageLoading) return <div className="text-center py-16 text-gray-500 dark:text-gray-400">Loading questions...</div>;

  if (questions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">No questions found for: <strong>{topic}</strong></p>
        <Link href="/dashboard" className="btn-primary">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-4 sm:mb-6 gap-2">
        <div>
          <Link href="/dashboard" className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 hover:underline mb-1 block">← Dashboard</Link>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Practice: {topic}</h1>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">{currentIndex + 1} / {questions.length}</p>
          <p className="text-xs text-green-600 dark:text-green-400 font-medium">{gotItCount} mastered</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 sm:mb-6">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>Progress</span><span>{progressPercent}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {/* Question Navigation dots */}
      <div className="flex gap-1 mb-4 sm:mb-6 flex-wrap">
        {questions.map((q, i) => (
          <button key={q.id} onClick={() => { setCurrentIndex(i); setAnswer(''); setShowAnswer(false); }}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded text-xs font-medium transition-colors ${
              i === currentIndex ? 'bg-blue-600 text-white' :
              progress[q.id] === 'GOT_IT' ? 'bg-green-500 text-white' :
              progress[q.id] === 'NEEDS_WORK' ? 'bg-yellow-400 text-white' :
              progress[q.id] === 'SKIPPED' ? 'bg-gray-400 text-white' :
              'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <div className="card mb-4 p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-3 sm:mb-4 flex-wrap">
            <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 rounded-full">{currentQuestion.topic}</span>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              currentQuestion.difficulty === 'EASY' ? 'badge-easy' :
              currentQuestion.difficulty === 'MEDIUM' ? 'badge-medium' : 'badge-hard'
            }`}>{currentQuestion.difficulty}</span>
            {progress[currentQuestion.id] && (
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                progress[currentQuestion.id] === 'GOT_IT' ? 'badge-easy' :
                progress[currentQuestion.id] === 'NEEDS_WORK' ? 'badge-medium' : 'badge-pending'
              }`}>{progress[currentQuestion.id].replace('_', ' ')}</span>
            )}
          </div>

          <p className="text-gray-900 dark:text-white font-medium text-base sm:text-lg mb-4 leading-relaxed">{currentQuestion.question_text}</p>

          {currentQuestion.code_snippet && (
            <div className="mb-4 p-3 bg-gray-900 rounded-lg overflow-x-auto">
              <pre className="text-xs text-green-400 whitespace-pre-wrap">{currentQuestion.code_snippet}</pre>
            </div>
          )}

          {/* Answer Input */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Your Answer</label>
              <button onClick={() => setUseCodeEditor(!useCodeEditor)} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                {useCodeEditor ? 'Switch to Text' : 'Code Editor'}
              </button>
            </div>
            {useCodeEditor ? (
              <CodeEditor value={answer} onChange={setAnswer} height="180px" />
            ) : (
              <textarea className="input-field h-28 sm:h-32 resize-none" placeholder="Type your answer here..."
                value={answer} onChange={(e) => setAnswer(e.target.value)} />
            )}
          </div>

          <button onClick={() => setShowAnswer(!showAnswer)} className="btn-secondary w-full mb-4 text-sm sm:text-base">
            {showAnswer ? 'Hide Expected Answer' : 'Show Expected Answer'}
          </button>

          {showAnswer && (
            <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg mb-4">
              <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2">Expected Answer</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{currentQuestion.expected_answer}</p>
            </div>
          )}

          {/* Progress Buttons */}
          <div className="flex gap-2 sm:gap-3">
            <button onClick={() => handleProgressUpdate('GOT_IT')} disabled={saving} className="flex-1 btn-success text-xs sm:text-sm py-2 sm:py-2">
              ✓ Got It
            </button>
            <button onClick={() => handleProgressUpdate('NEEDS_WORK')} disabled={saving}
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-2 sm:px-4 rounded-lg transition-colors disabled:opacity-50 text-xs sm:text-sm">
              ⚡ Needs Work
            </button>
            <button onClick={() => handleProgressUpdate('SKIPPED')} disabled={saving} className="flex-1 btn-secondary text-xs sm:text-sm py-2">
              → Skip
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between gap-2">
        <button onClick={() => { setCurrentIndex((i) => Math.max(0, i - 1)); setAnswer(''); setShowAnswer(false); }}
          disabled={currentIndex === 0} className="btn-secondary disabled:opacity-40 text-sm">
          ← Previous
        </button>
        <button onClick={() => { setCurrentIndex((i) => Math.min(questions.length - 1, i + 1)); setAnswer(''); setShowAnswer(false); }}
          disabled={currentIndex === questions.length - 1} className="btn-primary text-sm">
          Next →
        </button>
      </div>
    </div>
  );
}
