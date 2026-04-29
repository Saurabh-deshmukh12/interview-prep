const TOPICS = ['DSA', 'React', 'JavaScript', 'Node.js', 'System Design', 'CSS', 'Optimization'];

export default function TopicSelector({ selected, onSelect, multiple = false }) {
  const handleClick = (topic) => {
    if (multiple) {
      if (selected.includes(topic)) {
        onSelect(selected.filter((t) => t !== topic));
      } else {
        onSelect([...selected, topic]);
      }
    } else {
      onSelect(topic);
    }
  };

  const isSelected = (topic) =>
    multiple ? selected.includes(topic) : selected === topic;

  return (
    <div className="flex flex-wrap gap-2">
      {TOPICS.map((topic) => (
        <button
          key={topic}
          onClick={() => handleClick(topic)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
            isSelected(topic)
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600'
          }`}
        >
          {topic}
        </button>
      ))}
    </div>
  );
}

export { TOPICS };
