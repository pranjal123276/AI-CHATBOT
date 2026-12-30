import axios from 'axios';

const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`, timeout: 120000 });
export const getHistory = async () => (await api.get('/chat/history')).data.conversations;
export const getConversation = async id => (await api.get(`/chat/${id}`)).data.conversation;
export const sendMessage = async (message, conversationId) => (await api.post('/chat', { message, conversationId })).data;
export const deleteConversation = id => api.delete(`/chat/${id}`);
export default api;
