import React, { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';
import apiClient from "../api/apiClient";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password");
      setIsLoading(false);
      return;
    }

    try {
      // Firebase Authentication - login with email and password
      const result = await apiClient.loginProfessional(email, password);
      
      if (result.success) {
        // Check if user has admin role (you can set this in Firebase)
        // For now, we'll check if email is admin email
        const adminEmails = ['admin@skillsconnect.co.tz', 'yassirmiraji@gmail.com'];
        const userEmail = result.user?.email || email;
        
        if (adminEmails.includes(userEmail)) {
          localStorage.setItem('adminAuthenticated', 'true');
          localStorage.setItem('adminUser', JSON.stringify(result.user));
          localStorage.setItem('adminEmail', email);
          setIsLoading(false);
          navigate('/admin');
        } else {
          setError("You do not have admin privileges");
          setIsLoading(false);
        }
      } else {
        setError(result.message || "Invalid admin credentials");
        setIsLoading(false);
      }
    } catch (error) {
      setError(error.message || "Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6 col-xl-5">
            <div className="text-center mb-4">
              <div style={{ fontSize: "3rem", color: "#0d6efd", marginBottom: "10px" }}>
                <i className="fas fa-users-cog"></i>
              </div>
              <h1 className="fw-bold text-dark">Admin Login</h1>
              <p className="text-muted">Skills-Connect Management Panel</p>
              <div className="mt-2">
                <span className="badge bg-info text-dark rounded-pill px-3 py-2">
                  <i className="fas fa-key me-1"></i> Admin: admin@skillsconnect.co.tz
                </span>
              </div>
            </div>

            <div className="card shadow-lg border-0 rounded-4 bg-white">
              <div className="card-body p-4 p-md-5">
                {error && (
                  <div className="alert alert-danger rounded-3">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label fw-semibold text-dark">
                      <i className="fas fa-envelope me-2 text-primary"></i>
                      Admin Email
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      placeholder="admin@skillsconnect.co.tz"
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="password" className="form-label fw-semibold text-dark">
                      <i className="fas fa-key me-2 text-primary"></i>
                      Password
                    </label>
                    <div className="input-group">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        placeholder="Enter admin password"
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i className={`fas fa-${showPassword ? "eye-slash" : "eye"}`}></i>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-2 fw-bold rounded-3"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <><span className="spinner-border spinner-border-sm me-2" role="status"></span>Logging in...</>
                    ) : (
                      <><i className="fas fa-sign-in-alt me-2"></i>Login to Admin Panel</>
                    )}
                  </button>
                </form>

                <div className="text-center mt-3 pt-3 border-top">
                  <div className="d-flex justify-content-center gap-4 flex-wrap">
                    <Link to="/" className="text-primary text-decoration-none fw-bold">
                      <i className="fas fa-home me-1"></i> Home
                    </Link>
                    <Link to="/login" className="text-primary text-decoration-none fw-bold">
                      <i className="fas fa-user me-1"></i> User Login
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;