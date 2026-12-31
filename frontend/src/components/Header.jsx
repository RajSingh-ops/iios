import React from 'react';
import { BoxIcon, LogoutIcon } from './Icons';

export default function Header({ user, onLogout }) {
    return (
        <header className="header">
            <div className="header-brand">
                <div className="brand-mark">
                    <BoxIcon size={16} />
                </div>
                <span className="header-title">IIOS</span>
                <span className="header-subtitle">Inventory Optimization System</span>
            </div>
            {user && (
                <div className="header-actions">
                    <span className="user-pill">{user.username}</span>
                    <button className="btn btn-sm btn-outline" onClick={onLogout}>
                        <LogoutIcon size={14} /> Log out
                    </button>
                </div>
            )}
        </header>
    );
}
