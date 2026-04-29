import Link from 'next/link';

const difficultyClass = {
  EASY: 'badge-easy',
  MEDIUM: 'badge-medium',
  HARD: 'badge-hard',
};

export default function QuestionCard({ question, showAnswer = false, onProgressUpdate }) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
            {question.topic}
          </span>
          <span className={difficultyClass[question.difficulty] || 'badge-medium'}>
            {question.difficulty}
          </span>
        </div>
        <span className="text-xs text-gray-400">{new Date(question.created_at).toLocaleDateString()}</span>
      </div>

      <p className="text-gray-800 font-medium mb-3 leading-relaxed">{question.question_text}</p>

      {question.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {question.tags.map((tag) => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {showAnswer && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-xs font-semibold text-green-700 mb-1">Expected Answer</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{question.expected_answer}</p>
        </div>
      )}

      {question.code_snippet && (
        <div className="mt-3 p-3 bg-gray-900 rounded-lg">
          <pre className="text-xs text-green-400 overflow-x-auto whitespace-pre-wrap">
            {question.code_snippet}
          </pre>
        </div>
      )}

      {onProgressUpdate && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => onProgressUpdate(question.id, 'GOT_IT')}
            className="flex-1 text-xs btn-success py-1.5"
          >
            ✓ Got it
          </button>
          <button
            onClick={() => onProgressUpdate(question.id, 'NEEDS_WORK')}
            className="flex-1 text-xs bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-1.5 px-2 rounded-lg transition-colors"
          >
            ⚡ Needs Work
          </button>
          <button
            onClick={() => onProgressUpdate(question.id, 'SKIPPED')}
            className="flex-1 text-xs btn-secondary py-1.5"
          >
            → Skip
          </button>
        </div>
      )}
    </div>
  );
}
