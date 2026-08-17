import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";

function Profile() {
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) {
      navigate("/login");
      return;
    }
    setUserData(user);
  }, [navigate]);

  if (!userData) {
    return <div className="d-flex justify-content-center align-items-center vh-100 bg-dark text-white">Loading...</div>;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9" }}>
      <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold text-primary" to="/">
            <i className="fas fa-hands-helping me-2"></i>Skills-Connect
          </Link>
          <div className="ms-auto">
            <Link to="/dashboard" className="btn btn-outline-secondary btn-sm rounded-pill">
              <i className="fas fa-arrow-left me-1"></i> Back
            </Link>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center"
            >
              <img src={userData.profilePhoto || "https://i.pravatar.cc/150"} className="rounded-circle shadow mb-3" alt="Profile" style={{ width: "120px", height: "120px", objectFit: "cover" }} />
              <h4 className="fw-bold">{userData.fullName}</h4>
              <p className="text-muted">{userData.fieldOfStudy || "Professional"}</p>
              <div className="d-flex justify-content-center gap-2 flex-wrap mb-3">
                <span className="badge bg-light text-dark border"><i className="fas fa-map-marker-alt text-danger me-1"></i>{userData.region || "Tanzania"}</span>
                <span className="badge bg-primary">{userData.educationLevel || "Certificate"}</span>
              </div>
              <div className="d-grid gap-2">
                <button className="btn btn-primary"><i className="fas fa-edit me-2"></i>Edit Profile</button>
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
              <h5 className="fw-bold mb-4"><i className="fas fa-info-circle text-primary me-2"></i>Professional Information</h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="text-muted small">Full Name</label>
                  <p className="fw-bold">{userData.fullName}</p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Email</label>
                  <p className="fw-bold">{userData.email}</p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Phone</label>
                  <p className="fw-bold">{userData.phoneNumber || "N/A"}</p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Location</label>
                  <p className="fw-bold">{userData.region || "N/A"}, {userData.area || "N/A"}</p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Field of Study</label>
                  <p className="fw-bold">{userData.fieldOfStudy || "N/A"}</p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Education Level</label>
                  <p className="fw-bold"><span className="badge bg-primary">{userData.educationLevel || "N/A"}</span></p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Experience</label>
                  <p className="fw-bold">{userData.experienceYears || "0"} years</p>
                </div>
                <div className="col-md-6">
                  <label className="text-muted small">Member Since</label>
                  <p className="fw-bold">{userData.registrationDate || "N/A"}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;