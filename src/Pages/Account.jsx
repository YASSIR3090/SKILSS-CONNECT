import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import * as apiClient from "../api/firebaseClient";

function Account() {
  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  
  const navigate = useNavigate();

  // ============ LOAD USER DATA FROM API ============
  useEffect(() => {
    const loadUserData = async () => {
      const user = JSON.parse(localStorage.getItem("currentUser"));
      if (!user) {
        navigate("/login");
        return;
      }

      setIsLoadingUser(true);
      try {
        // Fetch fresh data from API including PDFs
        const freshUserData = await apiClient.getProfessional(user.id);
        setUserData(freshUserData);
        setFormData(freshUserData);
      } catch (error) {
        console.error("Error loading user data:", error);
        // Fallback to localStorage if API fails
        setUserData(user);
        setFormData(user);
      } finally {
        setIsLoadingUser(false);
      }
    };

    loadUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("userEmail");
    navigate("/login");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const updatedUser = await apiClient.updateProfessional(userData.id, formData);
      
      // Store ONLY session data - remove PDFs from localStorage
      const { cv, transcript, certificates, birth_certificate, ...safeUserData } = updatedUser;
      localStorage.setItem('currentUser', JSON.stringify(safeUserData));
      
      // Update state with fresh data including PDFs
      setUserData(updatedUser);
      setFormData(updatedUser);
      
      setSuccess("✅ Profile updated successfully!");
      setIsEditing(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      setError("Error updating profile: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ============ PDF VIEWER FUNCTION ============
  const viewPdf = (base64Data, fileName) => {
    if (!base64Data) {
      alert("PDF file is not available.");
      return;
    }
    setSelectedPdf({ data: base64Data, name: fileName });
  };

  // ============ CLOSE PDF VIEWER ============
  const closePdfViewer = () => {
    setSelectedPdf(null);
  };

  // ============ LOADING STATE ============
  if (isLoadingUser) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: "3rem", height: "3rem" }}></div>
          <h5 className="text-muted">Loading your profile...</h5>
        </div>
      </div>
    );
  }

  if (!userData) {
    return <div className="d-flex justify-content-center align-items-center vh-100 bg-light">No data available</div>;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9" }}>
      {/* ============ NAVBAR ============ */}
      <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold text-primary" to="/">
            <i className="fas fa-hands-helping me-2"></i>Skills-Connect
          </Link>
          
          <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#accountNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="accountNav">
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/dashboard">Find Pros</Link>
              </li>
              
              <li className="nav-item dropdown">
                <button 
                  className="btn btn-light btn-sm rounded-circle dropdown-toggle" 
                  type="button" 
                  data-bs-toggle="dropdown" 
                  style={{ width: "40px", height: "40px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  {userData.profile_photo ? (
                    <img src={userData.profile_photo} alt="User" className="rounded-circle" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <i className="fas fa-user text-primary"></i>
                  )}
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><span className="dropdown-item-text fw-bold">{userData.full_name}</span></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><Link to="/dashboard" className="dropdown-item"><i className="fas fa-users me-2"></i>Find Professionals</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button onClick={handleLogout} className="dropdown-item text-danger"><i className="fas fa-sign-out-alt me-2"></i>Logout</button></li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* ============ MAIN CONTENT ============ */}
      <div className="container py-4">
        {success && <div className="alert alert-success rounded-3 shadow-sm">{success}</div>}
        {error && <div className="alert alert-danger rounded-3 shadow-sm">{error}</div>}

        {isEditing ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h4 className="fw-bold mb-4 text-primary"><i className="fas fa-edit me-2"></i>Edit Profile</h4>
            <form onSubmit={handleUpdateProfile}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input type="text" className="form-control" name="full_name" value={formData.full_name || ""} onChange={handleInputChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Email</label>
                  <input type="email" className="form-control" name="email" value={formData.email || ""} onChange={handleInputChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Phone Number</label>
                  <input type="text" className="form-control" name="phone_number" value={formData.phone_number || ""} onChange={handleInputChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Region</label>
                  <input type="text" className="form-control" name="region" value={formData.region || ""} onChange={handleInputChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Field of Study</label>
                  <input type="text" className="form-control" name="field_of_study" value={formData.field_of_study || ""} onChange={handleInputChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Education Level</label>
                  <input type="text" className="form-control" name="education_level" value={formData.education_level || ""} onChange={handleInputChange} />
                </div>
                <div className="col-12 d-flex gap-2 mt-3">
                  <button type="submit" className="btn btn-primary rounded-pill px-4" disabled={isLoading}>
                    {isLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-save me-2"></i>}
                    Save Changes
                  </button>
                  <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setIsEditing(false)}>Cancel</button>
                </div>
              </div>
            </form>
          </motion.div>
        ) : (
          <div className="row g-4">
            {/* ============ LEFT COLUMN - PROFILE CARD ============ */}
            <div className="col-lg-4">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
                <div className="mb-3">
                  <img 
                    src={userData.profile_photo || "https://i.pravatar.cc/150"} 
                    alt="Profile" 
                    className="rounded-circle shadow-sm" 
                    style={{ width: "150px", height: "150px", objectFit: "cover" }} 
                  />
                </div>
                <h4 className="fw-bold text-dark">{userData.full_name}</h4>
                <p className="text-muted mb-2">{userData.field_of_study || "Professional"}</p>
                <div className="d-flex justify-content-center gap-2 mb-3">
                  <span className="badge bg-light text-success border border-success"><i className="fas fa-check-circle me-1"></i>Verified</span>
                  <span className="badge bg-warning text-dark"><i className="fas fa-star me-1"></i>{userData.rating || "4.8"}</span>
                </div>
                
                <div className="bg-light p-3 rounded-3 mb-3 text-start">
                  <h6 className="fw-bold mb-2 small text-muted">Profile Completeness</h6>
                  <div className="progress mb-2" style={{ height: "6px" }}>
                    <div className="progress-bar bg-primary" style={{ width: "80%" }}></div>
                  </div>
                  <ul className="list-unstyled small mb-0 text-success">
                    <li><i className="fas fa-check-circle me-1"></i> CV Verified</li>
                    <li><i className="fas fa-check-circle me-1"></i> Certificate Verified</li>
                  </ul>
                </div>

                <button className="btn btn-primary w-100 rounded-pill" onClick={() => setIsEditing(true)}>
                  <i className="fas fa-edit me-2"></i> Edit Profile
                </button>
              </motion.div>
            </div>

            {/* ============ RIGHT COLUMN - ACCOUNT INFO ============ */}
            <div className="col-lg-8">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                <h4 className="fw-bold mb-3 text-dark">Account Information</h4>
                
                {/* ============ PROFESSIONAL PROFILE ============ */}
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                  <h5 className="fw-bold mb-3 border-bottom pb-2">Professional Profile</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <small className="text-muted d-block">Full Name</small>
                      <p className="fw-bold mb-0 text-dark">{userData.full_name}</p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Email</small>
                      <p className="fw-bold mb-0 text-dark">{userData.email} <i className="fas fa-check-circle text-success small"></i></p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Phone</small>
                      <p className="fw-bold mb-0 text-dark">{userData.phone_number || "N/A"}</p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Primary Location</small>
                      <p className="fw-bold mb-0 text-dark">{userData.region || "N/A"} {userData.area ? `(${userData.area})` : ""}</p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Cardinal Location</small>
                      <p className="fw-bold mb-0 text-dark">{userData.cardinal_location || "N/A"}</p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Field of Study</small>
                      <p className="fw-bold mb-0 text-dark">{userData.field_of_study || "N/A"}</p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Education Level</small>
                      <p className="fw-bold mb-0"><span className="badge bg-primary">{userData.education_level || "N/A"}</span></p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Experience</small>
                      <p className="fw-bold mb-0 text-dark">{userData.experience_years || "0"} Years</p>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block">Gender / Age</small>
                      <p className="fw-bold mb-0 text-dark">{userData.gender || "N/A"} / {userData.age || "N/A"} yrs</p>
                    </div>
                  </div>
                </div>

                {/* ============ UPLOADED DOCUMENTS ============ */}
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                  <h5 className="fw-bold mb-3 border-bottom pb-2">
                    <i className="fas fa-file-alt text-primary me-2"></i>Uploaded Documents
                  </h5>
                  <div className="row g-3">
                    {/* ===== CV / RESUME ===== */}
                    <div className="col-md-6">
                      <div className="card h-100 bg-light border-0 shadow-sm">
                        <div className="card-body text-center">
                          <i className="fas fa-file-pdf text-danger fa-2x mb-2"></i>
                          <h6 className="fw-bold">CV / Resume</h6>
                          <p className="text-muted small">{userData.cv ? "PDF Available" : "Not uploaded"}</p>
                          {userData.cv && (
                            <button className="btn btn-outline-primary btn-sm w-100 rounded-pill" onClick={() => viewPdf(userData.cv, "CV")}>
                              <i className="fas fa-eye me-1"></i> View Inline
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ===== TRANSCRIPT ===== */}
                    <div className="col-md-6">
                      <div className="card h-100 bg-light border-0 shadow-sm">
                        <div className="card-body text-center">
                          <i className="fas fa-file-alt text-warning fa-2x mb-2"></i>
                          <h6 className="fw-bold">Transcript</h6>
                          <p className="text-muted small">{userData.transcript ? "PDF Available" : "Not uploaded"}</p>
                          {userData.transcript && (
                            <button className="btn btn-outline-warning btn-sm w-100 rounded-pill" onClick={() => viewPdf(userData.transcript, "Transcript")}>
                              <i className="fas fa-eye me-1"></i> View Inline
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ===== CERTIFICATES ===== */}
                    <div className="col-md-6">
                      <div className="card h-100 bg-light border-0 shadow-sm">
                        <div className="card-body text-center">
                          <i className="fas fa-certificate text-success fa-2x mb-2"></i>
                          <h6 className="fw-bold">Certificates</h6>
                          <p className="text-muted small">
                            {userData.certificates?.length > 0 ? `${userData.certificates.length} file(s)` : "Not uploaded"}
                          </p>
                          {userData.certificates?.length > 0 && (
                            <button className="btn btn-outline-success btn-sm w-100 rounded-pill" onClick={() => viewPdf(userData.certificates[0], "Certificate")}>
                              <i className="fas fa-eye me-1"></i> View Inline
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ===== BIRTH CERTIFICATE ===== */}
                    <div className="col-md-6">
                      <div className="card h-100 bg-light border-0 shadow-sm">
                        <div className="card-body text-center">
                          <i className="fas fa-id-card text-info fa-2x mb-2"></i>
                          <h6 className="fw-bold">Birth Certificate</h6>
                          <p className="text-muted small">{userData.birth_certificate ? "PDF Available" : "Not uploaded"}</p>
                          {userData.birth_certificate && (
                            <button className="btn btn-outline-info btn-sm w-100 rounded-pill" onClick={() => viewPdf(userData.birth_certificate, "Birth Certificate")}>
                              <i className="fas fa-eye me-1"></i> View Inline
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ============ ACCOUNT STATUS ============ */}
                <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                  <h5 className="fw-bold mb-3 border-bottom pb-2">Account Status</h5>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <small className="text-muted d-block">Profile Visible</small>
                    </div>
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" role="switch" id="profileVisibility" defaultChecked />
                    </div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-muted d-block">Registration Date</small>
                    </div>
                    <div>
                      <p className="fw-bold mb-0 text-dark small">{userData.registration_date || "N/A"}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>

      {/* ============ PDF VIEWER MODAL ============ */}
      {selectedPdf && (
        <div 
          className="modal fade show" 
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.7)", zIndex: 2000 }}
          onClick={closePdfViewer}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">
                  <i className="fas fa-file-pdf text-danger me-2"></i>
                  {selectedPdf.name}
                </h5>
                <button className="btn-close" onClick={closePdfViewer}></button>
              </div>
              <div className="modal-body p-0" style={{ height: "70vh" }}>
                <iframe 
                  src={selectedPdf.data} 
                  className="w-100 h-100 border-0" 
                  title="Document Viewer"
                ></iframe>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-secondary rounded-pill" onClick={closePdfViewer}>
                  <i className="fas fa-times me-2"></i> Close
                </button>
                <a 
                  href={selectedPdf.data} 
                  download={selectedPdf.name} 
                  className="btn btn-primary rounded-pill"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fas fa-download me-2"></i> Download
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Account;