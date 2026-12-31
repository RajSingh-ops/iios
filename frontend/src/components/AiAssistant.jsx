import React, { useState, useRef, useEffect } from 'react';
import { apiFetch } from '../api';

const SUGGESTIONS = [
    "What's my most profitable product?",
    "Which items are running low?",
    "Analyze my profit margins",
    "Suggest pricing improvements",
    "Give me a business summary",
    "What should I restock?",
];

export default function AiAssistant({ setToast }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hey! 👋 I'm your AI Stock Assistant. I can analyze your inventory, suggest pricing strategies, forecast demand, and more.\n\nTry asking me something!",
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
                    { role: 'assistant', content: `⚠️ ${data.error}`, isError: true },
                ]);
            } else {
                setMessages((prev) => [
                    ...prev,
                    { role: 'assistant', content: data.reply },
                ]);
            }
        } catch (e) {
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: '❌ Failed to reach AI service. Make sure your API key is set in the .env file.',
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

    const formatMessage = (text) => {
        return text.split('\n').map((line, i) => {
            if (line.startsWith('- ') || line.startsWith('• ')) {
                return (
                    <div key={i} style={{ paddingLeft: '0.75rem', position: 'relative', marginBottom: '0.2rem' }}>
                        <span style={{ position: 'absolute', left: 0 }}>•</span>
                        {line.replace(/^[-•]\s*/, '')}
                    </div>
                );
            }
            if (line.startsWith('**') && line.endsWith('**')) {
                return (
                    <div key={i} style={{ fontWeight: 700, marginTop: '0.4rem', marginBottom: '0.15rem' }}>
                        {line.replace(/\*\*/g, '')}
                    </div>
                );
            }
            return (
                <div key={i} style={{ minHeight: line === '' ? '0.5rem' : 'auto' }}>
                    {line || '\u00A0'}
                </div>
            );
        });
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <button
                id="ai-assistant-toggle"
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed',
                    bottom: '1.5rem',
                    right: '1.5rem',
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.6rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 30px rgba(124, 58, 237, 0.45)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: isOpen ? 'rotate(45deg) scale(0.9)' : 'scale(1)',
                    zIndex: 10000,
                }}
                onMouseEnter={(e) => {
                    e.target.style.transform = isOpen ? 'rotate(45deg) scale(1)' : 'scale(1.1)';
                    e.target.style.boxShadow = '0 12px 40px rgba(124, 58, 237, 0.55)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.transform = isOpen ? 'rotate(45deg) scale(0.9)' : 'scale(1)';
                    e.target.style.boxShadow = '0 8px 30px rgba(124, 58, 237, 0.45)';
                }}
            >
                {isOpen ? '✕' : '🤖'}
            </button>

            {/* Chat Panel */}
            {isOpen && (
                <div
                    id="ai-assistant-panel"
                    style={{
                        position: 'fixed',
                        bottom: '5.5rem',
                        right: '1.5rem',
                        width: '420px',
                        maxHeight: '600px',
                        background: '#1e293b',
                        borderRadius: '20px',
                        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(124, 58, 237, 0.3)',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        zIndex: 9999,
                        animation: 'aiSlideUp 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)',
                            padding: '1.1rem 1.25rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                        }}
                    >
                        <div
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.3rem',
                                backdropFilter: 'blur(10px)',
                            }}
                        >
                            🧠
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>
                                AI Stock Assistant
                            </div>
                            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.72rem', marginTop: '1px' }}>
                                Powered by OpenRouter • Always analyzing
                            </div>
                        </div>
                        <div
                            style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: '#4ade80',
                                boxShadow: '0 0 8px rgba(74, 222, 128, 0.6)',
                            }}
                        />
                    </div>

                    {/* Messages */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.75rem',
                            maxHeight: '380px',
                            background: '#0f172a',
                        }}
                    >
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                style={{
                                    display: 'flex',
                                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    animation: 'aiFadeIn 0.3s ease',
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: '85%',
                                        padding: '0.75rem 1rem',
                                        borderRadius:
                                            msg.role === 'user'
                                                ? '16px 16px 4px 16px'
                                                : '16px 16px 16px 4px',
                                        background:
                                            msg.role === 'user'
                                                ? 'linear-gradient(135deg, #7c3aed, #a855f7)'
                                                : msg.isError
                                                ? '#3f1014'
                                                : '#1e293b',
                                        color: msg.role === 'user' ? '#fff' : msg.isError ? '#fca5a5' : '#f8fafc',
                                        fontSize: '0.84rem',
                                        lineHeight: '1.5',
                                        boxShadow:
                                            msg.role === 'user'
                                                ? '0 3px 12px rgba(124, 58, 237, 0.25)'
                                                : '0 2px 8px rgba(0, 0, 0, 0.2)',
                                        border: msg.role === 'assistant' && !msg.isError ? '1px solid #334155' : 'none',
                                    }}
                                >
                                    {formatMessage(msg.content)}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                <div
                                    style={{
                                        padding: '0.75rem 1.25rem',
                                        borderRadius: '16px 16px 16px 4px',
                                        background: '#1e293b',
                                        border: '1px solid #334155',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                                        display: 'flex',
                                        gap: '0.35rem',
                                        alignItems: 'center',
                                    }}
                                >
                                    <span className="ai-dot" style={{ animationDelay: '0ms' }} />
                                    <span className="ai-dot" style={{ animationDelay: '150ms' }} />
                                    <span className="ai-dot" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Suggestions */}
                    {messages.length <= 1 && (
                        <div
                            style={{
                                padding: '0.5rem 1rem',
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '0.4rem',
                                borderTop: '1px solid #334155',
                                background: '#0f172a',
                            }}
                        >
                            {SUGGESTIONS.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => sendMessage(s)}
                                    style={{
                                        padding: '0.3rem 0.65rem',
                                        fontSize: '0.72rem',
                                        borderRadius: '20px',
                                        border: '1px solid #334155',
                                        background: '#1e293b',
                                        color: '#a855f7',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        fontFamily: 'Inter, sans-serif',
                                        fontWeight: 500,
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.background = '#7c3aed';
                                        e.target.style.color = '#fff';
                                        e.target.style.borderColor = '#7c3aed';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.background = '#1e293b';
                                        e.target.style.color = '#a855f7';
                                        e.target.style.borderColor = '#334155';
                                    }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input Area */}
                    <div
                        style={{
                            padding: '0.75rem 1rem',
                            borderTop: '1px solid #334155',
                            display: 'flex',
                            gap: '0.5rem',
                            alignItems: 'center',
                            background: '#0f172a',
                        }}
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask about your inventory..."
                            disabled={loading}
                            style={{
                                flex: 1,
                                padding: '0.6rem 0.9rem',
                                borderRadius: '12px',
                                border: '1px solid #334155',
                                color: '#f8fafc',
                                fontSize: '0.84rem',
                                fontFamily: 'Inter, sans-serif',
                                outline: 'none',
                                transition: 'border-color 0.2s',
                                background: loading ? '#1e293b' : '#0b1120',
                            }}
                            onFocus={(e) => (e.target.style.borderColor = '#a855f7')}
                            onBlur={(e) => (e.target.style.borderColor = '#334155')}
                        />
                        <button
                            onClick={() => sendMessage()}
                            disabled={loading || !input.trim()}
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                border: 'none',
                                background:
                                    loading || !input.trim()
                                        ? '#334155'
                                        : 'linear-gradient(135deg, #7c3aed, #a855f7)',
                                color: loading || !input.trim() ? '#94a3b8' : '#fff',
                                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                                fontSize: '1.1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                                flexShrink: 0,
                            }}
                        >
                            ➤
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes aiSlideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes aiFadeIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .ai-dot {
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    background: #a855f7;
                    display: inline-block;
                    animation: aiDotBounce 1s ease-in-out infinite;
                }
                @keyframes aiDotBounce {
                    0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
                    40% { transform: translateY(-6px); opacity: 1; }
                }
            `}</style>
        </>
    );
}
