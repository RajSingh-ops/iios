import React, { useState } from 'react';
import { apiFetch } from '../api';

export default function Auth({ onLogin }) {
    const [isRegMode, setIsRegMode] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [balance, setBalance] = useState(10000);
    const [error, setError] = useState('');

    const handleAuth = async () => {
        if (!username || !password) {
            setError('Enter credentials');
            return;
        }
        setError('');
        
        try {
            const endpoint = isRegMode ? '/api/auth/register' : '/api/auth/login';
            const body = isRegMode 
                ? { username, password, startingBalance: balance }
                : { username, password };
                
            const res = await apiFetch(endpoint, { method: 'POST', body });
            const data = await res.json();
            
            localStorage.setItem('stockUser', JSON.stringify(data));
            onLogin(data);
        } catch (e) {
            setError(e.message);
        }
    };

    return (
        <div style={{ width: '100%' }}>
            <div className="card-title" style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>
                <span className="icon">🔐</span> 
                <span>{isRegMode ? 'Create an Account' : 'Welcome Back'}</span>
            </div>
            
            {error && <div style={{color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem'}}>{error}</div>}

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label>Username</label>
                <input 
                    type="text" 
                    placeholder="Enter username" 
                    value={username} 
                    onChange={e => setUsername(e.target.value)} 
                />
            </div>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label>Password</label>
                <input 
                    type="password" 
                    placeholder="Enter password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                />
            </div>
            
            {isRegMode && (
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <label>Starting Balance (₹)</label>
                    <input 
                        type="number" 
                        value={balance} 
                        min="0" 
                        onChange={e => setBalance(parseInt(e.target.value) || 0)} 
                    />
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button 
                    className={isRegMode ? "btn btn-success" : "btn btn-primary"} 
                    style={{ width: '100%', padding: '0.75rem' }} 
                    onClick={handleAuth}
                >
                    {isRegMode ? 'Register' : 'Login'}
                </button>
                <button 
                    className="btn btn-outline" 
                    style={{ width: '100%', padding: '0.75rem' }} 
                    onClick={() => { setIsRegMode(!isRegMode); setError(''); }}
                >
                    {isRegMode ? 'Back to Login' : 'Need an account?'}
                </button>
            </div>
        </div>
    );
}
