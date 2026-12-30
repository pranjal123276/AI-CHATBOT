import React, { useCallback, useEffect, useState } from 'react';
import { toast } from './toast.js';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import { deleteConversation, getConversation, getHistory, sendMessage } from './services/api.js';
import './App.css';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('ai-chatbot-theme') || 'dark');
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const refresh = useCallback(async () => { try { setHistoryError(''); setConversations(await getHistory()); } catch { setHistoryError('Could not load chat history.'); } finally { setHistoryLoading(false); } }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('ai-chatbot-theme', theme); }, [theme]);
  async function select(id) { setError(''); try { const chat = await getConversation(id); setActiveId(id); setMessages(chat.messages || []); } catch (e) { setError(e.response?.data?.error || 'Could not open this conversation.'); } }
  function newChat() { setActiveId(null); setMessages([]); setError(''); const url = new URL(window.location.href); url.searchParams.delete('conversation'); window.history.replaceState({}, '', url); }
  async function remove(id) { try { await deleteConversation(id); setConversations(list => list.filter(c => c._id !== id)); if (activeId === id) newChat(); } catch (e) { setError(e.response?.data?.error || 'Could not delete this conversation.'); } }
  async function send(text) {
    if (loading) return;
    setError(''); setLoading(true);
    const optimistic = { role: 'user', content: text, timestamp: new Date().toISOString(), temp: true };
    setMessages(list => [...list, optimistic]);
    try {
      const data = await sendMessage(text, activeId);
      setActiveId(data.conversationId);
      setMessages(data.conversation.messages);
      refresh();
    } catch (e) {
      setMessages(list => list.filter(m => m !== optimistic));
      setError(e.response?.data?.error || 'Could not reach AI-CHATBOT. Your message is ready to retry.');
      toast(e.response?.data?.error || 'Message failed. Please try again.');
      // The input remains usable; restore the failed prompt for an easy retry.
      window.dispatchEvent(new CustomEvent('ai-chatbot-retry-message', { detail: text }));
    } finally { setLoading(false); }
  }
  async function share() {
    const url = new URL(window.location.href);
    if (activeId) url.searchParams.set('conversation', activeId);
    try { await navigator.clipboard.writeText(url.toString()); toast('Conversation link copied.'); } catch { toast(activeId ? 'Select and copy the page URL to share this chat.' : 'Start a conversation to share it.'); }
  }
  useEffect(() => { const id = new URLSearchParams(location.search).get('conversation'); if (id) select(id); }, []);
  return <div className="app-shell"><Sidebar conversations={conversations} activeId={activeId} onSelect={select} onNew={newChat} onDelete={remove} open={sidebarOpen} onClose={() => setSidebarOpen(false)} loading={historyLoading} error={historyError}/><div className="workspace"><Header theme={theme} onTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} onShare={share} onMenu={() => setSidebarOpen(true)} title=""/><div className="error-banner" aria-live="polite">{error}</div><ChatWindow messages={messages} loading={loading} onSend={send} activeId={activeId}/></div></div>;
}
