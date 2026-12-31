import React, { useState, useRef, useEffect } from 'react';
import { apiFetch } from '../api';
import { MessageIcon, CloseIcon, SendIcon } from './Icons';

const SUGGESTIONS = [
    "What's my most profitable product?",
    'Which items are running low?',
    'Analyze my profit margins',
    'Suggest pricing improvements',
    'Give me a business summary',
    'What should I restock?',
];

export default function AiAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: 'Ask about your inventory, margins, low-stock items, or sales summary.',
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const sendMessage = async (text) => {
        const msg = text || input.trim();
        if (!msg || loading) return;

        setMessages((prev) => [...prev, { role: 'user', content: msg }]);
        setInput('');
        setLoading(true);

        try {
            const clean = messages.filter((m) => !m.isError);
            const history = [];
            for (let i = 0; i < clean.length - 1; i++) {
                if (clean[i].role === 'user' && clean[i + 1].role === 'assistant') {
                    history.push({ user: clean[i].content, bot: clean[i + 1].content });
                    i++;
                }
            }

            const res = await apiFetch('/ai/chat', {
                method: 'POST',
                body: { message: msg, history: history.slice(-10) },
            });
            const data = await res.json();

            if (data.error) {
                setMessages((prev) => [
                    ...prev,
                    { role: 'assistant', content: data.error, isError: true },
                ]);
            } else {
                setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
            }
        } catch (e) {
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: 'Failed to reach AI service. Check that your API key is configured.',
                    isError: true,
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const formatMessage = (text) =>
        text.split('\n').map((line, i) => {
            if (line.startsWith('- ') || line.startsWith('• ')) {
                return (
                    <div key={i} style={{ paddingLeft: '0.75rem', position: 'relative', marginBottom: '0.2rem' }}>
                        <span style={{ position: 'absolute', left: 0, color: 'var(--text-muted)' }}>-</span>
                        {line.replace(/^[-•]\s*/, '')}
                    </div>
                );
            }
            if (line.startsWith('**') && line.endsWith('**')) {
                return (
                    <div key={i} style={{ fontWeight: 600, color: 'var(--text)', marginTop: '0.4rem', marginBottom: '0.15rem' }}>
                        {line.replace(/\*\*/g, '')}
                    </div>
                );
            }
            return (
                <div key={i} style={{ minHeight: line === '' ? '0.45rem' : 'auto' }}>
                    {line || '\u00A0'}
                </div>
            );
        });

    return (
        <>
            <button
                id="ai-assistant-toggle"
                className="ai-toggle"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close assistant' : 'Open assistant'}
            >
                {isOpen ? <CloseIcon size={18} /> : <MessageIcon size={19} />}
            </button>

            {isOpen && (
                <div id="ai-assistant-panel" className="ai-panel">
                    <div className="ai-header">
                        <div>
                            <div className="ai-header-title">Inventory Assistant</div>
                            <div className="ai-header-sub">RAG over your stock data</div>
                        </div>
                        <span className="ai-status-dot" title="Available" />
                    </div>

                    <div className="ai-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`ai-msg-row ${msg.role}`}>
                                <div className={`ai-bubble ${msg.role} ${msg.isError ? 'error' : ''}`}>
                                    {formatMessage(msg.content)}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="ai-msg-row assistant">
                                <div className="ai-bubble assistant" style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                                    <span className="ai-dot" style={{ animationDelay: '0ms' }} />
                                    <span className="ai-dot" style={{ animationDelay: '150ms' }} />
                                    <span className="ai-dot" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {messages.length <= 1 && (
                        <div className="ai-suggestions">
                            {SUGGESTIONS.map((s, i) => (
                                <button key={i} className="ai-chip" onClick={() => sendMessage(s)}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="ai-input-bar">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask about your inventory..."
                            disabled={loading}
                        />
                        <button
                            className="ai-send-btn"
                            onClick={() => sendMessage()}
                            disabled={loading || !input.trim()}
                            aria-label="Send message"
                        >
                            <SendIcon size={15} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
