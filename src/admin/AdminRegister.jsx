import React, { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';

function AdminRegister() {
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    gender: "",
    maritalStatus: "",
    phoneNumber: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    // Validate required fields
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError("Please fill in all required fields");
      setIsLoading(false);
      return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    // Validate phone number
    if (formData.phoneNumber.length !== 9 || !/^\d+$/.test(formData.phoneNumber)) {
      setError("Phone number must be 9 digits (e.g., 712345678)");
      setIsLoading(false);
      return;
    }

    // Validate password
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      // Check if admin with this email already exists
      const existingAdmins = JSON.parse(localStorage.getItem('adminUsers')) || [];
      if (existingAdmins.some(admin => admin.email.toLowerCase() === formData.email.toLowerCase())) {
        setError("Admin with this email already exists");
        setIsLoading(false);
        return;
      }

      // Create admin user object
      const adminUser = {
        id: Date.now(),
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        gender: formData.gender,
        maritalStatus: formData.maritalStatus,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        password: formData.password,
        registrationDate: new Date().toLocaleString(),
        status: "active",
        role: "admin"
      };

      // Save admin to localStorage
      existingAdmins.push(adminUser);
      localStorage.setItem('adminUsers', JSON.stringify(existingAdmins));

      setSuccess("✅ Admin account created successfully! Redirecting to login...");
      
      // Clear form
      setFormData({
        firstName: "",
        middleName: "",
        lastName: "",
        gender: "",
        maritalStatus: "",
        phoneNumber: "",
        email: "",
        password: "",
        confirmPassword: ""
      });

      // Redirect to admin login
      setTimeout(() => {
        setIsLoading(false);
        navigate('/admin-login');
      }, 2000);
    }, 1500);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 0",
        position: "relative",
        overflow: "hidden"
      }}
    >
      {/* Animated Background */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0
      }}>
        {["🔧", "⚡", "🩺", "💻", "🏗️", "🚗", "👨‍🏫", "👨‍🍳"].map((icon, i) => (
          <div 
            key={i}
            style={{
              position: "absolute",
              fontSize: "1.5rem",
              opacity: 0.05,
              animation: `float ${18 + i * 2}s infinite linear`,
              left: `${5 + (i * 12)}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`
            }}
          >
            {icon}
          </div>
        ))}
      </div>

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            {/* Header */}
            <div className="text-center mb-4">
              <div style={{
                display: "inline-block",
                padding: "15px",
                background: "rgba(0, 168, 255, 0.1)",
                borderRadius: "50%",
                marginBottom: "15px"
              }}>
                <i className="fas fa-user-shield" style={{
                  fontSize: "3rem",
                  color: "#00a8ff"
                }}></i>
              </div>
              <h1 style={{
                color: "white",
                fontWeight: "bold",
                fontSize: "2rem"
              }}>
                Admin Registration
              </h1>
              <p style={{ color: "rgba(255,255,255,0.7)" }}>
                Create Administrator Account for Skills-Connect
              </p>
            </div>

            {/* Register Card */}
            <div className="card shadow border-0 rounded-4" style={{
              background: "rgba(255, 255, 255, 0.05)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(0, 168, 255, 0.1)",
              overflow: "hidden"
            }}>
              <div className="card-body p-4 p-md-5">
                {error && (
                  <div className="alert alert-danger d-flex align-items-center" role="alert" style={{
                    background: "rgba(220, 53, 69, 0.1)",
                    border: "1px solid rgba(220, 53, 69, 0.3)",
                    color: "#ff6b6b",
                    borderRadius: "10px"
                  }}>
                    <i className="fas fa-exclamation-triangle me-3"></i>
                    {error}
                  </div>
                )}

                {success && (
                  <div className="alert alert-success d-flex align-items-center" role="alert" style={{
                    background: "rgba(40, 167, 69, 0.1)",
                    border: "1px solid rgba(40, 167, 69, 0.3)",
                    color: "#28a745",
                    borderRadius: "10px"
                  }}>
                    <i className="fas fa-check-circle me-3"></i>
                    {success}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row">
                    {/* First Name */}
                    <div className="col-md-4 mb-3">
                      <label htmlFor="firstName" className="form-label text-light">
                        First Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="John"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "white",
                          padding: "10px 14px"
                        }}
                      />
                    </div>

                    {/* Middle Name */}
                    <div className="col-md-4 mb-3">
                      <label htmlFor="middleName" className="form-label text-light">
                        Middle Name
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        id="middleName"
                        name="middleName"
                        value={formData.middleName}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        placeholder="Michael"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "white",
                          padding: "10px 14px"
                        }}
                      />
                    </div>

                    {/* Last Name */}
                    <div className="col-md-4 mb-3">
                      <label htmlFor="lastName" className="form-label text-light">
                        Last Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="Doe"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "white",
                          padding: "10px 14px"
                        }}
                      />
                    </div>

                    {/* Gender */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="gender" className="form-label text-light">
                        Gender <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select rounded-3"
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "white",
                          padding: "10px 14px"
                        }}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Marital Status */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="maritalStatus" className="form-label text-light">
                        Marital Status <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select rounded-3"
                        id="maritalStatus"
                        name="maritalStatus"
                        value={formData.maritalStatus}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "white",
                          padding: "10px 14px"
                        }}
                      >
                        <option value="">Select Status</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                      </select>
                    </div>

                    {/* Phone Number */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="phoneNumber" className="form-label text-light">
                        Phone Number <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text" style={{
                          background: "rgba(0, 168, 255, 0.2)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "#00a8ff"
                        }}>+255</span>
                        <input
                          type="tel"
                          className="form-control rounded-3"
                          id="phoneNumber"
                          name="phoneNumber"
                          placeholder="712345678"
                          pattern="[0-9]{9}"
                          maxLength="9"
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading}
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(0, 168, 255, 0.3)",
                            color: "white",
                            padding: "10px 14px"
                          }}
                        />
                      </div>
                      <small className="text-muted">9 digits (e.g., 712345678)</small>
                    </div>

                    {/* Email */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="email" className="form-label text-light">
                        Email Address <span className="text-danger">*</span>
                      </label>
                      <input
                        type="email"
                        className="form-control rounded-3"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={isLoading}
                        placeholder="admin@skillsconnect.co.tz"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)",
                          color: "white",
                          padding: "10px 14px"
                        }}
                      />
                    </div>

                    {/* Password */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="password" className="form-label text-light">
                        Password <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="form-control rounded-3"
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required
                          minLength="6"
                          disabled={isLoading}
                          placeholder="Password (6+ characters)"
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(0, 168, 255, 0.3)",
                            color: "white",
                            padding: "10px 14px"
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-light"
                          onClick={() => setShowPassword(!showPassword)}
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(0, 168, 255, 0.3)",
                            color: "#aaa"
                          }}
                        >
                          <i className={`fas fa-${showPassword ? "eye-slash" : "eye"}`}></i>
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="col-md-6 mb-3">
                      <label htmlFor="confirmPassword" className="form-label text-light">
                        Confirm Password <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          className="form-control rounded-3"
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading}
                          placeholder="Confirm password"
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(0, 168, 255, 0.3)",
                            color: "white",
                            padding: "10px 14px"
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-light"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(0, 168, 255, 0.3)",
                            color: "#aaa"
                          }}
                        >
                          <i className={`fas fa-${showConfirmPassword ? "eye-slash" : "eye"}`}></i>
                        </button>
                      </div>
                      {formData.password && formData.confirmPassword && (
                        <small className={formData.password === formData.confirmPassword ? "text-success" : "text-danger"}>
                          {formData.password === formData.confirmPassword ? 
                            "✅ Passwords match" : 
                            "❌ Passwords do not match"}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* Terms */}
                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="terms"
                        required
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(0, 168, 255, 0.3)"
                        }}
                      />
                      <label className="form-check-label text-light" htmlFor="terms">
                        I agree to the <Link to="#" className="text-info">Terms of Service</Link> and 
                        <Link to="#" className="text-info"> Privacy Policy</Link>
                      </label>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn w-100 py-3 fw-bold rounded-3"
                    disabled={isLoading}
                    style={{
                      background: isHovering 
                        ? "linear-gradient(135deg, #0097e6, #0088cc)" 
                        : "linear-gradient(135deg, #00a8ff, #0097e6)",
                      border: "none",
                      color: "white",
                      transition: "all 0.3s ease",
                      transform: isHovering ? "translateY(-2px)" : "translateY(0)",
                      boxShadow: isHovering 
                        ? "0 10px 25px rgba(0, 168, 255, 0.4)" 
                        : "0 5px 15px rgba(0, 168, 255, 0.2)"
                    }}
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user-plus me-2"></i>
                        Create Admin Account
                      </>
                    )}
                  </button>
                </form>

                {/* Links */}
                <div className="text-center mt-4 pt-3 border-top" style={{
                  borderColor: "rgba(0, 168, 255, 0.2)"
                }}>
                  <div className="d-flex justify-content-center gap-4 flex-wrap">
                    <Link 
                      to="/admin-login" 
                      className="text-decoration-none"
                      style={{ color: "#00a8ff" }}
                    >
                      <i className="fas fa-sign-in-alt me-1"></i>
                      Admin Login
                    </Link>
                    <Link 
                      to="/" 
                      className="text-decoration-none"
                      style={{ color: "#00a8ff" }}
                    >
                      <i className="fas fa-home me-1"></i>
                      Home
                    </Link>
                    <Link 
                      to="/login" 
                      className="text-decoration-none"
                      style={{ color: "#00a8ff" }}
                    >
                      <i className="fas fa-user me-1"></i>
                      User Login
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style>
        {`
          @keyframes float {
            0% {
              transform: translateY(0) rotate(0deg);
            }
            25% {
              transform: translateY(-50px) rotate(90deg);
            }
            50% {
              transform: translateY(-100px) rotate(180deg);
            }
            75% {
              transform: translateY(-50px) rotate(270deg);
            }
            100% {
              transform: translateY(0) rotate(360deg);
            }
          }
          
          .form-control:focus, .form-select:focus {
            background: rgba(255,255,255,0.1) !important;
            border-color: #00a8ff !important;
            box-shadow: 0 0 0 0.25rem rgba(0, 168, 255, 0.25) !important;
            color: white !important;
          }
          
          .form-control::placeholder, .form-select::placeholder {
            color: rgba(255,255,255,0.4) !important;
          }
          
          .form-select option {
            background: #203a43;
            color: white;
          }
          
          .btn:active {
            transform: scale(0.98) !important;
          }
        `}
      </style>

      {/* Font Awesome */}
      <link 
        rel="stylesheet" 
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" 
      />
    </div>
  );
}

export default AdminRegister;