import React, { useState } from 'react';
import './Login.css';

interface LoginProps {
    onLogin: (user: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: username, password }),
            });

            if (response.ok) {
                const data = await response.json();
                onLogin(data);
            } else {
                const errData = await response.json();
                setError(errData.error || 'Invalid credentials');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Network error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-left">
                <div className="login-logo">
                    {/* Using a placeholder text for logo since we don't have the image file path */}
                    <h2 style={{ color: '#000', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: '#F59E0B' }}>Safe</span>
                        <span style={{ color: '#21615d' }}>Stories</span>
                    </h2>
                </div>

                <div className="login-form-container">
                    <div className="login-header">
                        <h1>Welcome Back</h1>
                        <p>Sign in to access your dashboard</p>
                    </div>

                    <form className="login-form" onSubmit={handleSubmit}>
                        <div className="login-form-group">
                            <label>Username</label>
                            <div className="login-input-wrapper">
                                <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                                <input
                                    type="text"
                                    className="login-input"
                                    placeholder="enter email address or phone no."
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-form-group">
                            <label>Password</label>
                            <div className="login-input-wrapper">
                                <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="login-input"
                                    placeholder="enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <line x1="17.94" y1="17.94" x2="17.94" y2="17.94" />
                                            <line x1="10.06" y1="10.06" x2="10.06" y2="10.06" />
                                        </svg>
                                    ) : (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                            <line x1="3" y1="3" x2="21" y2="21" />
                                        </svg> // Eye-off icon
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="login-links">
                            <a href="#" className="login-link">First Time Login?</a>
                            <a href="#" className="login-link">Forgot Your Password?</a>
                        </div>

                        {error && <div className="login-error">{error}</div>}

                        <button type="submit" className="login-btn" disabled={isLoading}>
                            {isLoading ? 'Logging In...' : 'Log In'}
                        </button>
                    </form>
                </div>

                <div className="login-footer">
                    All Rights Reserved. 2025 SafeStories.
                </div>
            </div>

            <div className="login-right">
                <h2>Therapy is for Everyone</h2>
                <p>Seeking support and asking for help require courage and we will guide you through the process, at all times!</p>
            </div>
        </div>
    );
};

export default Login;
