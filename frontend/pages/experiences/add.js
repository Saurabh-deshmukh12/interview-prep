import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const ROUND_TYPES = [
  'ONLINE_ASSESSMENT', 'TECHNICAL', 'SYSTEM_DESIGN',
  'HR', 'MANAGERIAL', 'CASE_STUDY', 'GROUP_DISCUSSION', 'OTHER',
];
const ROUND_TYPE_LABELS = {
  ONLINE_ASSESSMENT: 'Online Assessment', TECHNICAL: 'Technical',
  SYSTEM_DESIGN: 'System Design', HR: 'HR', MANAGERIAL: 'Managerial',
  CASE_STUDY: 'Case Study', GROUP_DISCUSSION: 'Group Discussion', OTHER: 'Other',
};
const QUESTION_TYPES = ['CODING', 'THEORETICAL', 'SYSTEM_DESIGN', 'BEHAVIOURAL', 'PUZZLE', 'OTHER'];
const QUESTION_TYPE_LABELS = {
  CODING: 'Coding', THEORETICAL: 'Theoretical', SYSTEM_DESIGN: 'System Design',
  BEHAVIOURAL: 'Behavioural', PUZZLE: 'Puzzle', OTHER: 'Other',
};
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];
const OUTCOMES = ['SELECTED', 'REJECTED', 'PENDING'];
const ROUND_OUTCOMES = ['CLEARED', 'NOT_CLEARED', 'PENDING'];

const emptyQuestion = (num) => ({
  _key: Date.now() + Math.random(),
  question_number: num,
  question_text: '',
  question_type: 'CODING',
  topic: '',
  difficulty: '',
  was_answered: false,
  user_answer: '',
  correct_answer: '',
  notes: '',
});

const emptyRound = (num) => ({
  _key: Date.now() + Math.random(),
  round_number: num,
  round_type: 'TECHNICAL',
  round_title: '',
  duration_minutes: '',
  difficulty: '',
  outcome: 'CLEARED',
  experience_text: '',
  questions: [emptyQuestion(1)],
});

function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)}>
          <svg className={`w-7 h-7 ${n <= value ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400 transition-colors`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
      <span className="text-sm text-gray-500 ml-1 self-center">{value}/5</span>
    </div>
  );
}

