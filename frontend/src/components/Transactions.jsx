import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { ActivityIcon } from './Icons';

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
        <section>
            <div className="section-header">
                <div>
                    <h2 className="section-title">Transactions</h2>
                    <p className="section-subtitle">Cash flow and stock movement history.</p>
                </div>
            </div>

            {stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-label">Starting Balance</div>
                        <div className="stat-value">₹{stats.startingBalance?.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Spent (IN)</div>
                        <div className="stat-value negative">-₹{stats.totalSpent?.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Earned (OUT)</div>
                        <div className="stat-value positive">+₹{stats.totalEarned?.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Current Balance</div>
                        <div className="stat-value">₹{stats.currentBalance?.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Net Profit / Loss</div>
                        <div className={`stat-value ${stats.profit >= 0 ? 'positive' : 'negative'}`}>
                            {stats.profit >= 0 ? '+' : '-'}₹{Math.abs(stats.profit).toLocaleString()}
                        </div>
                    </div>
                </div>
            )}

            <div className="filter-bar" role="group" aria-label="Filter transactions">
                <button
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All
                </button>
                <button
                    className={`filter-btn ${filter === 'IN' ? 'active' : ''}`}
                    onClick={() => setFilter('IN')}
                >
                    IN
                </button>
                <button
                    className={`filter-btn ${filter === 'OUT' ? 'active' : ''}`}
                    onClick={() => setFilter('OUT')}
                >
                    OUT
                </button>
            </div>

            {transactions.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">
                        <ActivityIcon size={20} />
                    </div>
                    <p>No transactions yet</p>
                    <span>Stock entries and sales will appear here.</span>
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
                            {transactions.map((tx) => {
                                const amount = tx.qty * (tx.pricePerUnit || 0);
                                const isIn = tx.type === 'IN';
                                return (
                                    <tr key={tx.id}>
                                        <td className="tabular-nums">{tx.id}</td>
                                        <td className="cell-primary">{tx.pro || '-'}</td>
                                        <td>
                                            <span className={`badge badge-${isIn ? 'in' : 'out'}`}>{tx.type}</span>
                                        </td>
                                        <td className="tabular-nums">{tx.qty}</td>
                                        <td className={`tabular-nums ${isIn ? 'text-negative' : 'text-positive'}`}>
                                            {isIn ? '-' : '+'}₹{amount.toLocaleString()}
                                        </td>
                                        <td>{tx.note || '-'}</td>
                                        <td className="tabular-nums">
                                            {tx.transactionDate ? new Date(tx.transactionDate).toLocaleString() : '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
