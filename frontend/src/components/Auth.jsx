import React, { useState } from 'react';
import { apiFetch } from '../api';

export default function Auth({ onLogin }) {
    const [isRegMode, setIsRegMode] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [balance, setBalance] = useState(10000);
    const [error, setError] = useState('');

    const handleAuth = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            setError('Enter your username and password.');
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

            onLogin(data);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <form onSubmit={handleAuth} style={{ width: '100%' }}>
            <div className="auth-header">
                <h2>{isRegMode ? 'Create an account' : 'Sign in'}</h2>
                <p>{isRegMode ? 'Set up your inventory workspace.' : 'Enter your credentials to continue.'}</p>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-group">
                <label htmlFor="auth-username">Username</label>
                <input
                    id="auth-username"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                />
            </div>

            <div className="form-group">
                <label htmlFor="auth-password">Password</label>
                <input
                    id="auth-password"
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={isRegMode ? 'new-password' : 'current-password'}
                />
            </div>

            {isRegMode && (
                <div className="form-group">
                    <label htmlFor="auth-balance">Starting Balance (₹)</label>
                    <input
                        id="auth-balance"
                        type="number"
                        value={balance}
                        min="0"
                        onChange={(e) => setBalance(parseInt(e.target.value, 10) || 0)}
                    />
                </div>
            )}

            <div className="auth-actions">
                <button type="submit" className="btn btn-primary btn-block">
                    {isRegMode ? 'Create account' : 'Sign in'}
                </button>
                <button
                    type="button"
                    className="btn btn-outline btn-block"
                    onClick={() => {
                        setIsRegMode(!isRegMode);
                        setError('');
                    }}
                >
                    {isRegMode ? 'Already have an account? Sign in' : 'Need an account? Register'}
                </button>
            </div>
        </form>
    );
}
