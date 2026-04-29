const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// POST /api/mock/start
const startMockSession = async (req, res) => {
  const { topics, duration_minutes } = req.body;
  const user_id = req.user.id;

  if (!topics || !Array.isArray(topics) || topics.length === 0) {
    return res.status(400).json({ message: 'topics array is required' });
  }
  if (!duration_minutes) {
    return res.status(400).json({ message: 'duration_minutes is required' });
  }

  try {
    // Fetch questions for the given topics (no repeats within session)
    const questions = await prisma.question.findMany({
      where: { topic: { in: topics } },
    });

    if (questions.length === 0) {
      return res.status(404).json({ message: 'No questions found for the selected topics' });
    }

    // Shuffle and pick up to 20 questions
    const shuffled = questions.sort(() => Math.random() - 0.5).slice(0, 20);

    const session = await prisma.mockSession.create({
      data: {
        user_id,
        topics,
        duration_minutes,
        questions: {
          create: shuffled.map((q) => ({ question_id: q.id })),
        },
      },
      include: {
        questions: { include: { question: true } },
      },
    });

    res.status(201).json({ message: 'Mock session started', session });
  } catch (error) {
    console.error('Start mock session error:', error);
    res.status(500).json({ message: 'Server error starting mock session' });
  }
};

// POST /api/mock/submit
const submitMockSession = async (req, res) => {
  const { session_id, answers, score } = req.body;
  // answers: [{ mock_session_question_id, user_answer, is_correct }]

  if (!session_id) {
    return res.status(400).json({ message: 'session_id is required' });
  }

  try {
    const session = await prisma.mockSession.findUnique({
      where: { id: session_id },
      include: { questions: true },
    });

    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update each answer
    if (answers && Array.isArray(answers)) {
      for (const ans of answers) {
        await prisma.mockSessionQuestion.update({
          where: { id: ans.mock_session_question_id },
          data: {
            user_answer: ans.user_answer || null,
            is_correct: ans.is_correct !== undefined ? ans.is_correct : null,
          },
        });
      }
    }

    // Mark session as completed
    const updated = await prisma.mockSession.update({
      where: { id: session_id },
      data: { score: score || 0, completed_at: new Date() },
      include: { questions: { include: { question: true } } },
    });

    res.json({ message: 'Mock session submitted', session: updated });
  } catch (error) {
    console.error('Submit mock session error:', error);
    res.status(500).json({ message: 'Server error submitting mock session' });
  }
};

// GET /api/mock/sessions/:userId
const getUserSessions = async (req, res) => {
  const { userId } = req.params;

  if (req.user.role !== 'ADMIN' && req.user.id !== userId) {
    return res.status(403).json({ message: 'Access denied' });
  }

  try {
    const sessions = await prisma.mockSession.findMany({
      where: { user_id: userId },
      orderBy: { completed_at: 'desc' },
    });
    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Server error fetching sessions' });
  }
};

// GET /api/mock/sessions/:sessionId/details
const getSessionDetails = async (req, res) => {
  try {
    const session = await prisma.mockSession.findUnique({
      where: { id: req.params.sessionId },
      include: {
        questions: { include: { question: true } },
        user: { select: { id: true, name: true } },
      },
    });

    if (!session) return res.status(404).json({ message: 'Session not found' });

    if (req.user.role !== 'ADMIN' && req.user.id !== session.user_id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(session);
  } catch (error) {
    console.error('Get session details error:', error);
    res.status(500).json({ message: 'Server error fetching session details' });
  }
};

module.exports = { startMockSession, submitMockSession, getUserSessions, getSessionDetails };
