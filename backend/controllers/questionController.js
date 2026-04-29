const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/questions
const getQuestions = async (req, res) => {
  const { topic, difficulty, tags } = req.query;

  const filters = {};
  if (topic) filters.topic = { contains: topic, mode: 'insensitive' };
  if (difficulty) filters.difficulty = difficulty.toUpperCase();
  if (tags) {
    const tagArray = tags.split(',').map((t) => t.trim());
    filters.tags = { hasSome: tagArray };
  }

  try {
    const questions = await prisma.question.findMany({
      where: filters,
      include: { creator: { select: { id: true, name: true } } },
      orderBy: { created_at: 'desc' },
    });
    res.json(questions);
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Server error fetching questions' });
  }
};

// GET /api/questions/:id
const getQuestionById = async (req, res) => {
  try {
    const question = await prisma.question.findUnique({
      where: { id: req.params.id },
      include: { creator: { select: { id: true, name: true } } },
    });
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ message: 'Server error fetching question' });
  }
};

// POST /api/questions — admin only
const createQuestion = async (req, res) => {
  const { topic, difficulty, question_text, expected_answer, code_snippet, tags } = req.body;

  if (!topic || !difficulty || !question_text || !expected_answer) {
    return res.status(400).json({ message: 'topic, difficulty, question_text, and expected_answer are required' });
  }

  try {
    const question = await prisma.question.create({
      data: {
        topic,
        difficulty: difficulty.toUpperCase(),
        question_text,
        expected_answer,
        code_snippet: code_snippet || null,
        tags: tags || [],
        created_by: req.user.id,
      },
    });
    res.status(201).json({ message: 'Question created', question });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ message: 'Server error creating question' });
  }
};

// PUT /api/questions/:id — admin only
const updateQuestion = async (req, res) => {
  const { topic, difficulty, question_text, expected_answer, code_snippet, tags } = req.body;

  try {
    const existing = await prisma.question.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Question not found' });

    const updated = await prisma.question.update({
      where: { id: req.params.id },
      data: {
        topic: topic ?? existing.topic,
        difficulty: difficulty ? difficulty.toUpperCase() : existing.difficulty,
        question_text: question_text ?? existing.question_text,
        expected_answer: expected_answer ?? existing.expected_answer,
        code_snippet: code_snippet !== undefined ? code_snippet : existing.code_snippet,
        tags: tags ?? existing.tags,
      },
    });
    res.json({ message: 'Question updated', question: updated });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Server error updating question' });
  }
};

// DELETE /api/questions/:id — admin only
const deleteQuestion = async (req, res) => {
  try {
    const existing = await prisma.question.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Question not found' });

    await prisma.mockSessionQuestion.deleteMany({ where: { question_id: req.params.id } });
    await prisma.userProgress.deleteMany({ where: { question_id: req.params.id } });
    await prisma.question.delete({ where: { id: req.params.id } });

    res.json({ message: 'Question deleted' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Server error deleting question' });
  }
};

module.exports = { getQuestions, getQuestionById, createQuestion, updateQuestion, deleteQuestion };
