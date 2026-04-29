const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@interviewprep.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@interviewprep.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 12);
  const regularUser = await prisma.user.upsert({
    where: { email: 'user@interviewprep.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'user@interviewprep.com',
      password: userPassword,
      role: 'USER',
    },
  });

  console.log('Users created:', admin.email, regularUser.email);

  // Sample questions
  const questions = [
    {
      topic: 'DSA',
      difficulty: 'EASY',
      question_text: 'What is the time complexity of binary search?',
      expected_answer: 'O(log n). Binary search divides the search space in half at each step, resulting in logarithmic time complexity.',
      tags: ['binary-search', 'complexity'],
    },
    {
      topic: 'DSA',
      difficulty: 'MEDIUM',
      question_text: 'Explain the difference between BFS and DFS. When would you use each?',
      expected_answer: 'BFS (Breadth-First Search) explores nodes level by level using a queue. DFS (Depth-First Search) explores as far as possible along each branch using a stack or recursion. Use BFS for shortest path in unweighted graphs. Use DFS for topological sorting, cycle detection, or when memory is a concern.',
      tags: ['graph', 'traversal', 'bfs', 'dfs'],
    },
    {
      topic: 'DSA',
      difficulty: 'HARD',
      question_text: 'Implement a function to find the longest palindromic substring.',
      expected_answer: 'Use dynamic programming or expand-around-center approach. The expand-around-center approach runs in O(n²) time and O(1) space.',
      code_snippet: `function longestPalindrome(s) {
  let start = 0, maxLen = 1;
  function expand(l, r) {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l + 1 > maxLen) { start = l; maxLen = r - l + 1; }
      l--; r++;
    }
  }
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.substring(start, start + maxLen);
}`,
      tags: ['string', 'dynamic-programming', 'palindrome'],
    },
    {
      topic: 'JavaScript',
      difficulty: 'EASY',
      question_text: 'What is the difference between == and === in JavaScript?',
      expected_answer: '== performs type coercion before comparison (loose equality), while === checks both value and type without coercion (strict equality). Example: 0 == "0" is true, but 0 === "0" is false.',
      tags: ['equality', 'type-coercion'],
    },
    {
      topic: 'JavaScript',
      difficulty: 'MEDIUM',
      question_text: 'Explain closures in JavaScript with an example.',
      expected_answer: 'A closure is a function that has access to variables from its outer scope even after the outer function has returned.',
      code_snippet: `function counter() {
  let count = 0;
  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count
  };
}`,
      tags: ['closures', 'scope', 'functions'],
    },
    {
      topic: 'JavaScript',
      difficulty: 'MEDIUM',
      question_text: 'What is the event loop in JavaScript and how does it work?',
      expected_answer: 'The event loop allows JavaScript to perform non-blocking operations despite being single-threaded. It checks the call stack and callback queue. Microtasks (Promises) have higher priority than macrotasks (setTimeout).',
      tags: ['event-loop', 'async', 'concurrency'],
    },
    {
      topic: 'React',
      difficulty: 'EASY',
      question_text: 'What is the difference between state and props in React?',
      expected_answer: 'Props are read-only data passed from parent to child. State is mutable data managed within a component. When state changes, the component re-renders.',
      tags: ['state', 'props', 'components'],
    },
    {
      topic: 'React',
      difficulty: 'MEDIUM',
      question_text: 'Explain the useEffect hook and its dependency array.',
      expected_answer: 'useEffect runs side effects after render. Empty array [] runs once on mount, no array runs after every render, with dependencies runs when those values change.',
      code_snippet: `useEffect(() => {
  fetchUser(userId);
  return () => { /* cleanup */ };
}, [userId]);`,
      tags: ['hooks', 'useEffect', 'lifecycle'],
    },
    {
      topic: 'React',
      difficulty: 'HARD',
      question_text: 'What are React Server Components and how do they differ from Client Components?',
      expected_answer: 'React Server Components render on the server, reducing bundle size. They can access databases directly but cannot use hooks or browser APIs. Client Components (marked "use client") support interactivity and hooks.',
      tags: ['server-components', 'next.js', 'performance'],
    },
    {
      topic: 'Node.js',
      difficulty: 'EASY',
      question_text: 'What is the difference between require() and import in Node.js?',
      expected_answer: 'require() is CommonJS (synchronous). import is ES Modules (static, tree-shakeable). require() can be called conditionally; import statements are hoisted.',
      tags: ['modules', 'commonjs', 'esm'],
    },
    {
      topic: 'Node.js',
      difficulty: 'MEDIUM',
      question_text: 'Explain the Node.js event-driven architecture and how streams work.',
      expected_answer: 'Node.js uses an event-driven, non-blocking I/O model. Streams process data in chunks (Readable, Writable, Duplex, Transform) rather than loading everything into memory.',
      tags: ['events', 'streams', 'architecture'],
    },
    {
      topic: 'System Design',
      difficulty: 'MEDIUM',
      question_text: 'How would you design a URL shortener like bit.ly?',
      expected_answer: 'Key components: API service, database for mappings, Redis cache for frequent lookups, load balancer. Use base62 encoding of auto-increment ID for short codes. Handle rate limiting and expiry.',
      tags: ['url-shortener', 'scalability', 'caching'],
    },
    {
      topic: 'System Design',
      difficulty: 'HARD',
      question_text: 'Design a distributed rate limiter that works across multiple servers.',
      expected_answer: 'Use Redis with sliding window or token bucket algorithm. Use Lua scripts for atomic operations. Store (tokens, last_refill_time) per user. Consider Redis cluster for HA.',
      tags: ['rate-limiting', 'distributed-systems', 'redis'],
    },
    {
      topic: 'CSS',
      difficulty: 'EASY',
      question_text: 'What is the CSS box model?',
      expected_answer: 'Every element is a box with: content, padding, border, and margin. box-sizing: border-box includes padding and border in the element\'s total width/height.',
      tags: ['box-model', 'layout'],
    },
    {
      topic: 'CSS',
      difficulty: 'MEDIUM',
      question_text: 'Explain Flexbox and when to use it vs CSS Grid.',
      expected_answer: 'Flexbox is one-dimensional (row or column). CSS Grid is two-dimensional. Use Flexbox for navigation bars and component-level alignment. Use Grid for page layouts and complex 2D arrangements.',
      tags: ['flexbox', 'grid', 'layout'],
    },
    {
      topic: 'Optimization',
      difficulty: 'MEDIUM',
      question_text: 'What are Core Web Vitals and how do you optimize them?',
      expected_answer: 'LCP (loading, target <2.5s), INP (interactivity, target <200ms), CLS (visual stability, target <0.1). Optimize with preloading, image optimization, CDN, reducing JS execution time.',
      tags: ['performance', 'web-vitals', 'optimization'],
    },
  ];

  for (const q of questions) {
    await prisma.question.create({
      data: { ...q, created_by: admin.id },
    });
  }

  console.log(`Created ${questions.length} questions`);

  // Sample interview experience with rounds and questions
  await prisma.interviewExperience.create({
    data: {
      submitted_by: regularUser.id,
      submitted_for: regularUser.id,
      company: 'Google',
      role: 'Software Engineer L4',
      difficulty_rating: 5,
      outcome: 'SELECTED',
      interview_date: new Date('2024-11-15'),
      overall_tips: 'Focus on communication while solving. Think out loud, clarify requirements before coding, and always discuss time/space complexity.',
      rounds: {
        create: [
          {
            round_number: 1,
            round_type: 'ONLINE_ASSESSMENT',
            round_title: 'Coding Assessment',
            duration_minutes: 90,
            difficulty: 'MEDIUM',
            outcome: 'CLEARED',
            experience_text: 'Two coding problems on HackerRank. First was a sliding window problem, second was a graph traversal.',
            questions: {
              create: [
                {
                  question_number: 1,
                  question_text: 'Given an array of integers, find the maximum sum subarray of size k.',
                  question_type: 'CODING',
                  topic: 'Arrays',
                  difficulty: 'MEDIUM',
                  was_answered: true,
                  user_answer: 'Used sliding window approach with O(n) time complexity.',
                  correct_answer: 'Sliding window: maintain a window of size k, slide it across the array tracking the sum.',
                  notes: 'Classic sliding window pattern.',
                },
                {
                  question_number: 2,
                  question_text: 'Find the number of connected components in an undirected graph.',
                  question_type: 'CODING',
                  topic: 'Graphs',
                  difficulty: 'MEDIUM',
                  was_answered: true,
                  user_answer: 'Used Union-Find (Disjoint Set Union) approach.',
                  correct_answer: 'Can use BFS/DFS or Union-Find. Union-Find is most efficient.',
                },
              ],
            },
          },
          {
            round_number: 2,
            round_type: 'SYSTEM_DESIGN',
            round_title: 'System Design Round',
            duration_minutes: 60,
            difficulty: 'HARD',
            outcome: 'CLEARED',
            experience_text: 'Asked to design Google Drive. Focused on storage, metadata, sharing, and sync.',
            questions: {
              create: [
                {
                  question_number: 1,
                  question_text: 'Design Google Drive — a cloud file storage and sharing system.',
                  question_type: 'SYSTEM_DESIGN',
                  topic: 'System Design',
                  difficulty: 'HARD',
                  was_answered: true,
                  user_answer: 'Discussed blob storage (S3), metadata DB, chunking large files, CDN for reads, and conflict resolution for sync.',
                  notes: 'Interviewer was happy with the chunking approach for large files.',
                },
              ],
            },
          },
          {
            round_number: 3,
            round_type: 'TECHNICAL',
            round_title: 'Coding Round — Trees & DP',
            duration_minutes: 45,
            difficulty: 'HARD',
            outcome: 'CLEARED',
            experience_text: 'Two hard LeetCode-style problems. One on binary trees, one on dynamic programming.',
            questions: {
              create: [
                {
                  question_number: 1,
                  question_text: 'Serialize and deserialize a binary tree.',
                  question_type: 'CODING',
                  topic: 'Trees',
                  difficulty: 'HARD',
                  was_answered: true,
                  user_answer: 'Used BFS with level-order traversal, null markers for missing nodes.',
                  correct_answer: 'BFS or DFS both work. Key is handling null nodes consistently.',
                },
                {
                  question_number: 2,
                  question_text: 'Given a string, find the length of the longest palindromic subsequence.',
                  question_type: 'CODING',
                  topic: 'Dynamic Programming',
                  difficulty: 'HARD',
                  was_answered: true,
                  user_answer: 'DP table where dp[i][j] = LPS length for substring s[i..j].',
                },
              ],
            },
          },
          {
            round_number: 4,
            round_type: 'HR',
            round_title: 'Googleyness & Leadership',
            duration_minutes: 45,
            difficulty: 'EASY',
            outcome: 'CLEARED',
            experience_text: 'Behavioral round focused on leadership, ambiguity, and collaboration.',
            questions: {
              create: [
                {
                  question_number: 1,
                  question_text: 'Tell me about a time you had to make a decision with incomplete information.',
                  question_type: 'BEHAVIOURAL',
                  topic: 'Leadership',
                  difficulty: 'EASY',
                  was_answered: true,
                  user_answer: 'Described a production incident where I had to roll back a deployment without full root cause analysis.',
                  notes: 'Use STAR format: Situation, Task, Action, Result.',
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.interviewExperience.create({
    data: {
      submitted_by: regularUser.id,
      submitted_for: regularUser.id,
      company: 'Meta',
      role: 'Frontend Engineer',
      difficulty_rating: 4,
      outcome: 'REJECTED',
      interview_date: new Date('2024-10-20'),
      overall_tips: 'Brush up on React internals and system design for frontend. They care a lot about product sense.',
      rounds: {
        create: [
          {
            round_number: 1,
            round_type: 'TECHNICAL',
            round_title: 'Phone Screen — JavaScript & React',
            duration_minutes: 45,
            difficulty: 'MEDIUM',
            outcome: 'CLEARED',
            experience_text: 'Mix of JavaScript fundamentals and React-specific questions.',
            questions: {
              create: [
                {
                  question_number: 1,
                  question_text: 'Explain how the virtual DOM works in React.',
                  question_type: 'THEORETICAL',
                  topic: 'React',
                  difficulty: 'MEDIUM',
                  was_answered: true,
                  user_answer: 'React maintains a virtual DOM tree. On state change, it creates a new virtual tree, diffs it with the previous one (reconciliation), and applies minimal DOM updates.',
                },
                {
                  question_number: 2,
                  question_text: 'Implement a debounce function from scratch.',
                  question_type: 'CODING',
                  topic: 'JavaScript',
                  difficulty: 'MEDIUM',
                  was_answered: true,
                  user_answer: 'function debounce(fn, delay) { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; }',
                  correct_answer: 'Use closure to hold a timer reference. Clear and reset on each call.',
                },
              ],
            },
          },
          {
            round_number: 2,
            round_type: 'SYSTEM_DESIGN',
            round_title: 'Frontend System Design',
            duration_minutes: 60,
            difficulty: 'HARD',
            outcome: 'NOT_CLEARED',
            experience_text: 'Asked to design the Facebook News Feed frontend. Struggled with infinite scroll and real-time updates.',
            questions: {
              create: [
                {
                  question_number: 1,
                  question_text: 'Design the frontend architecture for Facebook News Feed.',
                  question_type: 'SYSTEM_DESIGN',
                  topic: 'Frontend Architecture',
                  difficulty: 'HARD',
                  was_answered: true,
                  user_answer: 'Discussed virtualized list, pagination vs infinite scroll, WebSocket for real-time updates, and optimistic UI.',
                  notes: 'Should have gone deeper on performance — specifically windowing with react-virtual.',
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log('Sample experiences with rounds and questions created');
  console.log('\n✅ Seed complete!');
  console.log('Admin: admin@interviewprep.com / admin123');
  console.log('User:  user@interviewprep.com / user123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
