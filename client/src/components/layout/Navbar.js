// client/src/components/layout/Navbar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css'; // We will create this CSS file

const Navbar = () => {
    const token = localStorage.getItem('token');
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
        window.location.reload();
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">Shortly</Link>
                <div className="navbar-links">
                    {token ? (
                        <>
                            <Link to="/dashboard" className="nav-button ghost">Dashboard</Link>
                            <button onClick={handleLogout} className="nav-button danger">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-button ghost">Login</Link>
                            <Link to="/register" className="nav-button">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;