import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "", remember: false });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log("Login payload:", form);
    if (onLogin) {
      onLogin(form.username.trim());
    }
  };

  return (
    <main className="login-page">
      <div className="bg-grid" aria-hidden="true" />

      <header className="top-nav">
        <p className="brand">CareerLens.</p>
        <nav>
          <a href="#home">HOME</a>
          <a href="#about">ABOUT US</a>
          <a href="#contact">CONTACT</a>
          <a href="#login" className="active-link">
            LOG IN
          </a>
        </nav>
      </header>

      <section className="login-shell" aria-label="Login Panel">
        <h1>Log in</h1>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="input-wrap" htmlFor="username">
            <span className="input-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" role="img">
                <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5Zm0 2c-3.33 0-10 1.67-10 5v3h20v-3c0-3.33-6.67-5-10-5Z" />
              </svg>
            </span>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </label>

          <label className="input-wrap" htmlFor="password">
            <span className="input-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" role="img">
                <path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2Zm-6 9a2 2 0 1 1 .001-3.999A2 2 0 0 1 12 17Zm3-9H9V6a3 3 0 0 1 6 0v2Z" />
              </svg>
            </span>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((previous) => !previous)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </label>

          <div className="form-tools">
            <label className="remember-me" htmlFor="rememberMe">
              <input
                id="rememberMe"
                name="remember"
                type="checkbox"
                checked={form.remember}
                onChange={handleChange}
              />
              Remember me
            </label>
            <a href="#forgot">Forgot Password?</a>
          </div>

          <button type="submit" className="submit-btn">
            Log in
          </button>
        </form>

        <p className="signup-text">
          New here? <a href="#signup">Sign up</a>
        </p>
      </section>
    </main>
  );
}

export default Login;