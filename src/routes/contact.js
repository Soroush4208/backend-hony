const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  createContactMessage,
  listContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  deleteContactMessage
} = require('../services/contactService');

const router = express.Router();

// Public route - anyone can submit contact form
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const message = await createContactMessage(req.body);
    res.status(201).json({
      message: 'پیام شما با موفقیت ارسال شد. در اسرع وقت با شما تماس خواهیم گرفت.',
      data: message
    });
  })
);

// Admin routes - require authentication
router.use(authenticate, requireRole('admin'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, search } = req.query;
    const messages = await listContactMessages({ status, search });
    res.json(messages);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const message = await getContactMessageById(req.params.id);
    res.json(message);
  })
);

router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status, replyMessage } = req.body;
    const message = await updateContactMessageStatus(req.params.id, status, replyMessage);
    res.json(message);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deleteContactMessage(req.params.id);
    res.json({ message: 'پیام حذف شد' });
  })
);

module.exports = router;

