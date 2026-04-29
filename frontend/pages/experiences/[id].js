import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const outcomeClass = { SELECTED: 'badge-selected', REJECTED: 'badge-rejected', PENDING: 'badge-pending' };
const roundOutcomeClass = { CLEARED: 'badge-selected', NOT_CLEARED: 'badge-rejected', PENDING: 'badge-pending' };
const diffClass = { EASY: 'badge-easy', MEDIUM: 'badge-medium', HARD: 'badge-hard' };

const ROUND_TYPE_LABELS = {
  ONLINE_ASSESSMENT: 'Online Assessment', TECHNICAL: 'Technical',
  SYSTEM_DESIGN: 'System Design', HR: 'HR', MANAGERIAL: 'Managerial',
  CASE_STUDY: 'Case Study', GROUP_DISCUSSION: 'Group Discussion', OTHER: 'Other',
};
const QUESTION_TYPE_LABELS = {
  CODING: 'Coding', THEORETICAL: 'Theoretical', SYSTEM_DESIGN: 'System Design',
  BEHAVIOURAL: 'Behavioural', PUZZLE: 'Puzzle', OTHER: 'Other',
};

function StarDisplay({ value }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} className={`w-5 h-5 ${n <= value ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function QuestionCard({ question }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <span className="text-gray-400 font-mono text-sm shrink-0 mt-0.5">Q{question.question_number}.</span>
            <div>
              <p className="text-gray-800 font-medium text-sm">{question.question_text}</p>
              <div className="flex gap-1.5 mt-1.5 flex-wrap">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                  {QUESTION_TYPE_LABELS[question.question_type]}
                </span>
                {question.topic && (
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">{question.topic}</span>
                )}
                {question.difficulty && (
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${diffClass[question.difficulty]}`}>
                    {question.difficulty}
                  </span>
                )}
                <span className={`text-xs px-2 py-0.5 rounded font-medium ${question.was_answered ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {question.was_answered ? '✓ Answered' : '✗ Not answered'}
                </span>
              </div>
            </div>
          </div>
          <svg className={`w-4 h-4 text-gray-400 shrink-0 mt-1 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-200 p-4 space-y-3 bg-gray-50">
          {question.user_answer && (
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1">Your Answer</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap bg-blue-50 border border-blue-100 rounded p-3">{question.user_answer}</p>
            </div>
          )}
          {question.correct_answer && (
            <div>
              <p className="text-xs font-semibold text-green-700 mb-1">Correct / Ideal Answer</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap bg-green-50 border border-green-100 rounded p-3">{question.correct_answer}</p>
            </div>
          )}
          {question.notes && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-1">Notes</p>
              <p className="text-sm text-gray-600 italic">{question.notes}</p>
            </div>
          )}
          {!question.user_answer && !question.correct_answer && !question.notes && (
            <p className="text-sm text-gray-400 italic">No additional details provided.</p>
          )}
        </div>
      )}
    </div>
  );
}

function RoundAccordion({ round, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left p-5 bg-white hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-bold text-gray-900">
              Round {round.round_number}: {ROUND_TYPE_LABELS[round.round_type]}
            </span>
            {round.round_title && (
              <span className="text-gray-500 text-sm">— {round.round_title}</span>
            )}
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${roundOutcomeClass[round.outcome]}`}>
              {round.outcome.replace('_', ' ')}
            </span>
            {round.difficulty && (
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${diffClass[round.difficulty]}`}>
                {round.difficulty}
              </span>
            )}
            <span className="text-xs text-gray-400">
              {round.questions.length} question{round.questions.length !== 1 ? 's' : ''}
              {round.duration_minutes ? ` · ${round.duration_minutes} min` : ''}
            </span>
          </div>
          <svg className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-200 p-5 space-y-4 bg-gray-50">
          {round.experience_text && (
            <div className="p-4 bg-white border border-gray-200 rounded-lg">
              <p className="text-xs font-semibold text-gray-500 mb-1">Round Experience</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{round.experience_text}</p>
            </div>
          )}
          <div className="space-y-2">
            {round.questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExperienceDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { user, isAdmin } = useAuth();

  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/experiences/${id}`)
      .then(({ data }) => setExperience(data))
      .catch(() => setError('Experience not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const canEdit = user && (isAdmin || experience?.submitted_by === user.id);

  const handleDelete = async () => {
    if (!confirm('Delete this experience? This will also delete all rounds and questions.')) return;
    try {
      await api.delete(`/experiences/${id}`);
      router.push('/experiences');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) return <div className="text-center py-16 text-gray-500">Loading...</div>;
  if (error && !experience) return (
    <div className="text-center py-16">
      <p className="text-red-600 mb-4">{error}</p>
      <Link href="/experiences" className="btn-primary">Back to Experiences</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <Link href="/experiences" className="text-sm text-blue-600 hover:underline mb-4 block">← Back to Experiences</Link>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

      {/* Header card */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{experience.company}</h1>
            <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg">{experience.role}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${outcomeClass[experience.outcome]}`}>
              {experience.outcome}
            </span>
            {canEdit && (
              <div className="flex gap-2">
                <Link href={`/experiences/edit/${experience.id}`} className="btn-secondary text-xs sm:text-sm py-1.5">Edit</Link>
                <button onClick={handleDelete} className="btn-danger text-xs sm:text-sm py-1.5">Delete</button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <StarDisplay value={experience.difficulty_rating} />
          <span className="text-sm text-gray-500">Difficulty {experience.difficulty_rating}/5</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mb-4">
          <div>
            <span className="text-gray-500 block text-xs font-medium uppercase tracking-wide mb-0.5">Candidate</span>
            <span className="font-medium text-gray-800">{experience.candidate?.name}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs font-medium uppercase tracking-wide mb-0.5">Interview Date</span>
            <span className="font-medium text-gray-800">{new Date(experience.interview_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs font-medium uppercase tracking-wide mb-0.5">Total Rounds</span>
            <span className="font-medium text-gray-800">{experience.rounds?.length || 0}</span>
          </div>
        </div>

        {experience.overall_tips && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs font-semibold text-amber-700 mb-1">💡 Tips from the candidate</p>
            <p className="text-sm text-gray-700 leading-relaxed">{experience.overall_tips}</p>
          </div>
        )}
      </div>

      {/* Rounds */}
      {experience.rounds?.length > 0 ? (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Interview Rounds</h2>
          <div className="space-y-3">
            {experience.rounds.map((round, idx) => (
              <RoundAccordion key={round.id} round={round} defaultOpen={idx === 0} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-400">No rounds recorded for this experience.</div>
      )}
    </div>
  );
}
