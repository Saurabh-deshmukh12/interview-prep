const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        is_active: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });
    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// PATCH /api/admin/users/:id/deactivate
const deactivateUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot deactivate your own account' });
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { is_active: false },
      select: { id: true, name: true, email: true, is_active: true },
    });

    res.json({ message: 'User deactivated', user: updated });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({ message: 'Server error deactivating user' });
  }
};

module.exports = { getAllUsers, deactivateUser };
