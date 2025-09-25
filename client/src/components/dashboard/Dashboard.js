// client/src/components/dashboard/Dashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './Dashboard.css'; // Import the new CSS file

const Dashboard = () => {
    const [originalUrl, setOriginalUrl] = useState('');
    const [shortUrl, setShortUrl] = useState('');
    const [history, setHistory] = useState([]);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');
    
    const fetchHistory = useCallback(async () => {
        const api = axios.create({
            baseURL: 'http://localhost:5000',
            headers: { 'x-auth-token': token }
        });
        try {
            const res = await api.get('/api/urls/history');
            setHistory(res.data);
        } catch (err) {
            console.error('Could not fetch history');
        }
    }, [token]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setShortUrl('');
        const api = axios.create({
            baseURL: 'http://localhost:5000',
            headers: { 'x-auth-token': token }
        });
        try {
            const res = await api.post('/api/url', { original_url: originalUrl });
            setShortUrl(res.data.short_url);
            setOriginalUrl('');
            fetchHistory();
        } catch (err) {
            setError('An error occurred. Please try again.');
        }
    };
    
    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    return (
        <div className="dashboard-container">
            <button onClick={handleLogout} className="logout-btn">Logout</button>
            <h1>URL Shortener</h1>
            <form onSubmit={handleSubmit} className="form-container">
                <input type="url" value={originalUrl} onChange={(e) => setOriginalUrl(e.target.value)} placeholder="Enter a long URL to shorten" required />
                <button type="submit">Shorten</button>
            </form>
            {error && <p className="error">{error}</p>}
            {shortUrl && (
                <div className="result">
                    <p>Generated URL:</p>
                    <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
                </div>
            )}
            
            <div className="history-container">
                <h2>Your Link History</h2>
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Original URL</th>
                            <th>Short URL</th>
                            <th>Clicks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map((item, index) => (
                            <tr key={index}>
                                <td className="original-url-cell" title={item.original_url}>{item.original_url}</td>
                                <td><a href={`http://localhost:5000/${item.short_code}`} target="_blank" rel="noopener noreferrer">{item.short_code}</a></td>
                                <td>{item.clicks}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Dashboard;