import React from 'react';
import Auth from './Auth';
import { BoxIcon, ActivityIcon, ScanIcon, LayersIcon, ShieldIcon } from './Icons';

export default function Landing({ onLogin }) {
    return (
        <div className="landing-wrapper">
            <section className="landing-content">
                <div className="landing-brand">
                    <div className="brand-mark">
                        <BoxIcon size={16} />
                    </div>
                    <span>IIOS</span>
                </div>

                <h1 className="landing-title">Inventory management, simplified.</h1>
                <p className="landing-subtitle">
                    Track products, process bulk updates, import stock lists via OCR, and monitor balances in one focused workspace.
                </p>

                <div className="landing-features">
                    <div className="feature-item">
                        <ActivityIcon size={16} />
                        <span>Real-time balance tracking</span>
                    </div>
                    <div className="feature-item">
                        <ScanIcon size={16} />
                        <span>OCR stock image import</span>
                    </div>
                    <div className="feature-item">
                        <LayersIcon size={16} />
                        <span>Bulk add and sell</span>
                    </div>
                    <div className="feature-item">
                        <ShieldIcon size={16} />
                        <span>Isolated user workspaces</span>
                    </div>
                </div>
            </section>

            <aside className="auth-sidebar">
                <Auth onLogin={onLogin} />
            </aside>
        </div>
    );
}
