import React from 'react';

export default function Header({ user, onLogout }) {
    return (
        <div className="header">
            <h1>📦 Intelligent Inventory Optimization System</h1>
            {user && (
                <div className="header-actions" style={{ alignItems: 'center', gap: '1rem' }}>
                    <span style={{ color: '#fff', fontSize: '0.85rem' }}>
                        Hi, {user.username}
                    </span>
                    <button 
                        className="btn btn-sm btn-outline" 
                        style={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }} 
                        onClick={onLogout}
                    >
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}
