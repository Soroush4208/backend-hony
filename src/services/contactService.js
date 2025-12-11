const ContactMessage = require('../models/ContactMessage');
const { createHttpError } = require('../utils/httpError');

async function createContactMessage(payload) {
  const { name, email, subject, message, phone } = payload;
  
  if (!name || !name.trim()) {
    throw createHttpError(400, 'نام الزامی است');
  }
  
  if (!email || !email.trim()) {
    throw createHttpError(400, 'ایمیل الزامی است');
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    throw createHttpError(400, 'ایمیل معتبر نیست');
  }
  
  if (!message || !message.trim()) {
    throw createHttpError(400, 'متن پیام الزامی است');
  }
  
  const contactMessage = await ContactMessage.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject ? subject.trim() : '',
    message: message.trim(),
    phone: phone ? phone.trim() : '',
    status: 'new'
  });
  
  return contactMessage.toJSON();
}

async function listContactMessages(filters = {}) {
  const { status, search } = filters;
  const query = {};
  
  if (status) {
    query.status = status;
  }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
      { message: { $regex: search, $options: 'i' } }
    ];
  }
  
  return ContactMessage.find(query).sort({ createdAt: -1 }).lean();
}

async function getContactMessageById(id) {
  const message = await ContactMessage.findById(id).lean();
  if (!message) {
    throw createHttpError(404, `پیامی با شناسه ${id} یافت نشد`);
  }
  return message;
}

async function updateContactMessageStatus(id, status, replyMessage = '') {
  const message = await ContactMessage.findById(id);
  if (!message) {
    throw createHttpError(404, `پیامی با شناسه ${id} یافت نشد`);
  }
  
  const validStatuses = ['new', 'read', 'replied', 'archived'];
  if (!validStatuses.includes(status)) {
    throw createHttpError(400, 'وضعیت نامعتبر است');
  }
  
  message.status = status;
  if (status === 'replied' && replyMessage) {
    message.repliedAt = new Date();
    message.replyMessage = replyMessage.trim();
  }
  
  await message.save();
  return message.toJSON();
}

async function deleteContactMessage(id) {
  const result = await ContactMessage.findByIdAndDelete(id);
  if (!result) {
    throw createHttpError(404, `پیامی با شناسه ${id} یافت نشد`);
  }
  return true;
}

module.exports = {
  createContactMessage,
  listContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  deleteContactMessage
};

