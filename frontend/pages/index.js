import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '📚', title: 'Question Bank', description: 'Browse hundreds of interview questions across DSA, React, JavaScript, Node.js, System Design, and more.' },
  { icon: '💻', title: 'Practice Mode', description: 'Practice questions by topic with a built-in code editor. Track your progress as you go.' },
  { icon: '⏱️', title: 'Mock Interviews', description: 'Simulate real interview conditions with timed sessions across multiple topics.' },
  { icon: '🗣️', title: 'Interview Experiences', description: 'Read and share real interview experiences from candidates at top companies.' },
];

const topics = ['DSA', 'React', 'JavaScript', 'Node.js', 'System Design', 'CSS', 'Optimization'];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="dark:bg-gray-950">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 sm:mb-6 leading-tight">
            Ace Your Next
            <span className="text-blue-300"> Technical Interview</span>
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-blue-100 mb-8 sm:mb-10 max-w-2xl mx-auto px-2">
            Practice coding questions, take mock interviews, and learn from real interview experiences — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4 sm:px-0">
            {user ? (
              <Link href="/dashboard" className="bg-white text-blue-700 font-bold py-3 px-8 rounded-xl hover:bg-blue-50 transition-colors text-base sm:text-lg">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link href="/register" className="bg-white text-blue-700 font-bold py-3 px-8 rounded-xl hover:bg-blue-50 transition-colors text-base sm:text-lg">
                  Get Started Free
                </Link>
                <Link href="/login" className="border-2 border-white text-white font-bold py-3 px-8 rounded-xl hover:bg-white hover:text-blue-700 transition-colors text-base sm:text-lg">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 dark:text-white mb-8 sm:mb-12">
          Everything you need to prepare
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((f) => (
            <div key={f.title} className="card text-center hover:shadow-md transition-shadow">
              <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">{f.icon}</div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base sm:text-lg mb-2">{f.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Topics */}
      <section className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6 sm:mb-8">Topics Covered</h2>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {topics.map((topic) => (
              <span key={topic} className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold px-4 sm:px-5 py-2 rounded-full text-sm border border-blue-200 dark:border-blue-700">
                {topic}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="bg-blue-600 text-white">
          <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Ready to start preparing?</h2>
            <p className="text-blue-100 mb-6 sm:mb-8 text-base sm:text-lg">Join thousands of developers who have landed their dream jobs.</p>
            <Link href="/register" className="bg-white text-blue-700 font-bold py-3 px-8 sm:px-10 rounded-xl hover:bg-blue-50 transition-colors text-base sm:text-lg">
              Create Free Account
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
