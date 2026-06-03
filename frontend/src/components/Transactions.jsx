import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';

export default function Transactions({ setToast }) {
    const [stats, setStats] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        loadBalance();
    }, []);

    useEffect(() => {
        loadTransactions(filter);
    }, [filter]);

    const loadBalance = async () => {
        try {
            const res = await apiFetch('/stats/balance');
            const data = await res.json();
            setStats(data);
        } catch (e) {
            setToast({ msg: 'Failed to load balance', type: 'error' });
        }
    };

    const loadTransactions = async (type) => {
        try {
            const url = type === 'all' ? '/transactions' : `/transactions/${type}`;
            const res = await apiFetch(url);
            const data = await res.json();
            setTransactions(data);
        } catch (e) {
            setToast({ msg: 'Failed to load transactions', type: 'error' });
        }
    };

    return (
        <div className="tab-content active">
            {stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">🏦</div>
                        <div className="stat-label">Starting Balance</div>
                        <div className="stat-value">₹{stats.startingBalance?.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📥</div>
                        <div className="stat-label">Money Spent (IN)</div>
                        <div className="stat-value" style={{ color: '#ef4444' }}>-₹{stats.totalSpent?.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📤</div>
                        <div className="stat-label">Money Earned (OUT)</div>
                        <div className="stat-value" style={{ color: '#60a5fa' }}>+₹{stats.totalEarned?.toLocaleString()}</div>
                    </div>
                    <div className={`stat-card ${stats.currentBalance >= stats.startingBalance ? 'profit-positive' : 'profit-negative'}`}>
                        <div className="stat-icon">💰</div>
                        <div className="stat-label">Current Balance</div>
                        <div className="stat-value">₹{stats.currentBalance?.toLocaleString()}</div>
                    </div>
                    <div className={`stat-card ${stats.profit >= 0 ? 'profit-positive' : 'profit-negative'}`}>
                        <div className="stat-icon">🔥</div>
                        <div className="stat-label">Net Profit / Loss</div>
                        <div className="stat-value">{stats.profit >= 0 ? '+' : '-'}₹{Math.abs(stats.profit).toLocaleString()}</div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <button className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('all')}>All</button>
                <button className={`btn btn-sm ${filter === 'IN' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('IN')}>📥 IN</button>
                <button className={`btn btn-sm ${filter === 'OUT' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('OUT')}>📤 OUT</button>
            </div>

            {transactions.length === 0 ? (
                <div className="empty-state">
                    <div className="icon">📊</div>
                    <p>No transactions yet.</p>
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
                                <th>Amount</th>
                                <th>Note</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(tx => {
                                const amount = tx.qty * (tx.pricePerUnit || 0);
                                const isIn = tx.type === 'IN';
                                return (
                                    <tr key={tx.id}>
                                        <td>{tx.id}</td>
                                        <td>{tx.pro || '-'}</td>
                                        <td><span className={`badge badge-${isIn ? 'in' : 'out'}`}>{tx.type}</span></td>
                                        <td>{tx.qty}</td>
                                        <td><strong style={{ color: isIn ? '#ef4444' : '#60a5fa' }}>{isIn ? '-' : '+'}₹{amount}</strong></td>
                                        <td>{tx.note || '-'}</td>
                                        <td>{tx.transactionDate ? new Date(tx.transactionDate).toLocaleString() : '-'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
