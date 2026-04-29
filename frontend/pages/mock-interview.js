import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import TopicSelector from '../components/TopicSelector';
import MockTimer from '../components/MockTimer';
import CodeEditor from '../components/CodeEditor';

const DURATIONS = [30, 45, 60];
const STAGES = { SETUP: 'setup', ACTIVE: 'active', RESULTS: 'results' };

export default function MockInterview() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [stage, setStage] = useState(STAGES.SETUP);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [duration, setDuration] = useState(30);
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [useCodeEditor, setUseCodeEditor] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selfMarks, setSelfMarks] = useState({});

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading]);

  const startSession = async () => {
    if (selectedTopics.length === 0) return setError('Please select at least one topic');
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/mock/start', { topics: selectedTopics, duration_minutes: duration });
      setSession(data.session);
      setStage(STAGES.ACTIVE);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start session');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const answerPayload = session.questions.map((sq) => ({
        mock_session_question_id: sq.id,
        user_answer: answers[sq.id] || '',
        is_correct: selfMarks[sq.id] || false,
      }));
      const correctCount = Object.values(selfMarks).filter(Boolean).length;
      const score = Math.round((correctCount / session.questions.length) * 100);
      const { data } = await api.post('/mock/submit', { session_id: session.id, answers: answerPayload, score });
      setSession(data.session);
      setStage(STAGES.RESULTS);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit session');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return null;

  const currentSQ = session?.questions[currentIndex];

  // ── SETUP ──
  if (stage === STAGES.SETUP) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">Mock Interview</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 text-sm sm:text-base">Simulate a real interview with a timed session.</p>

        {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">{error}</div>}

        <div className="card space-y-5 sm:space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Select Topics</label>
            <TopicSelector selected={selectedTopics} onSelect={setSelectedTopics} multiple />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Duration</label>
            <div className="flex gap-2 sm:gap-3">
              {DURATIONS.map((d) => (
                <button key={d} onClick={() => setDuration(d)}
                  className={`flex-1 py-2.5 sm:py-3 rounded-lg font-semibold text-sm border transition-all ${
                    duration === d ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-blue-400'
                  }`}>
                  {d} min
                </button>
              ))}
            </div>
          </div>
          <button onClick={startSession} disabled={submitting} className="btn-primary w-full py-3 text-base">
            {submitting ? 'Starting...' : 'Start Interview →'}
          </button>
        </div>
      </div>
    );
  }

  // ── ACTIVE ──
  if (stage === STAGES.ACTIVE) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2 flex-wrap">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Mock Interview</h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Q {currentIndex + 1} / {session.questions.length}</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <MockTimer durationMinutes={duration} onTimeUp={handleSubmit} />
            <button onClick={handleSubmit} disabled={submitting} className="btn-danger text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4">
              {submitting ? 'Submitting...' : 'Submit All'}
            </button>
          </div>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">{error}</div>}

        {/* Question Nav */}
        <div className="flex gap-1 mb-4 flex-wrap">
          {session.questions.map((sq, i) => (
            <button key={sq.id} onClick={() => setCurrentIndex(i)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded text-xs font-medium transition-colors ${
                i === currentIndex ? 'bg-blue-600 text-white' :
                answers[sq.id] ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}>
              {i + 1}
            </button>
          ))}
        </div>

        {currentSQ && (
          <div className="card p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-3 sm:mb-4 flex-wrap">
              <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 rounded-full">{currentSQ.question.topic}</span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                currentSQ.question.difficulty === 'EASY' ? 'badge-easy' :
                currentSQ.question.difficulty === 'MEDIUM' ? 'badge-medium' : 'badge-hard'
              }`}>{currentSQ.question.difficulty}</span>
            </div>
            <p className="text-gray-900 dark:text-white font-medium text-base sm:text-lg mb-4 leading-relaxed">{currentSQ.question.question_text}</p>
            {currentSQ.question.code_snippet && (
              <div className="mb-4 p-3 bg-gray-900 rounded-lg overflow-x-auto">
                <pre className="text-xs text-green-400 whitespace-pre-wrap">{currentSQ.question.code_snippet}</pre>
              </div>
            )}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Your Answer</label>
                <button onClick={() => setUseCodeEditor(!useCodeEditor)} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                  {useCodeEditor ? 'Text Mode' : 'Code Editor'}
                </button>
              </div>
              {useCodeEditor ? (
                <CodeEditor value={answers[currentSQ.id] || ''} onChange={(val) => setAnswers((prev) => ({ ...prev, [currentSQ.id]: val }))} height="180px" />
              ) : (
                <textarea className="input-field h-28 sm:h-36 resize-none" placeholder="Type your answer..."
                  value={answers[currentSQ.id] || ''} onChange={(e) => setAnswers((prev) => ({ ...prev, [currentSQ.id]: e.target.value }))} />
              )}
            </div>
            <div className="flex justify-between gap-2">
              <button onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))} disabled={currentIndex === 0} className="btn-secondary disabled:opacity-40 text-sm">← Prev</button>
              <button onClick={() => setCurrentIndex((i) => Math.min(session.questions.length - 1, i + 1))} disabled={currentIndex === session.questions.length - 1} className="btn-primary text-sm">Next →</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── RESULTS ──
  if (stage === STAGES.RESULTS) {
    const totalQ = session.questions.length;
    const markedCorrect = Object.values(selfMarks).filter(Boolean).length;
    const score = Math.round((markedCorrect / totalQ) * 100);

    return (
      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">Interview Complete!</h1>
          <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <span className="text-2xl sm:text-3xl font-bold text-blue-700 dark:text-blue-300">{score}%</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">{markedCorrect} of {totalQ} questions marked correct</p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {session.questions.map((sq, i) => (
            <div key={sq.id} className="card p-4 sm:p-6">
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-gray-500 dark:text-gray-400">Q{i + 1}</span>
                  <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">{sq.question.topic}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">Correct?</span>
                  <button onClick={() => setSelfMarks((prev) => ({ ...prev, [sq.id]: !prev[sq.id] }))}
                    className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors text-xs ${
                      selfMarks[sq.id] ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 dark:border-gray-600 hover:border-green-400'
                    }`}>
                    {selfMarks[sq.id] && '✓'}
                  </button>
                </div>
              </div>
              <p className="font-medium text-gray-800 dark:text-gray-200 mb-3 text-sm sm:text-base">{sq.question.question_text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">Your Answer</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {answers[sq.id] || <span className="text-gray-400 italic">No answer provided</span>}
                  </p>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-1">Expected Answer</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{sq.question.expected_answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => setStage(STAGES.SETUP)} className="btn-primary w-full sm:w-auto">Start New Session</button>
          <button onClick={() => router.push('/dashboard')} className="btn-secondary w-full sm:w-auto">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return null;
}
