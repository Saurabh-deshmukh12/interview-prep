const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/experiences
const getExperiences = async (req, res) => {
  const { company, outcome, role } = req.query;

  const filters = {};
  if (company) filters.company = { contains: company, mode: 'insensitive' };
  if (outcome) filters.outcome = outcome.toUpperCase();
  if (role) filters.role = { contains: role, mode: 'insensitive' };

  try {
    const experiences = await prisma.interviewExperience.findMany({
      where: filters,
      include: {
        submitter: { select: { id: true, name: true } },
        candidate: { select: { id: true, name: true } },
        _count: { select: { rounds: true } },
      },
      orderBy: { created_at: 'desc' },
    });
    res.json(experiences);
  } catch (error) {
    console.error('Get experiences error:', error);
    res.status(500).json({ message: 'Server error fetching experiences' });
  }
};

// GET /api/experiences/company/:company
const getExperiencesByCompany = async (req, res) => {
  try {
    const experiences = await prisma.interviewExperience.findMany({
      where: { company: { contains: req.params.company, mode: 'insensitive' } },
      include: {
        submitter: { select: { id: true, name: true } },
        candidate: { select: { id: true, name: true } },
        _count: { select: { rounds: true } },
      },
      orderBy: { created_at: 'desc' },
    });
    res.json(experiences);
  } catch (error) {
    console.error('Get by company error:', error);
    res.status(500).json({ message: 'Server error fetching experiences' });
  }
};

// GET /api/experiences/role/:role
const getExperiencesByRole = async (req, res) => {
  try {
    const experiences = await prisma.interviewExperience.findMany({
      where: { role: { contains: req.params.role, mode: 'insensitive' } },
      include: {
        submitter: { select: { id: true, name: true } },
        candidate: { select: { id: true, name: true } },
        _count: { select: { rounds: true } },
      },
      orderBy: { created_at: 'desc' },
    });
    res.json(experiences);
  } catch (error) {
    console.error('Get by role error:', error);
    res.status(500).json({ message: 'Server error fetching experiences' });
  }
};

// GET /api/experiences/:id — full detail with rounds and questions
const getExperienceById = async (req, res) => {
  try {
    const experience = await prisma.interviewExperience.findUnique({
      where: { id: req.params.id },
      include: {
        submitter: { select: { id: true, name: true } },
        candidate: { select: { id: true, name: true } },
        rounds: {
          orderBy: { round_number: 'asc' },
          include: {
            questions: { orderBy: { question_number: 'asc' } },
          },
        },
      },
    });
    if (!experience) return res.status(404).json({ message: 'Experience not found' });
    res.json(experience);
  } catch (error) {
    console.error('Get experience error:', error);
    res.status(500).json({ message: 'Server error fetching experience' });
  }
};

// POST /api/experiences — user or admin submits (rounds + questions in one request)
const createExperience = async (req, res) => {
  const {
    company, role, difficulty_rating, outcome, interview_date,
    overall_tips, submitted_for, rounds,
  } = req.body;

  // Validation
  if (!company || !role || !difficulty_rating || !outcome || !interview_date) {
    return res.status(400).json({ message: 'company, role, difficulty_rating, outcome, and interview_date are required' });
  }
  if (!rounds || !Array.isArray(rounds) || rounds.length === 0) {
    return res.status(400).json({ message: 'At least one round is required' });
  }
  for (const round of rounds) {
    if (!round.questions || !Array.isArray(round.questions) || round.questions.length === 0) {
      return res.status(400).json({ message: `Round ${round.round_number} must have at least one question` });
    }
  }

  // Determine submitted_for
  let targetUserId;
  if (req.user.role === 'ADMIN' && submitted_for) {
    const targetUser = await prisma.user.findUnique({ where: { id: submitted_for } });
    if (!targetUser) return res.status(404).json({ message: 'Target user not found' });
    targetUserId = submitted_for;
  } else {
    targetUserId = req.user.id;
  }

  try {
    // Transaction: create experience + all rounds + all questions atomically
    const experience = await prisma.$transaction(async (tx) => {
      const exp = await tx.interviewExperience.create({
        data: {
          submitted_by: req.user.id,
          submitted_for: targetUserId,
          company,
          role,
          difficulty_rating: parseInt(difficulty_rating),
          outcome: outcome.toUpperCase(),
          interview_date: new Date(interview_date),
          overall_tips: overall_tips || null,
        },
      });

      for (const round of rounds) {
        const createdRound = await tx.interviewRound.create({
          data: {
            experience_id: exp.id,
            round_number: round.round_number,
            round_type: round.round_type,
            round_title: round.round_title || null,
            duration_minutes: round.duration_minutes ? parseInt(round.duration_minutes) : null,
            difficulty: round.difficulty || null,
            experience_text: round.experience_text || null,
            outcome: round.outcome,
          },
        });

        for (const q of round.questions) {
          await tx.roundQuestion.create({
            data: {
              round_id: createdRound.id,
              question_number: q.question_number,
              question_text: q.question_text,
              question_type: q.question_type,
              user_answer: q.user_answer || null,
              correct_answer: q.correct_answer || null,
              was_answered: q.was_answered || false,
              difficulty: q.difficulty || null,
              topic: q.topic || null,
              notes: q.notes || null,
            },
          });
        }
      }

      return tx.interviewExperience.findUnique({
        where: { id: exp.id },
        include: {
          submitter: { select: { id: true, name: true } },
          candidate: { select: { id: true, name: true } },
          rounds: {
            orderBy: { round_number: 'asc' },
            include: { questions: { orderBy: { question_number: 'asc' } } },
          },
        },
      });
    });

    res.status(201).json({ message: 'Experience submitted', experience });
  } catch (error) {
    console.error('Create experience error:', error);
    res.status(500).json({ message: 'Server error creating experience' });
  }
};

