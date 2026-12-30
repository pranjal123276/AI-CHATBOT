import React, { useEffect, useRef } from 'react';
import { BookOpen, Code2, Lightbulb, PenLine, Sparkles } from 'lucide-react';
import MessageBubble from './MessageBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import ChatInput from './ChatInput.jsx';

const suggestions = [
  { icon: Lightbulb, title: 'Creative ideas', prompt: 'Help me brainstorm some creative ideas for a personal project.' },
  { icon: Code2, title: 'Write code', prompt: 'Help me write clean, well-documented code for ' },
  { icon: BookOpen, title: 'Learn something', prompt: 'Teach me something interesting about ' },
  { icon: PenLine, title: 'Writing help', prompt: 'Help me improve this piece of writing: ' }
];

export default function ChatWindow({ messages, loading, onSend, activeId }) {
  const bottom = useRef(null);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);
  const welcome = messages.length === 0;
  return <main className={`chat-main ${welcome ? 'welcome-main' : ''}`}><div className="conversation-scroll">
    {welcome ? <section className="welcome"><div className="welcome-icon"><Sparkles size={25}/></div><h1>What can I help you with?</h1><p>Your thoughts, questions, and wild ideas are welcome here.</p><div className="suggestions">{suggestions.map(({ icon: Icon, title, prompt }) => <button className="suggestion-card" key={title} onClick={() => onSend(prompt)}><span className="suggestion-icon"><Icon size={18}/></span><span>{title}</span><span className="suggestion-arrow">↗</span></button>)}</div></section> : <div className="messages">{messages.map((m, i) => <MessageBubble key={m._id || `${m.timestamp}-${i}`} message={m}/>) }{loading && <div className="message-row assistant-row"><div className="avatar assistant-avatar"><Sparkles size={16}/></div><div className="message-content"><div className="bubble assistant-bubble thinking-bubble"><TypingIndicator/></div></div></div>}</div>}
    <div ref={bottom}/></div><ChatInput onSend={onSend} loading={loading}/></main>;
}
