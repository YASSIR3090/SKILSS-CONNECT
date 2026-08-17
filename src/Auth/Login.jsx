import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useNavigate } from "react-router-dom";
import * as apiClient from "../api/firebaseClient";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Please enter both email and password");
      setIsLoading(false);
      return;
    }

    try {
      const result = await apiClient.loginProfessional(formData.email, formData.password);
      
      if (result.success) {
        // Store ONLY session data - remove PDFs from localStorage
        const { cv, transcript, certificates, birth_certificate, ...safeUserData } = result.user;
        
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("userEmail", formData.email);
        localStorage.setItem("currentUser", JSON.stringify(safeUserData));
        
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", formData.email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }
        
        setIsLoading(false);
        // Elekeza kwenye Account baada ya kuingia
        navigate("/account");
      } else {
        setError(result.message || "Invalid email or password");
        setIsLoading(false);
      }
    } catch (error) {
      setError(error.message || "Network error. Please try again.");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setFormData(prev => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6 col-xl-5">
            <div className="text-center mb-4">
              <div style={{ fontSize: "3rem", color: "#0d6efd", marginBottom: "10px" }}>
                <i className="fas fa-hands-helping"></i>
              </div>
              <h1 className="fw-bold text-dark">Professional Login</h1>
              <p className="text-muted">Access your account dashboard</p>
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
                    <label className="form-label fw-semibold">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleInputChange}
                      name="email"
                      required
                      placeholder="professional@example.com"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Password</label>
                    <div className="input-group">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        value={formData.password}
                        onChange={handleInputChange}
                        name="password"
                        required
                        placeholder="Enter your password"
                      />
                      <button className="btn btn-outline-secondary" type="button" onClick={() => setShowPassword(!showPassword)}>
                        <i className={`fas fa-${showPassword ? "eye-slash" : "eye"}`}></i>
                      </button>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="rememberMe" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                      <label className="form-check-label" htmlFor="rememberMe">Remember me</label>
                    </div>
                    <Link to="/reset" className="text-primary small text-decoration-none">Forgot password?</Link>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-2 fw-bold rounded-3"
                    disabled={isLoading}
                  >
                    {isLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-sign-in-alt me-2"></i>}
                    Sign In
                  </button>
                </form>

                <div className="text-center mt-3 pt-3 border-top">
                  <p className="mb-0 text-muted small">Don't have an account? <Link to="/register" className="text-primary fw-bold text-decoration-none">Register here</Link></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;