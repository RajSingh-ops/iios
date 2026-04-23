import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';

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

    return (
        <div className="tab-content active">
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
                                <tr key={s.id}>
                                    <td>{s.id}</td>
                                    <td>{s.pro || '-'}</td>
                                    <td>{s.type1 || '-'}</td>
                                    <td><strong>{s.qty}</strong></td>
                                    <td>{s.bp || 0}</td>
                                    <td>{s.sp || 0}</td>
                                    <td className="actions-cell">
                                        <button className="btn btn-success btn-sm" onClick={() => sellProduct(s.id)}>Sell</button>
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
