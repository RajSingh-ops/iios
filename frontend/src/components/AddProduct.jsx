import React, { useState } from 'react';
import { apiFetch } from '../api';

export default function AddProduct({ setRefreshKey, setToast }) {
    const [pro, setPro] = useState('');
    const [type1, setType1] = useState('');
    const [qty, setQty] = useState('');
    const [bp, setBp] = useState('');
    const [sp, setSp] = useState('');

    const [bulkAddText, setBulkAddText] = useState('');
    const [bulkSellText, setBulkSellText] = useState('');

    const addSingle = async () => {
        if (!pro || !qty || parseInt(qty) <= 0) {
            setToast({ msg: 'Enter valid name and quantity', type: 'error' });
            return;
        }
        try {
            const body = { pro, type1, qty: parseInt(qty), bp: parseInt(bp)||0, sp: parseInt(sp)||0 };
            const res = await apiFetch('/addProduct', { method: 'POST', body });
            setToast({ msg: 'Product added: ' + pro, type: 'success' });
            setPro(''); setType1(''); setQty(''); setBp(''); setSp('');
            setRefreshKey(Date.now());
        } catch (e) {
            setToast({ msg: 'Failed to add product', type: 'error' });
        }
    };

    const addBulk = async () => {
        const raw = bulkAddText.trim();
        if (!raw) return setToast({ msg: 'Enter product lines first', type: 'error' });
        try {
            const res = await apiFetch('/addProductBulk', {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: raw
            });
            const msg = await res.text();
            setToast({ msg: 'Bulk add: ' + msg, type: 'success' });
            setBulkAddText('');
            setRefreshKey(Date.now());
        } catch (e) {
            setToast({ msg: 'Server error', type: 'error' });
        }
    };

    const sellBulk = async () => {
        const raw = bulkSellText.trim();
        if (!raw) return setToast({ msg: 'Enter product lines first', type: 'error' });
        try {
            const res = await apiFetch('/sellProductBulk', {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: raw
            });
            const msg = await res.text();
            setToast({ msg: 'Bulk sell: ' + msg, type: 'success' });
            setBulkSellText('');
            setRefreshKey(Date.now());
        } catch (e) {
            setToast({ msg: 'Server error', type: 'error' });
        }
    };

    return (
        <div className="tab-content active">
            <div className="grid">
                {/* Single Add */}
                <div className="card">
                    <div className="card-title"><span className="icon">📝</span> Add Single Product</div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Product Name</label>
                            <input type="text" placeholder="e.g. Rice" value={pro} onChange={e => setPro(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Type</label>
                            <input type="text" placeholder="e.g. Grain" value={type1} onChange={e => setType1(e.target.value)} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Quantity</label>
                            <input type="number" placeholder="0" min="1" value={qty} onChange={e => setQty(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Buy Price</label>
                            <input type="number" placeholder="0" min="0" value={bp} onChange={e => setBp(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Sell Price</label>
                            <input type="number" placeholder="0" min="0" value={sp} onChange={e => setSp(e.target.value)} />
                        </div>
                    </div>
                    <button className="btn btn-primary" style={{marginTop:'0.5rem', width:'100%'}} onClick={addSingle}>
                        Add Product
                    </button>
                </div>

                {/* Bulk Add */}
                <div className="card">
                    <div className="card-title"><span className="icon">📋</span> Bulk Add</div>
                    <div className="form-group">
                        <label>One product per line — <code style={{background:'#1e293b',padding:'0.1rem 0.4rem',borderRadius:'4px',fontSize:'0.78rem',color:'#60a5fa'}}>name qty [bp] [sp]</code></label>
                        <textarea rows="8" placeholder="mango 5 10 20&#10;apple 10 15 25"
                            style={{width:'100%',padding:'0.55rem 0.85rem',background:'#0f172a',border:'1px solid #334155',color:'#f8fafc',borderRadius:'8px',fontFamily:'monospace',fontSize:'0.82rem',resize:'vertical',lineHeight:1.6}}
                            value={bulkAddText} onChange={e => setBulkAddText(e.target.value)}></textarea>
                    </div>
                    <p style={{fontSize:'0.75rem',color:'#94a3b8',marginBottom:'0.75rem'}}>💡 BP and SP are optional.</p>
                    <button className="btn btn-success" style={{width:'100%'}} onClick={addBulk}>
                        Bulk Add
                    </button>
                </div>

                {/* Bulk Sell */}
                <div className="card">
                    <div className="card-title"><span className="icon">📉</span> Bulk Sell</div>
                    <div className="form-group">
                        <label>One product per line — <code style={{background:'#3f1014',color:'#fca5a5',padding:'0.1rem 0.4rem',borderRadius:'4px',fontSize:'0.78rem'}}>name qty</code></label>
                        <textarea rows="8" placeholder="mango 2&#10;apple 5"
                            style={{width:'100%',padding:'0.55rem 0.85rem',background:'#0f172a',border:'1px solid #334155',color:'#f8fafc',borderRadius:'8px',fontFamily:'monospace',fontSize:'0.82rem',resize:'vertical',lineHeight:1.6}}
                            value={bulkSellText} onChange={e => setBulkSellText(e.target.value)}></textarea>
                    </div>
                    <p style={{fontSize:'0.75rem',color:'#94a3b8',marginBottom:'0.75rem'}}>💡 Will reduce quantity or delete the item if stock reaches 0.</p>
                    <button className="btn btn-danger" style={{width:'100%'}} onClick={sellBulk}>
                        Bulk Sell
                    </button>
                </div>
            </div>
        </div>
    );
}
