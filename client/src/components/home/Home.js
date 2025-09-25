// client/src/components/home/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import { FiLink, FiBarChart2, FiClock } from 'react-icons/fi';
import './Home.css'; // We will create this CSS file

const Home = () => {
    return (
        <main className="home-main">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">Shorten. Share. Track.</h1>
                    <p className="hero-subtitle">
                        Create short, memorable links in seconds. Track every click and measure your success with our powerful analytics.
                    </p>
                    <Link to="/register" className="hero-cta-button">
                        Get Started for Free
                    </Link>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="features-container">
                    <div className="feature-card">
                        <div className="feature-icon-wrapper">
                            <FiLink className="feature-icon" />
                        </div>
                        <h3 className="feature-title">Powerful Link Shortening</h3>
                        <p className="feature-text">Create clean, custom links that are easy to remember and share across any platform.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon-wrapper">
                            <FiBarChart2 className="feature-icon" />
                        </div>
                        <h3 className="feature-title">Click Analytics</h3>
                        <p className="feature-text">Gain insights into your audience with detailed click tracking and performance metrics.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon-wrapper">
                            <FiClock className="feature-icon" />
                        </div>
                        <h3 className="feature-title">Link History</h3>
                        <p className="feature-text">Access and manage all of your shortened links in one convenient dashboard.</p>
                    </div>
                </div>
            </section>
        </main>
    );
};

export default Home;