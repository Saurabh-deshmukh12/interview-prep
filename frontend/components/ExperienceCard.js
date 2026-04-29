import Link from 'next/link';

const outcomeClass = {
  SELECTED: 'badge-selected',
  REJECTED: 'badge-rejected',
  PENDING: 'badge-pending',
};

export default function ExperienceCard({ experience }) {
  const stars = Array.from({ length: 5 }, (_, i) => i < experience.difficulty_rating);
  const roundCount = experience._count?.rounds ?? experience.rounds?.length ?? 0;

  return (
    <Link href={`/experiences/${experience.id}`}>
      <div className="card hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-lg truncate">{experience.company}</h3>
            <p className="text-gray-600 text-sm truncate">{experience.role}</p>
          </div>
          <span className={`ml-2 shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full ${outcomeClass[experience.outcome] || 'badge-pending'}`}>
            {experience.outcome}
          </span>
        </div>

        <div className="flex items-center gap-1 mb-3">
          {stars.map((filled, i) => (
            <svg
              key={i}
              className={`w-4 h-4 ${filled ? 'text-yellow-400' : 'text-gray-300'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
          <span className="text-xs text-gray-500 ml-1">Difficulty {experience.difficulty_rating}/5</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-500 mt-auto pt-3 border-t border-gray-100">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            {roundCount} round{roundCount !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {experience.candidate?.name || 'Anonymous'}
          </span>
          <span className="ml-auto">
            {new Date(experience.interview_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>
    </Link>
  );
}
