import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ChatInput({ onSend, loading }) {
  const [value, setValue] = useState('');
  const ref = useRef(null);
  useEffect(() => { const restore = e => setValue(e.detail || ''); window.addEventListener('ai-chatbot-retry-message', restore); return () => window.removeEventListener('ai-chatbot-retry-message', restore); }, []);
  useEffect(() => { if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = `${Math.min(ref.current.scrollHeight, 180)}px`; } }, [value]);
  function submit() { const text = value.trim(); if (!text || loading) return; onSend(text); setValue(''); }
  return <div className="input-wrap"><div className="input-box"><textarea ref={ref} rows="1" value={value} placeholder="Message AI-CHATBOT..." aria-label="Message AI-CHATBOT" onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}/><button className="send-button" disabled={!value.trim() || loading} onClick={submit} aria-label="Send message"><ArrowUp size={19}/></button></div><div className="input-hint">AI-CHATBOT can make mistakes. Check important information.</div></div>;
}
