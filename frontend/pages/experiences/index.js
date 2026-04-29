import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import ExperienceCard from '../../components/ExperienceCard';

const OUTCOMES = ['All', 'SELECTED', 'REJECTED', 'PENDING'];

export default function Experiences() {
  const { user } = useAuth();
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState('');
  const [outcome, setOutcome] = useState('All');
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchExperiences = async () => {
      setLoading(true);
      try {
        const params = {};
        if (outcome !== 'All') params.outcome = outcome;
        if (role) params.role = role;
        // Use company filter param for server-side filtering
        if (company) params.company = company;
        const { data } = await api.get('/experiences', { params });
        setExperiences(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExperiences();
  }, [company, outcome, role]);

  // Client-side search on top of server filters
  const filtered = search
    ? experiences.filter((e) =>
        e.company.toLowerCase().includes(search.toLowerCase()) ||
        e.role.toLowerCase().includes(search.toLowerCase())
      )
    : experiences;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1">Interview Experiences</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Real round-by-round experiences shared by candidates.</p>
        </div>
        {user && (
          <Link href="/experiences/add" className="btn-primary shrink-0 text-sm sm:text-base">+ Share Experience</Link>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-4 sm:mb-6 p-4 sm:p-6">
        <div className="flex flex-col gap-3">
          <input type="text" className="input-field" placeholder="Search by company or role..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="flex flex-col sm:flex-row gap-3">
            <input type="text" className="input-field sm:flex-1" placeholder="Filter by company..."
              value={company} onChange={(e) => setCompany(e.target.value)} />
            <input type="text" className="input-field sm:flex-1" placeholder="Filter by role..."
              value={role} onChange={(e) => setRole(e.target.value)} />
            <select className="input-field sm:w-44" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
              {OUTCOMES.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        {filtered.length} experience{filtered.length !== 1 ? 's' : ''} found
      </p>

      {loading ? (
        <div className="text-center py-16 text-gray-500">Loading experiences...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No experiences found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((exp) => (
            <ExperienceCard key={exp.id} experience={exp} />
          ))}
        </div>
      )}
    </div>
  );
}
