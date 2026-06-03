import React from 'react';
import Auth from './Auth';

export default function Landing({ onLogin }) {
    return (
        <div className="landing-wrapper">
            <div className="landing-content">
                <h1 className="landing-title">Modernize Your Inventory.</h1>
                <p className="landing-subtitle">
                    A lightning-fast, premium inventory optimization system. 
                    Track your products, seamlessly bulk-update stock, process OCR entries, and analyze your real-time profit with zero hassle.
                </p>

                <div className="landing-features">
                    <div className="feature-item">
                        <span style={{ fontSize: '1.2rem' }}>⚡</span> Real-time Profit Tracking
                    </div>
                    <div className="feature-item">
                        <span style={{ fontSize: '1.2rem' }}>📷</span> AI OCR Image Import
                    </div>
                    <div className="feature-item">
                        <span style={{ fontSize: '1.2rem' }}>📦</span> Seamless Bulk Actions
                    </div>
                    <div className="feature-item">
                        <span style={{ fontSize: '1.2rem' }}>🔐</span> Secure Isolated Data
                    </div>
                </div>
            </div>
            
            <div className="auth-sidebar">
                <Auth onLogin={onLogin} />
            </div>
        </div>
    );
}
