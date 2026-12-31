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

    const addSingle = async (e) => {
        e.preventDefault();
        if (!pro || !qty || parseInt(qty, 10) <= 0) {
            setToast({ msg: 'Enter a valid name and quantity', type: 'error' });
            return;
        }
        try {
            const body = {
                pro,
                type1,
                qty: parseInt(qty, 10),
                bp: parseInt(bp, 10) || 0,
                sp: parseInt(sp, 10) || 0,
            };
            await apiFetch('/addProduct', { method: 'POST', body });
            setToast({ msg: 'Added ' + pro, type: 'success' });
            setPro('');
            setType1('');
            setQty('');
            setBp('');
            setSp('');
            setRefreshKey(Date.now());
        } catch (err) {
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
                body: raw,
            });
            const msg = await res.text();
            setToast({ msg, type: 'success' });
            setBulkAddText('');
            setRefreshKey(Date.now());
        } catch (err) {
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
                body: raw,
            });
            const msg = await res.text();
            setToast({ msg, type: 'success' });
            setBulkSellText('');
            setRefreshKey(Date.now());
        } catch (err) {
            setToast({ msg: 'Server error', type: 'error' });
        }
    };

    return (
        <section>
            <div className="section-header">
                <div>
                    <h2 className="section-title">Add & Adjust Stock</h2>
                    <p className="section-subtitle">Create a single entry or update inventory in bulk.</p>
                </div>
            </div>

            <div className="grid-3">
                <form className="card" onSubmit={addSingle}>
                    <div className="card-title">Single Product</div>
                    <p className="card-desc">Add a new item or restock an existing SKU.</p>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="single-pro">Product Name</label>
                            <input
                                id="single-pro"
                                type="text"
                                placeholder="e.g. Rice"
                                value={pro}
                                onChange={(e) => setPro(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="single-type">Category</label>
                            <input
                                id="single-type"
                                type="text"
                                placeholder="e.g. Grain"
                                value={type1}
                                onChange={(e) => setType1(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="single-qty">Qty</label>
                            <input
                                id="single-qty"
                                type="number"
                                placeholder="0"
                                min="1"
                                value={qty}
                                onChange={(e) => setQty(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="single-bp">Buy Price</label>
                            <input
                                id="single-bp"
                                type="number"
                                placeholder="0"
                                min="0"
                                value={bp}
                                onChange={(e) => setBp(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="single-sp">Sell Price</label>
                            <input
                                id="single-sp"
                                type="number"
                                placeholder="0"
                                min="0"
                                value={sp}
                                onChange={(e) => setSp(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="card-footer">
                        <button type="submit" className="btn btn-primary btn-block">
                            Add Product
                        </button>
                    </div>
                </form>

                <div className="card">
                    <div className="card-title">Bulk Add</div>
                    <p className="card-desc">One product per line.</p>

                    <div className="form-group">
                        <label htmlFor="bulk-add-text">
                            <span>Entries</span>
                            <code className="code-hint">name qty [bp] [sp]</code>
                        </label>
                        <textarea
                            id="bulk-add-text"
                            rows="7"
                            placeholder={'mango 5 10 20\napple 10 15 25'}
                            value={bulkAddText}
                            onChange={(e) => setBulkAddText(e.target.value)}
                        />
                    </div>
                    <p className="form-note">Buy and sell prices are optional.</p>

                    <div className="card-footer">
                        <button type="button" className="btn btn-success btn-block" onClick={addBulk}>
                            Add Entries
                        </button>
                    </div>
                </div>

                <div className="card">
                    <div className="card-title">Bulk Sell</div>
                    <p className="card-desc">Deduct stock across multiple products.</p>

                    <div className="form-group">
                        <label htmlFor="bulk-sell-text">
                            <span>Entries</span>
                            <code className="code-hint">name qty</code>
                        </label>
                        <textarea
                            id="bulk-sell-text"
                            rows="7"
                            placeholder={'mango 2\napple 5'}
                            value={bulkSellText}
                            onChange={(e) => setBulkSellText(e.target.value)}
                        />
                    </div>
                    <p className="form-note">Quantities are deducted if sufficient stock exists.</p>

                    <div className="card-footer">
                        <button type="button" className="btn btn-danger btn-block" onClick={sellBulk}>
                            Record Sales
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
