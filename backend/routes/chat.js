import { Router } from 'express';
import { deleteConversation, getConversation, getHistory, sendMessage } from '../controllers/chatController.js';

const router = Router();
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
router.post('/', asyncRoute(sendMessage));
router.get('/history', asyncRoute(getHistory));
router.get('/:id', asyncRoute(getConversation));
router.delete('/:id', asyncRoute(deleteConversation));
export default router;
