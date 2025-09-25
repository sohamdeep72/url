// client/src/components/auth/Login.js
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './AuthForm.css'; // Import the shared CSS

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { email, password } = formData;
    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/auth/login', formData);
            localStorage.setItem('token', res.data.token);
            navigate('/dashboard');
            window.location.reload();
        } catch (err) {
            setError(err.response.data.msg || 'Login failed. Please check your credentials.');
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="auth-container">
                <h1>Sign In</h1>
                {error && <p className="error">{error}</p>}
                <form onSubmit={onSubmit}>
                    <input type="email" name="email" value={email} onChange={onChange} placeholder="Email Address" required />
                    <input type="password" name="password" value={password} onChange={onChange} placeholder="Password" required />
                    <button type="submit">Login</button>
                </form>
                <p className="bottom-text">
                    Don't have an account? <Link to="/register">Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;