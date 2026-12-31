import React, { useState, useRef } from 'react';
import { apiFetch } from '../api';
import { UploadIcon, FileIcon } from './Icons';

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
        <section>
            <div className="section-header">
                <div>
                    <h2 className="section-title">OCR Import</h2>
                    <p className="section-subtitle">Extract stock lines from an image formatted as Name Qty BP SP.</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '620px' }}>
                <div
                    className={`upload-zone ${isDragging ? 'dragover' : ''}`}
                    onClick={() => fileInputRef.current.click()}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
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
                        onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                    />
                    <div className="upload-icon">
                        <UploadIcon size={20} />
                    </div>
                    <p>Click or drop an image to upload</p>
                    <p className="sub">PNG, JPG, or BMP — up to 10 MB</p>
                </div>

                {file && (
                    <div className="file-chip">
                        <FileIcon size={13} />
                        <span>{file.name}</span>
                    </div>
                )}

                <button
                    className="btn btn-primary btn-block"
                    style={{ marginTop: '1rem' }}
                    disabled={!file || loading}
                    onClick={handleUpload}
                >
                    {loading ? (
                        <>
                            <span className="spinner" /> Processing...
                        </>
                    ) : (
                        'Process Image'
                    )}
                </button>

                {result && (
                    <>
                        <div className="ocr-result">
                            <h4>Extracted Text</h4>
                            <pre>{result.extractedText || 'No text found'}</pre>
                        </div>

                        {!result.error && (
                            <div className="ocr-result">
                                <h4>Processed Entries</h4>
                                {result.updatedStock?.length > 0 ? (
                                    result.updatedStock.map((s, i) => (
                                        <div key={i} className="ocr-entry-row">
                                            <span style={{ color: 'var(--text)', fontWeight: 500 }}>{s.product}</span>
                                            <span style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                                                <span className="badge badge-out tabular-nums">+{s.addedQty}</span>
                                                <span className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                                    Total: {s.newQty}
                                                </span>
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No valid entries found.</p>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
