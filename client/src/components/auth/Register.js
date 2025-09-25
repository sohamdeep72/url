// client/src/components/auth/Register.js
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './AuthForm.css'; // Import the shared CSS

const Register = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { email, password } = formData;
    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/auth/register', formData);
            localStorage.setItem('token', res.data.token);
            navigate('/dashboard');
            window.location.reload();
        } catch (err) {
            setError('User with this email already exists.');
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="auth-container">
                <h1>Create Account</h1>
                {error && <p className="error">{error}</p>}
                <form onSubmit={onSubmit}>
                    <input type="email" name="email" value={email} onChange={onChange} placeholder="Email Address" required />
                    <input type="password" name="password" value={password} onChange={onChange} placeholder="Password" minLength="6" required />
                    <button type="submit">Register</button>
                </form>
                <p className="bottom-text">
                    Already have an account? <Link to="/login">Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;