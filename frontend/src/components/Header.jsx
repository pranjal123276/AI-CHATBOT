import React from 'react';
import { Menu, Moon, Share2, Sun } from 'lucide-react';

export default function Header({ theme, onTheme, onShare, onMenu, title }) {
  return <header className="topbar"><div className="topbar-left"><button className="icon-button menu-button" onClick={onMenu} aria-label="Open menu"><Menu size={20}/></button><div><div className="model-name">AI-CHATBOT <span className="model-dot"/></div><div className="model-subtitle">AI assistant</div></div></div><div className="topbar-actions"><button className="action-button share-button" onClick={onShare}><Share2 size={15}/> Share</button><button className="icon-button theme-button" onClick={onTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button></div></header>;
}
