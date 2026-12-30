import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import { generateReply } from '../services/geminiService.js';

export async function sendMessage(req, res) {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'Please enter a message.' });
  if (message.length > 20000) return res.status(400).json({ error: 'Message is too long (20,000 character limit).' });
  const { conversationId } = req.body;
  if (conversationId && !mongoose.isValidObjectId(conversationId)) return res.status(400).json({ error: 'Invalid conversation ID.' });
  try {
    let conversation = conversationId ? await Conversation.findById(conversationId) : null;
    if (conversationId && !conversation) return res.status(404).json({ error: 'Conversation not found.' });
    const isNew = !conversation;
    conversation ||= new Conversation();
    const history = conversation.messages.slice(-20).map(m => ({ role: m.role, content: m.content }));
    const reply = await generateReply({ message, history });
    conversation.messages.push({ role: 'user', content: message }, { role: 'assistant', content: reply });
    if (isNew) conversation.title = message.slice(0, 64) || 'New conversation';
    await conversation.save();
    res.status(isNew ? 201 : 200).json({ conversationId: conversation._id, reply, conversation });
  } catch (error) {
    console.error('Chat request failed:', error.message);
    res.status(error.status || 500).json({ error: error.status ? error.message : 'The chat request failed. Please try again.' });
  }
}

export async function getHistory(_req, res) {
  const conversations = await Conversation.find({}, 'title createdAt updatedAt').sort({ updatedAt: -1 }).lean();
  res.json({ conversations });
}

export async function getConversation(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid conversation ID.' });
  const conversation = await Conversation.findById(req.params.id).lean();
  if (!conversation) return res.status(404).json({ error: 'Conversation not found.' });
  res.json({ conversation });
}

export async function deleteConversation(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid conversation ID.' });
  const deleted = await Conversation.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Conversation not found.' });
  res.status(204).end();
}