// PUT /api/experiences/:id — update top-level fields + upsert rounds/questions
const updateExperience = async (req, res) => {
  const {
    company, role, difficulty_rating, outcome, interview_date,
    overall_tips, rounds,
  } = req.body;

  try {
    const existing = await prisma.interviewExperience.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Experience not found' });

    if (req.user.role !== 'ADMIN' && existing.submitted_by !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Update top-level fields
      await tx.interviewExperience.update({
        where: { id: req.params.id },
        data: {
          company: company ?? existing.company,
          role: role ?? existing.role,
          difficulty_rating: difficulty_rating ? parseInt(difficulty_rating) : existing.difficulty_rating,
          outcome: outcome ? outcome.toUpperCase() : existing.outcome,
          interview_date: interview_date ? new Date(interview_date) : existing.interview_date,
          overall_tips: overall_tips !== undefined ? overall_tips : existing.overall_tips,
        },
      });

      // Upsert rounds and questions if provided
      if (rounds && Array.isArray(rounds)) {
        for (const round of rounds) {
          let roundRecord;
          if (round.id) {
            // Update existing round
            roundRecord = await tx.interviewRound.update({
              where: { id: round.id },
              data: {
                round_number: round.round_number,
                round_type: round.round_type,
                round_title: round.round_title || null,
                duration_minutes: round.duration_minutes ? parseInt(round.duration_minutes) : null,
                difficulty: round.difficulty || null,
                experience_text: round.experience_text || null,
                outcome: round.outcome,
              },
            });
          } else {
            // Create new round
            roundRecord = await tx.interviewRound.create({
              data: {
                experience_id: req.params.id,
                round_number: round.round_number,
                round_type: round.round_type,
                round_title: round.round_title || null,
                duration_minutes: round.duration_minutes ? parseInt(round.duration_minutes) : null,
                difficulty: round.difficulty || null,
                experience_text: round.experience_text || null,
                outcome: round.outcome,
              },
            });
          }

          if (round.questions && Array.isArray(round.questions)) {
            for (const q of round.questions) {
              if (q.id) {
                await tx.roundQuestion.update({
                  where: { id: q.id },
                  data: {
                    question_number: q.question_number,
                    question_text: q.question_text,
                    question_type: q.question_type,
                    user_answer: q.user_answer || null,
                    correct_answer: q.correct_answer || null,
                    was_answered: q.was_answered || false,
                    difficulty: q.difficulty || null,
                    topic: q.topic || null,
                    notes: q.notes || null,
                  },
                });
              } else {
                await tx.roundQuestion.create({
                  data: {
                    round_id: roundRecord.id,
                    question_number: q.question_number,
                    question_text: q.question_text,
                    question_type: q.question_type,
                    user_answer: q.user_answer || null,
                    correct_answer: q.correct_answer || null,
                    was_answered: q.was_answered || false,
                    difficulty: q.difficulty || null,
                    topic: q.topic || null,
                    notes: q.notes || null,
                  },
                });
              }
            }
          }
        }
      }

      return tx.interviewExperience.findUnique({
        where: { id: req.params.id },
        include: {
          submitter: { select: { id: true, name: true } },
          candidate: { select: { id: true, name: true } },
          rounds: {
            orderBy: { round_number: 'asc' },
            include: { questions: { orderBy: { question_number: 'asc' } } },
          },
        },
      });
    });

    res.json({ message: 'Experience updated', experience: updated });
  } catch (error) {
    console.error('Update experience error:', error);
    res.status(500).json({ message: 'Server error updating experience' });
  }
};

// DELETE /api/experiences/:id — cascade deletes rounds and questions
const deleteExperience = async (req, res) => {
  try {
    const existing = await prisma.interviewExperience.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Experience not found' });

    if (req.user.role !== 'ADMIN' && existing.submitted_by !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await prisma.interviewExperience.delete({ where: { id: req.params.id } });
    res.json({ message: 'Experience deleted' });
  } catch (error) {
    console.error('Delete experience error:', error);
    res.status(500).json({ message: 'Server error deleting experience' });
  }
};

module.exports = {
  getExperiences,
  getExperiencesByCompany,
  getExperiencesByRole,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience,
};
