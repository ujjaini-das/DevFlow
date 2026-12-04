import { useState } from "react";
import { registerUser } from "../services/api";

function Register({ onSwitch }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await registerUser(formData);
            setSuccess("Account created successfully! You can now sign in.");
            setFormData({
                name: "",
                email: "",
                password: ""
            });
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
                    <p className="auth-eyebrow">GET STARTED</p>
                    <h1>Create your space.</h1>
                    <p>Bring your projects, tasks and ideas together.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label>Full name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Your name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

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
                            placeholder="At least 6 characters"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={6}
                            required
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    {success && (
                        <div className="auth-success">{success}</div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create account"}
                        <span>→</span>
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account?
                    <button type="button" onClick={onSwitch}>
                        Sign in
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Register;