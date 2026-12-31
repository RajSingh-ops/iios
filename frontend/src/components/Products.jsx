import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { DownloadIcon, AlertIcon, BoxIcon } from './Icons';

export default function Products({ refreshKey, setRefreshKey, setToast }) {
    const [products, setProducts] = useState([]);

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

    const downloadCSV = () => {
        if (products.length === 0) return;
        const headers = ['ID', 'Product', 'Type', 'Quantity', 'Buy Price', 'Sell Price', 'Total Value'];
        const rows = products.map((p) => [
            p.id,
            `"${p.pro || ''}"`,
            `"${p.type1 || ''}"`,
            p.qty,
            p.bp,
            p.sp,
            p.qty * p.sp,
        ]);

        const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setToast({ msg: 'Report exported', type: 'success' });
    };

    const totalItems = products.reduce((sum, p) => sum + p.qty, 0);
    const totalInvestment = products.reduce((sum, p) => sum + p.qty * (p.bp || 0), 0);
    const expectedRevenue = products.reduce((sum, p) => sum + p.qty * (p.sp || 0), 0);
    const projectedProfit = expectedRevenue - totalInvestment;
    const lowStockItems = products.filter((p) => p.qty > 0 && p.qty <= 5);

    return (
        <section>
            {products.length > 0 && (
                <>
                    <div className="section-header">
                        <div>
                            <h2 className="section-title">Inventory</h2>
                            <p className="section-subtitle">{products.length} SKU{products.length === 1 ? '' : 's'} tracked</p>
                        </div>
                        <button className="btn btn-secondary btn-sm" onClick={downloadCSV}>
                            <DownloadIcon size={14} /> Export CSV
                        </button>
                    </div>

                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-label">Total Units</div>
                            <div className="stat-value">{totalItems.toLocaleString()}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Inventory Cost</div>
                            <div className="stat-value muted">₹{totalInvestment.toLocaleString()}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Expected Revenue</div>
                            <div className="stat-value">₹{expectedRevenue.toLocaleString()}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Projected Margin</div>
                            <div className={`stat-value ${projectedProfit >= 0 ? 'positive' : 'negative'}`}>
                                {projectedProfit >= 0 ? '+' : '-'}₹{Math.abs(projectedProfit).toLocaleString()}
                            </div>
                        </div>
                    </div>

                    {lowStockItems.length > 0 && (
                        <div className="alert-bar">
                            <AlertIcon size={15} />
                            <span>
                                <strong>Low stock:</strong> {lowStockItems.map((p) => `${p.pro} (${p.qty})`).join(', ')}
                            </span>
                        </div>
                    )}
                </>
            )}

            {products.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">
                        <BoxIcon size={20} />
                    </div>
                    <p>No products yet</p>
                    <span>Add items from the Add Stock or OCR Import tabs.</span>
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
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((s) => (
                                <tr key={s.id} className={s.qty <= 5 ? 'row-low-stock' : ''}>
                                    <td className="tabular-nums">{s.id}</td>
                                    <td className="cell-primary">{s.pro || '-'}</td>
                                    <td>{s.type1 || '-'}</td>
                                    <td className="tabular-nums">
                                        <span>{s.qty}</span>
                                        {s.qty <= 5 && <span className="badge badge-low">LOW</span>}
                                    </td>
                                    <td className="tabular-nums">₹{s.bp || 0}</td>
                                    <td className="tabular-nums">₹{s.sp || 0}</td>
                                    <td className="actions-cell">
                                        <button className="btn btn-secondary btn-sm" onClick={() => sellProduct(s.id)}>
                                            Sell 1
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