function QuestionForm({ question, index, onChange, onRemove, canRemove }) {
  const update = (field, val) => onChange({ ...question, [field]: val });
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-gray-700 text-sm">Question {question.question_number}</span>
        {canRemove && (
          <button type="button" onClick={onRemove} className="text-red-500 hover:text-red-700 text-xs font-medium">Remove</button>
        )}
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Question Text *</label>
        <textarea className="input-field h-20 resize-none text-sm" placeholder="What was asked..." value={question.question_text} onChange={(e) => update('question_text', e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
          <select className="input-field text-sm" value={question.question_type} onChange={(e) => update('question_type', e.target.value)}>
            {QUESTION_TYPES.map((t) => <option key={t} value={t}>{QUESTION_TYPE_LABELS[t]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Topic</label>
          <input type="text" className="input-field text-sm" placeholder="e.g. Arrays, React Hooks" value={question.topic} onChange={(e) => update('topic', e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Difficulty</label>
          <select className="input-field text-sm" value={question.difficulty} onChange={(e) => update('difficulty', e.target.value)}>
            <option value="">— Not specified —</option>
            {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded" checked={question.was_answered} onChange={(e) => update('was_answered', e.target.checked)} />
            <span className="text-sm text-gray-700">I answered this</span>
          </label>
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Your Answer (optional)</label>
        <textarea className="input-field h-16 resize-none text-sm" placeholder="What you answered..." value={question.user_answer} onChange={(e) => update('user_answer', e.target.value)} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Correct / Ideal Answer (optional)</label>
        <textarea className="input-field h-16 resize-none text-sm" placeholder="The correct answer..." value={question.correct_answer} onChange={(e) => update('correct_answer', e.target.value)} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Notes (optional)</label>
        <textarea className="input-field h-12 resize-none text-sm" placeholder="Any extra notes..." value={question.notes} onChange={(e) => update('notes', e.target.value)} />
      </div>
    </div>
  );
}

function RoundForm({ round, onChange, onSave, onCancel }) {
  const update = (field, val) => onChange({ ...round, [field]: val });

  const addQuestion = () => {
    const nextNum = round.questions.length + 1;
    onChange({ ...round, questions: [...round.questions, emptyQuestion(nextNum)] });
  };

  const updateQuestion = (idx, updated) => {
    const qs = [...round.questions];
    qs[idx] = updated;
    onChange({ ...round, questions: qs });
  };

  const removeQuestion = (idx) => {
    const qs = round.questions.filter((_, i) => i !== idx).map((q, i) => ({ ...q, question_number: i + 1 }));
    onChange({ ...round, questions: qs });
  };

  return (
    <div className="card space-y-4">
      <h3 className="font-bold text-gray-900">Round {round.round_number} Details</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Round Type *</label>
          <select className="input-field" value={round.round_type} onChange={(e) => update('round_type', e.target.value)}>
            {ROUND_TYPES.map((t) => <option key={t} value={t}>{ROUND_TYPE_LABELS[t]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Round Title (optional)</label>
          <input type="text" className="input-field" placeholder="e.g. Coding Round 1" value={round.round_title} onChange={(e) => update('round_title', e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
          <input type="number" className="input-field" placeholder="e.g. 60" value={round.duration_minutes} onChange={(e) => update('duration_minutes', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
          <select className="input-field" value={round.difficulty} onChange={(e) => update('difficulty', e.target.value)}>
            <option value="">— Not specified —</option>
            {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Round Outcome *</label>
          <select className="input-field" value={round.outcome} onChange={(e) => update('outcome', e.target.value)}>
            {ROUND_OUTCOMES.map((o) => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">How did the round go? (optional)</label>
        <textarea className="input-field h-24 resize-none" placeholder="Describe your experience in this round..." value={round.experience_text} onChange={(e) => update('experience_text', e.target.value)} />
      </div>

      {/* Questions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-gray-800">Questions in this round</h4>
          <button type="button" onClick={addQuestion} className="text-sm text-blue-600 hover:text-blue-800 font-medium">+ Add Question</button>
        </div>
        <div className="space-y-3">
          {round.questions.map((q, idx) => (
            <QuestionForm
              key={q._key}
              question={q}
              index={idx}
              onChange={(updated) => updateQuestion(idx, updated)}
              onRemove={() => removeQuestion(idx)}
              canRemove={round.questions.length > 1}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onSave} className="btn-primary flex-1">Save Round</button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AddExperience() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState([]);

  // Step 1 state
  const [basicInfo, setBasicInfo] = useState({
    company: '', role: '', interview_date: '',
    difficulty_rating: 3, outcome: 'PENDING',
    overall_tips: '', submitted_for: '',
  });

  // Step 2 state
  const [rounds, setRounds] = useState([]);
  const [editingRound, setEditingRound] = useState(null); // null | 'new' | index
  const [draftRound, setDraftRound] = useState(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading]);

  useEffect(() => {
    if (isAdmin) {
      api.get('/admin/users').then(({ data }) => setUsers(data)).catch(console.error);
    }
  }, [isAdmin]);

  // ── Step 1 handlers ──
  const handleStep1Next = (e) => {
    e.preventDefault();
    setError('');
    if (!basicInfo.company || !basicInfo.role || !basicInfo.interview_date) {
      return setError('Company, role, and interview date are required');
    }
    setStep(2);
  };

  // ── Step 2 handlers ──
  const openNewRound = () => {
    setDraftRound(emptyRound(rounds.length + 1));
    setEditingRound('new');
  };

  const openEditRound = (idx) => {
    setDraftRound({ ...rounds[idx], questions: rounds[idx].questions.map((q) => ({ ...q })) });
    setEditingRound(idx);
  };

  const saveRound = () => {
    if (!draftRound.round_type || !draftRound.outcome) {
      return setError('Round type and outcome are required');
    }
    if (!draftRound.questions.some((q) => q.question_text.trim())) {
      return setError('At least one question with text is required');
    }
    setError('');
    if (editingRound === 'new') {
      setRounds([...rounds, draftRound]);
    } else {
      const updated = [...rounds];
      updated[editingRound] = draftRound;
      setRounds(updated);
    }
    setEditingRound(null);
    setDraftRound(null);
  };

  const deleteRound = (idx) => {
    const updated = rounds.filter((_, i) => i !== idx).map((r, i) => ({ ...r, round_number: i + 1 }));
    setRounds(updated);
  };

  const handleStep2Next = () => {
    if (rounds.length === 0) return setError('Add at least one round before continuing');
    setError('');
    setStep(3);
  };

  // ── Step 3 submit ──
  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...basicInfo,
        difficulty_rating: parseInt(basicInfo.difficulty_rating),
        rounds: rounds.map((r) => ({
          round_number: r.round_number,
          round_type: r.round_type,
          round_title: r.round_title || undefined,
          duration_minutes: r.duration_minutes ? parseInt(r.duration_minutes) : undefined,
          difficulty: r.difficulty || undefined,
          outcome: r.outcome,
          experience_text: r.experience_text || undefined,
          questions: r.questions.map((q) => ({
            question_number: q.question_number,
            question_text: q.question_text,
            question_type: q.question_type,
            topic: q.topic || undefined,
            difficulty: q.difficulty || undefined,
            was_answered: q.was_answered,
            user_answer: q.user_answer || undefined,
            correct_answer: q.correct_answer || undefined,
            notes: q.notes || undefined,
          })),
        })),
      };
      if (!isAdmin || !basicInfo.submitted_for) delete payload.submitted_for;

      await api.post('/experiences', payload);
      router.push('/experiences');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit experience');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return null;

  const difficultyColor = { EASY: 'badge-easy', MEDIUM: 'badge-medium', HARD: 'badge-hard' };
  const roundOutcomeColor = { CLEARED: 'badge-selected', NOT_CLEARED: 'badge-rejected', PENDING: 'badge-pending' };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <Link href="/experiences" className="text-sm text-blue-600 hover:underline mb-4 block">← Back to Experiences</Link>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Share Your Experience</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
              step === s ? 'bg-blue-600 text-white' : step > s ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {step > s ? '✓' : s}
            </div>
            <span className={`text-sm font-medium ${step === s ? 'text-blue-600' : 'text-gray-500'}`}>
              {s === 1 ? 'Basic Info' : s === 2 ? 'Rounds' : 'Review'}
            </span>
            {s < 3 && <div className="w-8 h-0.5 bg-gray-300" />}
          </div>
        ))}
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

      {/* ── STEP 1: Basic Info ── */}
      {step === 1 && (
        <form onSubmit={handleStep1Next} className="card space-y-5">
          {isAdmin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Submit on behalf of (Admin)</label>
              <select className="input-field" value={basicInfo.submitted_for} onChange={(e) => setBasicInfo({ ...basicInfo, submitted_for: e.target.value })}>
                <option value="">— Submit as yourself —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company *</label>
              <input type="text" className="input-field" placeholder="e.g. Google" value={basicInfo.company} onChange={(e) => setBasicInfo({ ...basicInfo, company: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role *</label>
              <input type="text" className="input-field" placeholder="e.g. Software Engineer" value={basicInfo.role} onChange={(e) => setBasicInfo({ ...basicInfo, role: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interview Date *</label>
              <input type="date" className="input-field" value={basicInfo.interview_date} onChange={(e) => setBasicInfo({ ...basicInfo, interview_date: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Outcome</label>
              <select className="input-field" value={basicInfo.outcome} onChange={(e) => setBasicInfo({ ...basicInfo, outcome: e.target.value })}>
                {OUTCOMES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Overall Difficulty</label>
            <StarRating value={basicInfo.difficulty_rating} onChange={(v) => setBasicInfo({ ...basicInfo, difficulty_rating: v })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Overall Tips (optional)</label>
            <textarea className="input-field h-24 resize-none" placeholder="Any general advice for candidates..." value={basicInfo.overall_tips} onChange={(e) => setBasicInfo({ ...basicInfo, overall_tips: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full py-3">Next: Add Rounds →</button>
        </form>
      )}

      {/* ── STEP 2: Rounds ── */}
      {step === 2 && (
        <div className="space-y-4">
          {/* Saved rounds */}
          {rounds.map((round, idx) => (
            <div key={round._key} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-900">Round {round.round_number}: {ROUND_TYPE_LABELS[round.round_type]}</span>
                    {round.round_title && <span className="text-gray-500 text-sm">— {round.round_title}</span>}
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roundOutcomeColor[round.outcome]}`}>
                      {round.outcome.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {round.questions.length} question{round.questions.length !== 1 ? 's' : ''}
                    {round.duration_minutes ? ` · ${round.duration_minutes} min` : ''}
                    {round.difficulty ? ` · ${round.difficulty}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEditRound(idx)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                  <button onClick={() => deleteRound(idx)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                </div>
              </div>
            </div>
          ))}

          {/* Round form */}
          {editingRound !== null && draftRound ? (
            <RoundForm
              round={draftRound}
              onChange={setDraftRound}
              onSave={saveRound}
              onCancel={() => { setEditingRound(null); setDraftRound(null); setError(''); }}
            />
          ) : (
            <button onClick={openNewRound} className="w-full border-2 border-dashed border-gray-300 rounded-xl py-4 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors font-medium">
              + Add Round
            </button>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
            <button onClick={handleStep2Next} className="btn-primary flex-1">Next: Review →</button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Review ── */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Summary card */}
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{basicInfo.company}</h2>
                <p className="text-gray-600">{basicInfo.role}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                basicInfo.outcome === 'SELECTED' ? 'badge-selected' :
                basicInfo.outcome === 'REJECTED' ? 'badge-rejected' : 'badge-pending'
              }`}>{basicInfo.outcome}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm mb-3">
              <div><span className="text-gray-500">Date:</span> <span className="font-medium">{basicInfo.interview_date}</span></div>
              <div><span className="text-gray-500">Difficulty:</span> <span className="font-medium">{'★'.repeat(basicInfo.difficulty_rating)}{'☆'.repeat(5 - basicInfo.difficulty_rating)}</span></div>
            </div>
            {basicInfo.overall_tips && (
              <div className="p-3 bg-blue-50 rounded-lg text-sm text-gray-700">
                <span className="font-semibold text-blue-700">Tips: </span>{basicInfo.overall_tips}
              </div>
            )}
            <button onClick={() => setStep(1)} className="text-blue-600 text-sm hover:underline mt-3 block">Edit basic info</button>
          </div>

          {/* Rounds summary */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">{rounds.length} Round{rounds.length !== 1 ? 's' : ''}</h3>
              <button onClick={() => setStep(2)} className="text-blue-600 text-sm hover:underline">Edit rounds</button>
            </div>
            {rounds.map((round) => (
              <div key={round._key} className="card">
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-semibold text-gray-900">Round {round.round_number}: {ROUND_TYPE_LABELS[round.round_type]}</span>
                  {round.round_title && <span className="text-gray-500 text-sm">— {round.round_title}</span>}
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roundOutcomeColor[round.outcome]}`}>
                    {round.outcome.replace('_', ' ')}
                  </span>
                  {round.difficulty && <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${difficultyColor[round.difficulty]}`}>{round.difficulty}</span>}
                </div>
                {round.experience_text && <p className="text-sm text-gray-600 mb-3">{round.experience_text}</p>}
                <div className="space-y-2">
                  {round.questions.map((q) => (
                    <div key={q._key} className="flex items-start gap-2 text-sm">
                      <span className="text-gray-400 font-mono w-5 shrink-0">Q{q.question_number}.</span>
                      <div>
                        <span className="text-gray-800">{q.question_text}</span>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{QUESTION_TYPE_LABELS[q.question_type]}</span>
                          {q.topic && <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">{q.topic}</span>}
                          {q.difficulty && <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${difficultyColor[q.difficulty]}`}>{q.difficulty}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-secondary flex-1">← Back</button>
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1 py-3">
              {submitting ? 'Submitting...' : 'Submit Experience ✓'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
