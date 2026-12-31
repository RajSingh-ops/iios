import React, { useState, useEffect } from 'react';
import Landing from './components/Landing';
import Header from './components/Header';
import Products from './components/Products';
import AddProduct from './components/AddProduct';
import OcrUpload from './components/OcrUpload';
import Transactions from './components/Transactions';
import AiAssistant from './components/AiAssistant';
import { apiFetch } from './api';

export default function App() {
    const [user, setUser] = useState(null);
    const [authChecking, setAuthChecking] = useState(true);
    const [activeTab, setActiveTab] = useState('products');
    const [toastMsg, setToastMsg] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        apiFetch('/api/auth/me')
            .then((res) => res.json())
            .then((data) => setUser(data))
            .catch(() => setUser(null))
            .finally(() => setAuthChecking(false));
    }, []);

    const handleToast = ({ msg, type = 'success' }) => {
        setToastMsg({ msg, type, id: Date.now() });
    };

    useEffect(() => {
        if (toastMsg) {
            const timer = setTimeout(() => setToastMsg(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toastMsg]);

    const handleLogout = async () => {
        try {
            await apiFetch('/api/auth/logout', { method: 'POST' });
        } catch (e) {
            // Clear local user state even if session was already expired
        }
        setUser(null);
    };

    if (authChecking) {
        return null;
    }

    if (!user) {
        return <Landing onLogin={setUser} />;
    }

    return (
        <>
            <Header user={user} onLogout={handleLogout} />
            
            <div className="container">
                <div className="tabs">
                    <button className={`tab ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>📋 Products</button>
                    <button className={`tab ${activeTab === 'add' ? 'active' : ''}`} onClick={() => setActiveTab('add')}>➕ Add Product</button>
                    <button className={`tab ${activeTab === 'ocr' ? 'active' : ''}`} onClick={() => setActiveTab('ocr')}>📷 OCR Upload</button>
                    <button className={`tab ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => setActiveTab('transactions')}>💰 Transactions & Profit</button>
                </div>

                {activeTab === 'products' && <Products refreshKey={refreshKey} setRefreshKey={setRefreshKey} setToast={handleToast} />}
                {activeTab === 'add' && <AddProduct setRefreshKey={setRefreshKey} setToast={handleToast} />}
                {activeTab === 'ocr' && <OcrUpload setToast={handleToast} />}
                {activeTab === 'transactions' && <Transactions setToast={handleToast} />}

                <AiAssistant setToast={handleToast} />
            </div>

            {toastMsg && (
                <div className="toast-container">
                    <div className={`toast toast-${toastMsg.type}`}>
                        {toastMsg.msg}
                    </div>
                </div>
            )}
        </>
    );
}
