import React, { useState } from 'react';
import { Check, Copy, Sparkles, UserRound } from 'lucide-react';

export default function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const assistant = message.role === 'assistant';
  async function copy() {
    try { await navigator.clipboard.writeText(message.content); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch { /* Clipboard may be unavailable in insecure contexts. */ }
  }
  return <article className={`message-row ${assistant ? 'assistant-row' : 'user-row'}`}>
    {assistant && <div className="avatar assistant-avatar"><Sparkles size={16}/></div>}
    <div className="message-content"><div className={`bubble ${assistant ? 'assistant-bubble' : 'user-bubble'}`}>{message.content}</div>
      {assistant && <button className="copy-button" onClick={copy} aria-label="Copy response">{copied ? <Check size={14}/> : <Copy size={14}/>}<span>{copied ? 'Copied' : 'Copy'}</span></button>}
    </div>
    {!assistant && <div className="avatar user-avatar"><UserRound size={16}/></div>}
  </article>;
}
