import React from 'react';
import { Bot, MessageSquare, Plus, Trash2, X } from 'lucide-react';

export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete, open, onClose, loading, error }) {
  return <><div className={`mobile-scrim ${open ? 'visible' : ''}`} onClick={onClose}/><aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
    <div className="brand"><div className="brand-mark"><Bot size={21}/></div><div><strong>AI-CHATBOT</strong><small>Your Intelligent AI Companion</small></div><button className="mobile-close icon-button" onClick={onClose} aria-label="Close menu"><X size={19}/></button></div>
    <button className="new-chat" onClick={() => { onNew(); onClose(); }}><Plus size={17}/> New chat <span>⌘ K</span></button>
    <div className="history-heading">RECENT CHATS</div>
    <div className="history-list">{loading && <div className="history-note">Loading conversations…</div>}{error && <div className="history-note error-text">{error}</div>}{!loading && !error && conversations.length === 0 && <div className="history-note">Your conversations will show up here.</div>}
      {conversations.map(chat => <div key={chat._id} className={`history-item ${activeId === chat._id ? 'active' : ''}`}><button className="history-select" onClick={() => { onSelect(chat._id); onClose(); }}><MessageSquare size={15}/><span>{chat.title}</span></button><button className="delete-chat icon-button" onClick={() => onDelete(chat._id)} aria-label={`Delete ${chat.title}`}><Trash2 size={14}/></button></div>)}
    </div>
    <div className="profile"><div className="profile-avatar">A</div><div className="profile-copy"><strong>AI-CHATBOT user</strong><span>Personal workspace</span></div><span className="online-dot"/></div>
  </aside></>;
}
