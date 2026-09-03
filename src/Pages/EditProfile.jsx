import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "../api/apiClient";

function EditProfile() {
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedPdf, setSelectedPdf] = useState(null);

  // ============ FORM DATA ============
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    age: "",
    gender: "",
    date_of_birth: "",
    area: "",
    region: "",
    cardinal_location: "",
    field_of_study: "",
    education_level: "",
    experience_years: "0",
    preferred_job_type: ""
  });

  // ============ FILE DATA ============
  const [filePreviews, setFilePreviews] = useState({
    passportPhoto: null
  });
  
  const [fileData, setFileData] = useState({
    cv: null,
    transcript: null,
    certificates: [],
    birth_certificate: null
  });

  const [newFiles, setNewFiles] = useState({
    passportPhoto: null,
    cv: null,
    transcript: null,
    certificates: null,
    birth_certificate: null
  });

  // ============ DATA ZA FORM ============
  const tanzaniaRegions = [
    "Dar es Salaam", "Arusha", "Kilimanjaro", "Tanga", "Morogoro", 
    "Pwani", "Dodoma", "Mwanza", "Mbeya", "Zanzibar", "Iringa", 
    "Ruvuma", "Rukwa", "Katavi", "Kigoma", "Tabora", "Singida", 
    "Manyara", "Geita", "Simiyu", "Songwe", "Njombe", "Lindi", "Mtwara"
  ];

  const cardinalLocations = ["North", "South", "East", "West", "Central"];
  const educationLevels = ["Certificate", "Diploma", "Bachelor's Degree", "Master's Degree", "PhD"];
  const jobTypes = ["Full-time", "Part-time", "Contract", "Freelance"];
  const experienceYears = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

  // ============ LOAD USER DATA ============
  useEffect(() => {
    const loadUserData = async () => {
      const user = JSON.parse(localStorage.getItem("currentUser"));
      
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const freshUserData = await apiClient.getProfessional(user.id);
        console.log("📝 Loaded user data:", freshUserData);
        
        setFormData({
          full_name: freshUserData.full_name || "",
          email: freshUserData.email || "",
          phone_number: freshUserData.phone_number || "",
          age: freshUserData.age ? String(freshUserData.age) : "",
          gender: freshUserData.gender || "",
          date_of_birth: freshUserData.date_of_birth || "",
          area: freshUserData.area || "",
          region: freshUserData.region || "",
          cardinal_location: freshUserData.cardinal_location || "",
          field_of_study: freshUserData.field_of_study || "",
          education_level: freshUserData.education_level || "",
          experience_years: freshUserData.experience_years ? String(freshUserData.experience_years) : "0",
          preferred_job_type: freshUserData.preferred_job_type || ""
        });

        setFilePreviews({
          passportPhoto: freshUserData.profile_photo || null
        });

        setFileData({
          cv: freshUserData.cv || null,
          transcript: freshUserData.transcript || null,
          certificates: freshUserData.certificates || [],
          birth_certificate: freshUserData.birth_certificate || null
        });

        setIsLoading(false);
        
      } catch (error) {
        console.error("❌ Error loading user data:", error);
        setFormData({
          full_name: user.full_name || "",
          email: user.email || "",
          phone_number: user.phone_number || "",
          age: user.age ? String(user.age) : "",
          gender: user.gender || "",
          date_of_birth: user.date_of_birth || "",
          area: user.area || "",
          region: user.region || "",
          cardinal_location: user.cardinal_location || "",
          field_of_study: user.field_of_study || "",
          education_level: user.education_level || "",
          experience_years: user.experience_years ? String(user.experience_years) : "0",
          preferred_job_type: user.preferred_job_type || ""
        });
        
        setFilePreviews({
          passportPhoto: user.profile_photo || null
        });
        
        setFileData({
          cv: user.cv || null,
          transcript: user.transcript || null,
          certificates: user.certificates || [],
          birth_certificate: user.birth_certificate || null
        });
        
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (name === "date_of_birth" && value) {
      const birthDate = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
      setFormData(prev => ({ ...prev, age: String(age) }));
    }
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Data = e.target.result;
        
        if (fileType === 'passportPhoto') {
          setFilePreviews(prev => ({ ...prev, passportPhoto: base64Data }));
          setNewFiles(prev => ({ ...prev, passportPhoto: file }));
        } else if (fileType === 'certificates') {
          setFileData(prev => ({ 
            ...prev, 
            certificates: [...prev.certificates, base64Data] 
          }));
          setNewFiles(prev => ({ ...prev, certificates: file }));
        } else {
          setFileData(prev => ({ ...prev, [fileType]: base64Data }));
          setNewFiles(prev => ({ ...prev, [fileType]: file }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeCertificate = (index) => {
    setFileData(prev => ({
      ...prev,
      certificates: prev.certificates.filter((_, i) => i !== index)
    }));
  };

  const viewPdf = (base64Data, fileName) => {
    if (!base64Data) {
      alert("PDF file is not available.");
      return;
    }
    setSelectedPdf({ data: base64Data, name: fileName });
  };

  const closePdfViewer = () => {
    setSelectedPdf(null);
  };

  // ============ HANDLE SUBMIT - IMEBORESHA ============
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    // Validate required fields
    const requiredFields = ['full_name', 'email', 'phone_number', 'date_of_birth', 'region', 'area', 'field_of_study', 'education_level'];
    const missing = requiredFields.filter(field => !formData[field] || formData[field].trim() === '');
    
    if (missing.length > 0) {
      setError(`⚠️ Please fill in all required fields: ${missing.join(', ')}`);
      setIsSaving(false);
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem("currentUser"));
      if (!user || !user.id) {
        setError("User not found. Please login again.");
        setIsSaving(false);
        return;
      }

      // ============ ANDAA DATA KWA API ============
      const userData = {
        full_name: formData.full_name,
        email: formData.email,
        phone_number: formData.phone_number,
        age: parseInt(formData.age) || 0,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth,
        area: formData.area,
        region: formData.region,
        cardinal_location: formData.cardinal_location || "",
        field_of_study: formData.field_of_study,
        education_level: formData.education_level,
        experience_years: parseInt(formData.experience_years) || 0,
        preferred_job_type: formData.preferred_job_type || "",
        // ============ PICHA MPYA INAHIFADHIWA HAPA ============
        profile_photo: filePreviews.passportPhoto || null,
        cv: fileData.cv || null,
        transcript: fileData.transcript || null,
        certificates: fileData.certificates || [],
        birth_certificate: fileData.birth_certificate || null
      };

      console.log("📤 Updating profile with data:", userData);
      console.log("📸 Profile photo:", userData.profile_photo ? "✅ Exists" : "❌ Missing");

      const result = await apiClient.updateProfessional(user.id, userData);
      console.log("✅ Update successful:", result);

      // ============ HIFADHI DATA MPYA KWENYE LOCALSTORAGE ============
      const { cv, transcript, certificates, birth_certificate, ...safeUserData } = result;
      localStorage.setItem('currentUser', JSON.stringify(safeUserData));
      
      // ============ PIA SASISHA allUsersData ============
      try {
        const allUsers = JSON.parse(localStorage.getItem('allUsersData') || '[]');
        const updatedUsers = allUsers.map(u => 
          u.id === safeUserData.id ? safeUserData : u
        );
        localStorage.setItem('allUsersData', JSON.stringify(updatedUsers));
      } catch (e) {
        console.log("Could not update allUsersData cache");
      }

      setSuccess("✅ Profile updated successfully!");

      setTimeout(() => {
        navigate("/account");
      }, 1500);

    } catch (error) {
      console.error("❌ Update error:", error);
      
      if (typeof error === 'object' && error !== null) {
        const errorMessages = Object.entries(error)
          .map(([key, val]) => {
            const message = Array.isArray(val) ? val.join(', ') : val;
            const fieldNames = {
              'email': 'Email',
              'password': 'Password',
              'full_name': 'Full Name',
              'phone_number': 'Phone Number',
              'region': 'Region',
              'field_of_study': 'Field of Study'
            };
            const fieldLabel = fieldNames[key] || key;
            return `${fieldLabel}: ${message}`;
          })
          .join(" | ");
        setError(errorMessages || "Update failed. Please check your data.");
      } else {
        setError("Update failed. Please try again.");
      }
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: "3rem", height: "3rem" }}></div>
          <h5 className="text-muted">Loading profile...</h5>
        </div>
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
          <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#editNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="editNav">
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/dashboard">Find Pros</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to="/account">My Account</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-4"
            >
              <h2 className="fw-bold text-primary">
                <i className="fas fa-user-edit me-2"></i>Edit Profile
              </h2>
              <p className="text-muted">Update your professional information</p>
            </motion.div>

            {success && (
              <div className="alert alert-success alert-dismissible fade show rounded-3">
                <i className="fas fa-check-circle me-2"></i>
                {success}
                <button type="button" className="btn-close" onClick={() => setSuccess("")}></button>
              </div>
            )}
            
            {error && (
              <div className="alert alert-danger alert-dismissible fade show rounded-3">
                <i className="fas fa-exclamation-circle me-2"></i>
                {error}
                <button type="button" className="btn-close" onClick={() => setError("")}></button>
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card border-0 shadow-lg rounded-4 bg-white"
            >
              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleSubmit}>
                  
                  {/* ===== SECTION 1: PERSONAL ===== */}
                  <div className="mb-4 pb-3 border-bottom">
                    <h5 className="fw-bold text-primary mb-3">
                      <i className="fas fa-user me-2"></i>Personal Information
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Full Name *</label>
                        <input type="text" className="form-control" name="full_name" value={formData.full_name} onChange={handleInputChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Email Address *</label>
                        <input type="email" className="form-control" name="email" value={formData.email} onChange={handleInputChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Phone Number *</label>
                        <input type="tel" className="form-control" name="phone_number" value={formData.phone_number} onChange={handleInputChange} required placeholder="e.g. 0712345678" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Date of Birth *</label>
                        <input type="date" className="form-control" name="date_of_birth" value={formData.date_of_birth} onChange={handleInputChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Gender</label>
                        <select className="form-select" name="gender" value={formData.gender} onChange={handleInputChange}>
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Age</label>
                        <input type="number" className="form-control" value={formData.age} disabled />
                        <small className="text-muted">Auto-calculated from date of birth</small>
                      </div>
                    </div>
                  </div>

                  {/* ===== SECTION 2: LOCATION ===== */}
                  <div className="mb-4 pb-3 border-bottom">
                    <h5 className="fw-bold text-primary mb-3">
                      <i className="fas fa-map-marker-alt me-2"></i>Location Information
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Region *</label>
                        <select className="form-select" name="region" value={formData.region} onChange={handleInputChange} required>
                          <option value="">Select Region</option>
                          {tanzaniaRegions.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">District / Area *</label>
                        <input type="text" className="form-control" name="area" value={formData.area} onChange={handleInputChange} required placeholder="e.g. Kinondoni, Ilala" />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Cardinal Location</label>
                        <select className="form-select" name="cardinal_location" value={formData.cardinal_location} onChange={handleInputChange}>
                          <option value="">Select</option>
                          {cardinalLocations.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Field of Expertise *</label>
                        <input type="text" className="form-control" name="field_of_study" value={formData.field_of_study} onChange={handleInputChange} required placeholder="e.g. Electrician, Software Engineer, Plumber" />
                      </div>
                    </div>
                  </div>

                  {/* ===== SECTION 3: EDUCATION ===== */}
                  <div className="mb-4 pb-3 border-bottom">
                    <h5 className="fw-bold text-primary mb-3">
                      <i className="fas fa-graduation-cap me-2"></i>Education & Experience
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Education Level *</label>
                        <select className="form-select" name="education_level" value={formData.education_level} onChange={handleInputChange} required>
                          <option value="">Select</option>
                          {educationLevels.map(e => <option key={e} value={e}>{e}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Years of Experience</label>
                        <select className="form-select" name="experience_years" value={formData.experience_years} onChange={handleInputChange}>
                          {experienceYears.map(y => <option key={y} value={y}>{y} {y === 1 ? 'year' : 'years'}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Preferred Job Type</label>
                        <select className="form-select" name="preferred_job_type" value={formData.preferred_job_type} onChange={handleInputChange}>
                          <option value="">Select</option>
                          {jobTypes.map(j => <option key={j} value={j}>{j}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* ===== SECTION 4: DOCUMENTS ===== */}
                  <div className="mb-4">
                    <h5 className="fw-bold text-primary mb-3">
                      <i className="fas fa-file-alt me-2"></i>Uploaded Documents
                    </h5>
                    
                    <div className="row g-4">
                      {/* Passport Photo */}
                      <div className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          <div className="card-body text-center p-4">
                            <i className="fas fa-camera text-primary fa-2x mb-2"></i>
                            <h6 className="fw-bold">Passport Photo</h6>
                            {filePreviews.passportPhoto ? (
                              <>
                                <img 
                                  src={filePreviews.passportPhoto} 
                                  alt="Passport" 
                                  className="img-thumbnail rounded-circle mb-2" 
                                  style={{ width: "120px", height: "120px", objectFit: "cover" }}
                                />
                                <p className="text-success small">✅ Photo uploaded</p>
                              </>
                            ) : (
                              <p className="text-muted small">No photo uploaded</p>
                            )}
                            <input 
                              type="file" 
                              className="form-control mt-2" 
                              accept="image/*" 
                              onChange={(e) => handleFileChange(e, 'passportPhoto')}
                            />
                            <small className="text-muted">Upload new photo to replace</small>
                          </div>
                        </div>
                      </div>

                      {/* CV / Resume */}
                      <div className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          <div className="card-body text-center p-4">
                            <i className="fas fa-file-pdf text-danger fa-2x mb-2"></i>
                            <h6 className="fw-bold">CV / Resume</h6>
                            {fileData.cv ? (
                              <>
                                <p className="text-success">✅ PDF Available</p>
                                <button type="button" className="btn btn-sm btn-outline-primary rounded-pill" onClick={() => viewPdf(fileData.cv, "CV")}>
                                  <i className="fas fa-eye me-1"></i> View
                                </button>
                              </>
                            ) : (
                              <p className="text-muted small">No CV uploaded</p>
                            )}
                            <input type="file" className="form-control mt-2" accept=".pdf" onChange={(e) => handleFileChange(e, 'cv')} />
                            <small className="text-muted">Upload new PDF to replace</small>
                          </div>
                        </div>
                      </div>

                      {/* Transcript */}
                      <div className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          <div className="card-body text-center p-4">
                            <i className="fas fa-file-alt text-warning fa-2x mb-2"></i>
                            <h6 className="fw-bold">Transcript</h6>
                            {fileData.transcript ? (
                              <>
                                <p className="text-success">✅ PDF Available</p>
                                <button type="button" className="btn btn-sm btn-outline-warning rounded-pill" onClick={() => viewPdf(fileData.transcript, "Transcript")}>
                                  <i className="fas fa-eye me-1"></i> View
                                </button>
                              </>
                            ) : (
                              <p className="text-muted small">No transcript uploaded</p>
                            )}
                            <input type="file" className="form-control mt-2" accept=".pdf" onChange={(e) => handleFileChange(e, 'transcript')} />
                            <small className="text-muted">Upload new PDF to replace</small>
                          </div>
                        </div>
                      </div>

                      {/* Certificates */}
                      <div className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          <div className="card-body text-center p-4">
                            <i className="fas fa-certificate text-success fa-2x mb-2"></i>
                            <h6 className="fw-bold">Certificates</h6>
                            {fileData.certificates && fileData.certificates.length > 0 ? (
                              <>
                                <p className="text-success">✅ {fileData.certificates.length} file(s)</p>
                                <div className="d-flex flex-wrap gap-1 justify-content-center">
                                  {fileData.certificates.map((cert, index) => (
                                    <button key={index} type="button" className="btn btn-sm btn-outline-success rounded-pill" onClick={() => viewPdf(cert, `Certificate ${index + 1}`)}>
                                      <i className="fas fa-eye me-1"></i> {index + 1}
                                    </button>
                                  ))}
                                  <button type="button" className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => removeCertificate(0)}>
                                    <i className="fas fa-trash me-1"></i> Remove
                                  </button>
                                </div>
                              </>
                            ) : (
                              <p className="text-muted small">No certificates uploaded</p>
                            )}
                            <input type="file" className="form-control mt-2" accept=".pdf" onChange={(e) => handleFileChange(e, 'certificates')} />
                            <small className="text-muted">Upload new PDF to add</small>
                          </div>
                        </div>
                      </div>

                      {/* Birth Certificate */}
                      <div className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm bg-light">
                          <div className="card-body text-center p-4">
                            <i className="fas fa-id-card text-info fa-2x mb-2"></i>
                            <h6 className="fw-bold">Birth Certificate</h6>
                            {fileData.birth_certificate ? (
                              <>
                                <p className="text-success">✅ PDF Available</p>
                                <button type="button" className="btn btn-sm btn-outline-info rounded-pill" onClick={() => viewPdf(fileData.birth_certificate, "Birth Certificate")}>
                                  <i className="fas fa-eye me-1"></i> View
                                </button>
                              </>
                            ) : (
                              <p className="text-muted small">No birth certificate uploaded</p>
                            )}
                            <input type="file" className="form-control mt-2" accept=".pdf" onChange={(e) => handleFileChange(e, 'birth_certificate')} />
                            <small className="text-muted">Upload new PDF to replace</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ===== BUTTONS ===== */}
                  <div className="d-flex gap-3 mt-4 pt-3 border-top">
                    <Link to="/account" className="btn btn-outline-secondary rounded-pill px-4">
                      <i className="fas fa-arrow-left me-2"></i>Cancel
                    </Link>
                    <button type="submit" className="btn btn-primary rounded-pill px-5 flex-grow-1" disabled={isSaving}>
                      {isSaving ? (
                        <span className="spinner-border spinner-border-sm me-2"></span>
                      ) : (
                        <i className="fas fa-save me-2"></i>
                      )}
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>

                </form>
              </div>
            </motion.div>

            {/* ===== SUMMARY ===== */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 p-3 bg-white rounded-4 border shadow-sm"
            >
              <h6 className="fw-bold text-primary mb-2">
                <i className="fas fa-info-circle me-2"></i>Profile Summary
              </h6>
              <div className="row g-2 small">
                <div className="col-md-3">
                  <span className="text-muted">Name:</span> <strong>{formData.full_name || "N/A"}</strong>
                </div>
                <div className="col-md-3">
                  <span className="text-muted">Email:</span> <strong>{formData.email || "N/A"}</strong>
                </div>
                <div className="col-md-3">
                  <span className="text-muted">Region:</span> <strong>{formData.region || "N/A"}</strong>
                </div>
                <div className="col-md-3">
                  <span className="text-muted">Field:</span> <strong>{formData.field_of_study || "N/A"}</strong>
                </div>
                <div className="col-md-3">
                  <span className="text-muted">Education:</span> <strong>{formData.education_level || "N/A"}</strong>
                </div>
                <div className="col-md-3">
                  <span className="text-muted">Experience:</span> <strong>{formData.experience_years || "0"} years</strong>
                </div>
                <div className="col-md-3">
                  <span className="text-muted">Documents:</span>
                  <strong>
                    {filePreviews.passportPhoto ? " 📷" : ""}
                    {fileData.cv ? " 📄" : ""}
                    {fileData.transcript ? " 📑" : ""}
                    {fileData.certificates?.length > 0 ? ` 📜(${fileData.certificates.length})` : ""}
                    {fileData.birth_certificate ? " 🆔" : ""}
                    {!filePreviews.passportPhoto && !fileData.cv && !fileData.transcript && !fileData.certificates?.length && !fileData.birth_certificate ? " None" : ""}
                  </strong>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </div>

      {/* ============ PDF VIEWER ============ */}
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
                <button className="btn btn-secondary rounded-pill" onClick={closePdfViewer}>
                  <i className="fas fa-times me-2"></i> Close
                </button>
                <a href={selectedPdf.data} download={selectedPdf.name} className="btn btn-primary rounded-pill" target="_blank" rel="noopener noreferrer">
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

export default EditProfile;