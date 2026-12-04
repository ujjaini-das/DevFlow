import { useState } from "react";
import { loginUser } from "../services/api";

function Login({ onLogin, onSwitch }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await loginUser(formData);
            onLogin(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-decoration auth-decoration-one"></div>
            <div className="auth-decoration auth-decoration-two"></div>

            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-logo">D</div>
                    <span>DevFlow</span>
                </div>

                <div className="auth-heading">
                    <p className="auth-eyebrow">WELCOME BACK</p>
                    <h1>Let's get things done.</h1>
                    <p>Sign in to continue your productive journey.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label>Email address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign in"}
                        <span>→</span>
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account?
                    <button type="button" onClick={onSwitch}>
                        Create account
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Login;