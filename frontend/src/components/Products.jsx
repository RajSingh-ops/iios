import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';

export default function Products({ refreshKey, setRefreshKey, setToast }) {

    const [products, setProducts] = useState([]);
    const [aiLoadingId, setAiLoadingId] = useState(null);

    useEffect(() => {
        loadProducts();
    }, [refreshKey]);

    const loadProducts = async () => {
        try {
            const res = await apiFetch('/products');
            const data = await res.json();
            setProducts(data);
        } catch (e) {
            setToast({ msg: 'Failed to load products', type: 'error' });
        }
    };

    const sellProduct = async (id) => {
        if (!window.confirm('Sell 1 unit of this product?')) return;
        try {
            const res = await apiFetch('/sellpro/' + id, { method: 'DELETE' });
            const msg = await res.text();
            setToast({ msg, type: 'success' });
            setRefreshKey(Date.now());
        } catch (e) {
            setToast({ msg: 'Sell failed', type: 'error' });
        }
    };

    const optimizePrice = async (product) => {
        if (!product.bp || !product.sp) {
            setToast({ msg: 'Need both Buy Price and Sell Price to optimize!', type: 'error' });
            return;
        }
        setAiLoadingId(product.id);
        setToast({ msg: `🤖 Analyzing price strategy for ${product.pro}...`, type: 'info' });
        try {
            const res = await apiFetch('/ai/optimize-price', {
                method: 'POST',
                body: { product: product.pro, bp: product.bp, sp: product.sp }
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            alert(`🤖 AI Pricing Advice for ${product.pro}:\n\n${data.advice}`);
        } catch (e) {
            setToast({ msg: 'AI analysis failed: ' + e.message, type: 'error' });
        } finally {
            setAiLoadingId(null);
        }
    };

    const downloadCSV = () => {
        if (products.length === 0) return;
        const headers = ['ID', 'Product', 'Type', 'Quantity', 'Buy Price', 'Sell Price', 'Total Value'];
        const rows = products.map(p => [
            p.id, 
            `"${p.pro || ''}"`, 
            `"${p.type1 || ''}"`, 
            p.qty, 
            p.bp, 
            p.sp, 
            p.qty * p.sp
        ]);
        
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setToast({ msg: 'Report downloaded!', type: 'success' });
    };

    const totalItems = products.reduce((sum, p) => sum + p.qty, 0);
    const totalInvestment = products.reduce((sum, p) => sum + (p.qty * (p.bp || 0)), 0);
    const expectedRevenue = products.reduce((sum, p) => sum + (p.qty * (p.sp || 0)), 0);
    const projectedProfit = expectedRevenue - totalInvestment;
    const lowStockItems = products.filter(p => p.qty > 0 && p.qty <= 5);

    return (
        <div className="tab-content active">
            
            {products.length > 0 && (
                <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '1.2rem', color: '#60a5fa', margin: 0 }}>📊 Inventory Overview</h2>
                        <button className="btn btn-primary btn-sm" onClick={downloadCSV} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span>📥</span> Export CSV Report
                        </button>
                    </div>
                    
                    <div className="stats-grid">
                        <div className="stat-card" style={{ padding: '1rem' }}>
                            <div className="stat-label">Total Units</div>
                            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{totalItems}</div>
                        </div>
                        <div className="stat-card" style={{ padding: '1rem' }}>
                            <div className="stat-label">Total Investment</div>
                            <div className="stat-value" style={{ fontSize: '1.4rem', color: '#64748b' }}>₹{totalInvestment.toLocaleString()}</div>
                        </div>
                        <div className="stat-card" style={{ padding: '1rem' }}>
                            <div className="stat-label">Expected Revenue</div>
                            <div className="stat-value" style={{ fontSize: '1.4rem', color: '#3b82f6' }}>₹{expectedRevenue.toLocaleString()}</div>
                        </div>
                        <div className="stat-card" style={{ padding: '1rem' }}>
                            <div className="stat-label">Projected Profit</div>
                            <div className="stat-value" style={{ fontSize: '1.4rem', color: projectedProfit >= 0 ? '#60a5fa' : '#ef4444' }}>
                                {projectedProfit >= 0 ? '+' : '-'}₹{Math.abs(projectedProfit).toLocaleString()}
                            </div>
                        </div>
                    </div>

                    {lowStockItems.length > 0 && (
                        <div style={{ background: '#3f1014', border: '1px solid #7f1d1d', padding: '0.75rem 1rem', borderRadius: '8px', color: '#fca5a5', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>⚠️</span> <strong>Low Stock Alert:</strong> {lowStockItems.map(p => `${p.pro} (${p.qty})`).join(', ')}
                        </div>
                    )}
                </div>
            )}

            {products.length === 0 ? (
                <div className="empty-state">
                    <div className="icon">📦</div>
                    <p>No products yet. Add some!</p>
                </div>
            ) : (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Product</th>
                                <th>Type</th>
                                <th>Qty</th>
                                <th>Buy Price</th>
                                <th>Sell Price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(s => (
                                <tr key={s.id} style={{ background: s.qty <= 5 ? '#3f1014' : 'transparent' }}>
                                    <td>{s.id}</td>
                                    <td>{s.pro || '-'}</td>
                                    <td>{s.type1 || '-'}</td>
                                    <td>
                                        <strong style={{ color: s.qty <= 5 ? '#fca5a5' : 'inherit' }}>{s.qty}</strong>
                                        {s.qty <= 5 && <span style={{ marginLeft: '6px', fontSize: '10px', background: '#7f1d1d', color: '#fca5a5', padding: '2px 6px', borderRadius: '10px' }}>LOW</span>}
                                    </td>
                                    <td>{s.bp || 0}</td>
                                    <td>{s.sp || 0}</td>
                                    <td className="actions-cell">
                                        <button className="btn btn-success btn-sm" onClick={() => sellProduct(s.id)}>Sell 1</button>
                                        <button 
                                            className="btn btn-outline btn-sm" 
                                            style={{ borderColor: '#a855f7', color: '#a855f7', display: 'flex', alignItems: 'center', gap: '4px' }}
                                            onClick={() => optimizePrice(s)}
                                            disabled={aiLoadingId === s.id}
                                        >
                                            {aiLoadingId === s.id ? '⏳' : '✨'} AI Check
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
