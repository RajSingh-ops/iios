import React, { useState, useRef } from 'react';
import { apiFetch } from '../api';

export default function OcrUpload({ setToast }) {
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const fileInputRef = useRef(null);

    const handleFile = (selectedFile) => {
        setFile(selectedFile);
        setResult(null);
    };

    const handleUpload = async () => {
        if (!file) return setToast({ msg: 'Select an image first', type: 'error' });
        
        setLoading(true);
        const form = new FormData();
        form.append('file', file);

        try {
            const res = await apiFetch('/uploadStockImage', { method: 'POST', body: form });
            const data = await res.json();
            
            setResult(data);
            if (data.error) setToast({ msg: data.error, type: 'error' });
            else if (data.warning) setToast({ msg: data.warning, type: 'info' });
            else setToast({ msg: data.message, type: 'success' });
        } catch (e) {
            setToast({ msg: 'Upload failed: ' + e.message, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tab-content active">
            <div className="card" style={{ maxWidth: '600px' }}>
                <div className="card-title"><span className="icon">📷</span> OCR Stock Entry</div>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '1rem' }}>
                    Upload an image containing product details (Name Qty BP SP). BP and SP are optional.
                </p>
                
                <div 
                    className={`upload-zone ${isDragging ? 'dragover' : ''}`}
                    onClick={() => fileInputRef.current.click()}
                    onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={e => {
                        e.preventDefault();
                        setIsDragging(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                            handleFile(e.dataTransfer.files[0]);
                        }
                    }}
                >
                    <input 
                        type="file" 
                        accept="image/*" 
                        ref={fileInputRef} 
                        style={{ display: 'none' }}
                        onChange={e => e.target.files && handleFile(e.target.files[0])} 
                    />
                    <div className="icon">📤</div>
                    <p>Click or drag & drop an image here</p>
                    <p className="sub">Supports PNG, JPG, BMP — Max 10MB</p>
                </div>
                
                {file && <div style={{ marginTop: '0.5rem', fontSize: '0.82rem', color: '#818cf8' }}>📎 {file.name}</div>}
                
                <button 
                    className="btn btn-primary" 
                    style={{ marginTop: '1rem', width: '100%' }} 
                    disabled={!file || loading}
                    onClick={handleUpload}
                >
                    {loading ? <><span className="spinner"></span> Processing...</> : '🔍 Process Image'}
                </button>

                {result && (
                    <>
                        <div className="ocr-result show">
                            <h4>📄 Extracted Text</h4>
                            <pre>{result.extractedText || 'No text found'}</pre>
                        </div>
                        {!result.error && (
                            <div className="ocr-result show" style={{ marginTop: '0.5rem' }}>
                                <h4>✅ Processed Entries</h4>
                                <div>
                                    {result.updatedStock?.length > 0 ? result.updatedStock.map((s, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #334155' }}>
                                            <span style={{ fontWeight: 500 }}>{s.product}</span>
                                            <span style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                                <span className="badge badge-in">+{s.addedQty}</span>
                                                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Total: {s.newQty}</span>
                                            </span>
                                        </div>
                                    )) : <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>No valid entries found</p>}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
