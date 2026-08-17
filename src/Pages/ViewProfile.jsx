import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import * as apiClient from "../api/firebaseClient";

function ViewProfile() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const { userId } = useParams();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(userData);
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    setIsLoading(true);
    try {
      const foundUser = await apiClient.getProfessional(userId);
      setUser(foundUser);
    } catch (error) {
      console.error('Error loading user:', error);
      setUser(null);
    }
    setIsLoading(false);
  };

  const viewPdf = (fileData, fileName) => {
    if (!fileData) {
      alert("PDF file is not available.");
      return;
    }
    setSelectedPdf({ data: fileData, name: fileName });
  };

  const closePdfViewer = () => {
    setSelectedPdf(null);
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="spinner-border text-primary" role="status"></div>
        <span className="ms-3 text-muted">Loading Profile...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light flex-column">
        <i className="fas fa-user-slash text-muted fa-4x mb-3"></i>
        <h4 className="text-muted">Professional Not Found</h4>
        <Link to="/dashboard" className="btn btn-primary mt-3 rounded-pill">Go Back</Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9" }}>
      <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold text-primary" to="/">
            <i className="fas fa-hands-helping me-2"></i>Skills-Connect
          </Link>
          
          <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#viewProfileNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="viewProfileNav">
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/dashboard">Find Pros</Link>
              </li>
              
              {currentUser ? (
                <li className="nav-item dropdown">
                  <button 
                    className="btn btn-light btn-sm rounded-circle dropdown-toggle" 
                    type="button" 
                    data-bs-toggle="dropdown" 
                    style={{ width: "40px", height: "40px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    {currentUser.profile_photo ? (
                      <img src={currentUser.profile_photo} alt="User" className="rounded-circle" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <i className="fas fa-user text-primary"></i>
                    )}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li><span className="dropdown-item-text fw-bold">{currentUser.full_name}</span></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li><Link to="/dashboard" className="dropdown-item"><i className="fas fa-users me-2"></i>Find Professionals</Link></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li><Link to="/account" className="dropdown-item"><i className="fas fa-user me-2"></i>My Account</Link></li>
                    <li><button onClick={() => {
                      localStorage.removeItem("isAuthenticated");
                      localStorage.removeItem("currentUser");
                      localStorage.removeItem("userEmail");
                      window.location.href = "/login";
                    }} className="dropdown-item text-danger"><i className="fas fa-sign-out-alt me-2"></i>Logout</button></li>
                  </ul>
                </li>
              ) : (
                <li className="nav-item d-flex gap-2">
                  <Link to="/login" className="btn btn-outline-primary btn-sm rounded-pill px-3">Login</Link>
                  <Link to="/register" className="btn btn-primary btn-sm rounded-pill px-3">Register</Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center sticky-top" style={{ top: "80px" }}
            >
              <div className="position-relative d-inline-block mb-3">
                <img 
                  src={user.profile_photo || "https://i.pravatar.cc/150"} 
                  className="rounded-circle shadow" 
                  alt="Profile" 
                  style={{ width: "140px", height: "140px", objectFit: "cover" }} 
                />
                {user.verified && (
                  <span className="position-absolute bottom-0 end-0 bg-success text-white rounded-circle p-2 border border-white">
                    <i className="fas fa-check" style={{ fontSize: "0.8rem" }}></i>
                  </span>
                )}
              </div>
              <h4 className="fw-bold">{user.full_name}</h4>
              <p className="text-muted mb-2">{user.field_of_study || "Professional"}</p>
              <div className="d-flex justify-content-center gap-2 flex-wrap mb-3">
                <span className="badge bg-light text-dark border">
                  <i className="fas fa-map-marker-alt text-danger me-1"></i>{user.region || "Tanzania"}
                </span>
                <span className="badge bg-primary">{user.education_level || "Certificate"}</span>
              </div>
              <div className="d-grid gap-2">
                <button className="btn btn-primary rounded-pill"><i className="fas fa-envelope me-2"></i>Contact Professional</button>
              </div>
            </motion.div>
          </div>

          <div className="col-lg-8">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="card border-0 shadow-sm rounded-4 p-4 bg-white"
            >
              <h5 className="fw-bold mb-4">
                <i className="fas fa-info-circle text-primary me-2"></i>Complete Profile Information
              </h5>
              
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Full Name</small>
                    <p className="fw-bold mb-0">{user.full_name}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Email Address</small>
                    <p className="fw-bold mb-0">{user.email}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Phone Number</small>
                    <p className="fw-bold mb-0">{user.phone_number || "N/A"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Age / Gender</small>
                    <p className="fw-bold mb-0">{user.age || "N/A"} yrs • {user.gender || "N/A"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Location (Region / Area)</small>
                    <p className="fw-bold mb-0">{user.region || "N/A"} • {user.area || "N/A"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Cardinal Location</small>
                    <p className="fw-bold mb-0">{user.cardinal_location || "N/A"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Field of Expertise</small>
                    <p className="fw-bold mb-0">{user.field_of_study || "N/A"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Education Level</small>
                    <p className="fw-bold mb-0"><span className="badge bg-primary">{user.education_level || "N/A"}</span></p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Experience</small>
                    <p className="fw-bold mb-0">{user.experience_years || "0"} years</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Preferred Job Type</small>
                    <p className="fw-bold mb-0">{user.preferred_job_type || "N/A"}</p>
                  </div>
                </div>
                <div className="col-12">
                  <div className="p-3 bg-light rounded-3">
                    <small className="text-muted d-block">Date of Birth / Registration</small>
                    <p className="fw-bold mb-0">{user.date_of_birth || "N/A"} • Joined: {user.registration_date || "N/A"}</p>
                  </div>
                </div>
              </div>

              <hr />
              <h5 className="fw-bold mb-3">
                <i className="fas fa-file-alt text-primary me-2"></i>Uploaded Documents
              </h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="card h-100 bg-light border-0 shadow-sm">
                    <div className="card-body text-center">
                      <i className="fas fa-file-pdf text-danger fa-2x mb-2"></i>
                      <h6 className="fw-bold">CV / Resume</h6>
                      <p className="text-muted small">{user.cv ? "PDF Available" : "Not uploaded"}</p>
                      {user.cv && (
                        <button className="btn btn-outline-primary btn-sm w-100 rounded-pill" onClick={() => viewPdf(user.cv, "CV")}>
                          <i className="fas fa-eye me-1"></i> View Inline
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card h-100 bg-light border-0 shadow-sm">
                    <div className="card-body text-center">
                      <i className="fas fa-file-alt text-warning fa-2x mb-2"></i>
                      <h6 className="fw-bold">Transcript</h6>
                      <p className="text-muted small">{user.transcript ? "PDF Available" : "Not uploaded"}</p>
                      {user.transcript && (
                        <button className="btn btn-outline-warning btn-sm w-100 rounded-pill" onClick={() => viewPdf(user.transcript, "Transcript")}>
                          <i className="fas fa-eye me-1"></i> View Inline
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card h-100 bg-light border-0 shadow-sm">
                    <div className="card-body text-center">
                      <i className="fas fa-certificate text-success fa-2x mb-2"></i>
                      <h6 className="fw-bold">Certificates</h6>
                      <p className="text-muted small">
                        {user.certificates?.length > 0 ? `${user.certificates.length} file(s)` : "Not uploaded"}
                      </p>
                      {user.certificates?.length > 0 && (
                        <button className="btn btn-outline-success btn-sm w-100 rounded-pill" onClick={() => viewPdf(user.certificates[0], "Certificate")}>
                          <i className="fas fa-eye me-1"></i> View Inline
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card h-100 bg-light border-0 shadow-sm">
                    <div className="card-body text-center">
                      <i className="fas fa-id-card text-info fa-2x mb-2"></i>
                      <h6 className="fw-bold">Birth Certificate</h6>
                      <p className="text-muted small">{user.birth_certificate ? "PDF Available" : "Not uploaded"}</p>
                      {user.birth_certificate && (
                        <button className="btn btn-outline-info btn-sm w-100 rounded-pill" onClick={() => viewPdf(user.birth_certificate, "Birth Certificate")}>
                          <i className="fas fa-eye me-1"></i> View Inline
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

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
                <iframe src={selectedPdf.data} className="w-100 h-100 border-0" title="Document Viewer"></iframe>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-secondary rounded-pill" onClick={closePdfViewer}>Close</button>
                <a href={selectedPdf.data} download={selectedPdf.name} className="btn btn-primary rounded-pill">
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

export default ViewProfile;