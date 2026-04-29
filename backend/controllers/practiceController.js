const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/practice/:topic
const getQuestionsByTopic = async (req, res) => {
  const { topic } = req.params;

  try {
    const questions = await prisma.question.findMany({
      where: { topic: { contains: topic, mode: 'insensitive' } },
      orderBy: { created_at: 'asc' },
    });
    res.json(questions);
  } catch (error) {
    console.error('Get practice questions error:', error);
    res.status(500).json({ message: 'Server error fetching practice questions' });
  }
};

// POST /api/practice/progress
const saveProgress = async (req, res) => {
  const { question_id, status } = req.body;
  const user_id = req.user.id;

  if (!question_id || !status) {
    return res.status(400).json({ message: 'question_id and status are required' });
  }

  const validStatuses = ['GOT_IT', 'NEEDS_WORK', 'SKIPPED'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status. Must be GOT_IT, NEEDS_WORK, or SKIPPED' });
  }

  try {
    const progress = await prisma.userProgress.upsert({
      where: { user_id_question_id: { user_id, question_id } },
      update: { status },
      create: { user_id, question_id, status },
    });
    res.json({ message: 'Progress saved', progress });
  } catch (error) {
    console.error('Save progress error:', error);
    res.status(500).json({ message: 'Server error saving progress' });
  }
};

// GET /api/practice/progress/:userId
const getUserProgress = async (req, res) => {
  const { userId } = req.params;

  // Users can only view their own progress; admins can view anyone's
  if (req.user.role !== 'ADMIN' && req.user.id !== userId) {
    return res.status(403).json({ message: 'Access denied' });
  }

  try {
    const progress = await prisma.userProgress.findMany({
      where: { user_id: userId },
      include: { question: true },
      orderBy: { updated_at: 'desc' },
    });
    res.json(progress);
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error fetching progress' });
  }
};

module.exports = { getQuestionsByTopic, saveProgress, getUserProgress };
