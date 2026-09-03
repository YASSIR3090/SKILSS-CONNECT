import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

function Register() {
  const [formData, setFormData] = useState({
    full_name: "", age: "", email: "", password: "", confirmPassword: "",
    phone_number: "", area: "", region: "", cardinal_location: "", field_of_study: "",
    gender: "", date_of_birth: "", experience_years: "0", education_level: "", preferred_job_type: ""
  });

  const [files, setFiles] = useState({
    passportPhoto: null, cv: null, transcript: null, skillsCertificate: null, birthCertificate: null
  });
  const [fileData, setFileData] = useState({
    cv: null, transcript: null, skillsCertificate: null, birthCertificate: null
  });
  const [filePreviews, setFilePreviews] = useState({ passportPhoto: null });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(25);
  const [stepErrors, setStepErrors] = useState({});

  const navigate = useNavigate();

  const tanzaniaRegions = ["Dar es Salaam", "Arusha", "Kilimanjaro", "Tanga", "Morogoro", "Pwani", "Dodoma", "Mwanza", "Mbeya", "Zanzibar"];
  const cardinalLocations = ["North", "South", "East", "West", "Central"];
  const educationLevels = ["Certificate", "Diploma", "Bachelor's Degree", "Master's Degree"];
  const jobTypes = ["Full-time", "Part-time", "Contract", "Freelance"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setStepErrors(prev => ({ ...prev, [name]: false }));
    
    if (name === "date_of_birth" && value) {
      const birthDate = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
      setFormData(prev => ({ ...prev, age: age.toString() }));
    }
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Data = e.target.result;
        
        if (fileType === 'passportPhoto') {
          setFilePreviews({ ...filePreviews, passportPhoto: base64Data });
          setFiles({ ...files, [fileType]: file });
        } else {
          setFileData({ ...fileData, [fileType]: base64Data });
          setFiles({ ...files, [fileType]: file });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const nextStep = () => {
    if (currentStep === 1) {
      const errors = {};
      if (!formData.full_name?.trim()) errors.full_name = true;
      if (!formData.email?.trim()) errors.email = true;
      if (!formData.phone_number?.trim()) errors.phone_number = true;
      if (!formData.date_of_birth) errors.date_of_birth = true;
      
      if (Object.keys(errors).length > 0) {
        setStepErrors(errors);
        return;
      }
    }
    
    if (currentStep === 2) {
      const errors = {};
      if (!formData.region) errors.region = true;
      if (!formData.area?.trim()) errors.area = true;
      if (!formData.field_of_study?.trim()) errors.field_of_study = true;
      
      if (Object.keys(errors).length > 0) {
        setStepErrors(errors);
        return;
      }
    }
    
    if (currentStep === 3) {
      const errors = {};
      if (!formData.education_level) errors.education_level = true;
      
      if (Object.keys(errors).length > 0) {
        setStepErrors(errors);
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      setProgress(((currentStep + 1) / 4) * 100);
      setStepErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setProgress(((currentStep - 1) / 4) * 100);
      setStepErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    try {
      // Prepare data for API
      const userData = {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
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
        profile_photo: filePreviews.passportPhoto || null,
        cv: fileData.cv || null,
        transcript: fileData.transcript || null,
        certificates: fileData.skillsCertificate ? [fileData.skillsCertificate] : [],
        birth_certificate: fileData.birthCertificate || null
      };

      console.log("📤 Sending data to API:", userData);

      // ====== TUMIA createProfessional (SIYO registerProfessional) ======
      const result = await apiClient.createProfessional(userData);
      
      console.log("✅ Registration successful:", result);
      
      // Store ONLY session data
      const { cv, transcript, certificates, birth_certificate, ...safeUserData } = result;
      localStorage.setItem('currentUser', JSON.stringify(safeUserData));
      
      setIsLoading(false);
      navigate("/login");
      
    } catch (error) {
      console.error("❌ Registration error:", error);
      
      // Handle error
      if (typeof error === 'string') {
        setError(error);
      } else if (typeof error === 'object' && error !== null) {
        const errorMessages = Object.entries(error)
          .map(([key, val]) => {
            const message = Array.isArray(val) ? val.join(', ') : val;
            const fieldNames = {
              'email': 'Barua pepe',
              'password': 'Nenosiri',
              'confirmPassword': 'Nenosiri la uthibitisho',
              'full_name': 'Jina kamili',
              'phone_number': 'Namba ya simu',
              'region': 'Mkoa',
              'field_of_study': 'Fani'
            };
            const fieldLabel = fieldNames[key] || key;
            return `${fieldLabel}: ${message}`;
          })
          .join(" | ");
        setError(errorMessages || "Registration failed. Please check your data.");
      } else {
        setError("Registration failed. Please try again.");
      }
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9", padding: "20px 0" }}>
      <div className="container col-md-10 col-lg-8">
        <h2 className="text-center fw-bold mb-3 text-primary"><i className="fas fa-user-plus me-2"></i>Create Professional Account</h2>
        <p className="text-center text-muted mb-4">Join Skills-Connect and get verified</p>

        <div className="mb-4">
          <div className="d-flex justify-content-between mb-2">
            {["Personal", "Location", "Education", "Docs"].map((step, i) => (
              <span key={i} className={`badge ${currentStep > i+1 ? 'bg-success' : currentStep === i+1 ? 'bg-primary' : 'bg-secondary'} rounded-pill px-3 py-2`}>
                {currentStep > i+1 ? <i className="fas fa-check"></i> : i+1} {step}
              </span>
            ))}
          </div>
          <div className="progress" style={{ height: "8px" }}>
            <div className="progress-bar bg-primary" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="card shadow-lg border-0 rounded-4 bg-white">
          <div className="card-body p-4">
            {error && (
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                <i className="fas fa-exclamation-circle me-2"></i>
                <strong>Hitilafu:</strong> {error}
                <button type="button" className="btn-close" onClick={() => setError("")}></button>
              </div>
            )}

            <form onSubmit={currentStep === 4 ? handleSubmit : (e) => { e.preventDefault(); nextStep(); }}>
              {currentStep === 1 && (
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Full Name *</label>
                    <input type="text" className={`form-control ${stepErrors.full_name ? 'is-invalid' : ''}`} name="full_name" value={formData.full_name} onChange={handleInputChange} required />
                    {stepErrors.full_name && <div className="invalid-feedback">Please enter your full name.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Email *</label>
                    <input type="email" className={`form-control ${stepErrors.email ? 'is-invalid' : ''}`} name="email" value={formData.email} onChange={handleInputChange} required />
                    {stepErrors.email && <div className="invalid-feedback">Please enter a valid email address.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Phone (+255) *</label>
                    <input type="tel" className={`form-control ${stepErrors.phone_number ? 'is-invalid' : ''}`} name="phone_number" value={formData.phone_number} onChange={handleInputChange} required />
                    {stepErrors.phone_number && <div className="invalid-feedback">Please enter your phone number.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Date of Birth *</label>
                    <input type="date" className={`form-control ${stepErrors.date_of_birth ? 'is-invalid' : ''}`} name="date_of_birth" value={formData.date_of_birth} onChange={handleInputChange} required />
                    {stepErrors.date_of_birth && <div className="invalid-feedback">Please select your date of birth.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Gender</label>
                    <select className="form-select" name="gender" value={formData.gender} onChange={handleInputChange}>
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Age (Auto)</label>
                    <input type="number" className="form-control" value={formData.age} disabled />
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Region *</label>
                    <select className={`form-select ${stepErrors.region ? 'is-invalid' : ''}`} name="region" value={formData.region} onChange={handleInputChange} required>
                      <option value="">Select</option>
                      {tanzaniaRegions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    {stepErrors.region && <div className="invalid-feedback">Please select your region.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">District/Area *</label>
                    <input type="text" className={`form-control ${stepErrors.area ? 'is-invalid' : ''}`} name="area" value={formData.area} onChange={handleInputChange} required />
                    {stepErrors.area && <div className="invalid-feedback">Please enter your district/area.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Cardinal Location</label>
                    <select className="form-select" name="cardinal_location" value={formData.cardinal_location} onChange={handleInputChange}>
                      <option value="">Select</option>
                      {cardinalLocations.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Field of Expertise *</label>
                    <input type="text" className={`form-control ${stepErrors.field_of_study ? 'is-invalid' : ''}`} name="field_of_study" value={formData.field_of_study} onChange={handleInputChange} placeholder="e.g. Electrician, Plumber, Software Engineer..." required />
                    {stepErrors.field_of_study && <div className="invalid-feedback">Please enter your field of expertise.</div>}
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Education Level *</label>
                    <select className={`form-select ${stepErrors.education_level ? 'is-invalid' : ''}`} name="education_level" value={formData.education_level} onChange={handleInputChange} required>
                      <option value="">Select</option>
                      {educationLevels.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                    {stepErrors.education_level && <div className="invalid-feedback">Please select your education level.</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Years of Experience</label>
                    <select className="form-select" name="experience_years" value={formData.experience_years} onChange={handleInputChange}>
                      <option value="0">0</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5+</option>
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Preferred Job Type</label>
                    <select className="form-select" name="preferred_job_type" value={formData.preferred_job_type} onChange={handleInputChange}>
                      <option value="">Select</option>
                      {jobTypes.map(j => <option key={j} value={j}>{j}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div>
                  <div className="mb-3 p-3 border rounded-3 bg-light">
                    <h6 className="fw-bold mb-3">Upload Documents</h6>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Passport Photo *</label>
                        <input type="file" className="form-control" accept="image/*" onChange={(e) => handleFileChange(e, 'passportPhoto')} required />
                        {filePreviews.passportPhoto && <img src={filePreviews.passportPhoto} alt="Preview" className="mt-2 img-thumbnail" style={{ maxHeight: "80px" }} />}
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">CV / Resume *</label>
                        <input type="file" className="form-control" accept=".pdf" onChange={(e) => handleFileChange(e, 'cv')} required />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Transcript</label>
                        <input type="file" className="form-control" accept=".pdf" onChange={(e) => handleFileChange(e, 'transcript')} />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Certificates</label>
                        <input type="file" className="form-control" accept=".pdf" onChange={(e) => handleFileChange(e, 'skillsCertificate')} />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Birth Certificate *</label>
                        <input type="file" className="form-control" accept=".pdf" onChange={(e) => handleFileChange(e, 'birthCertificate')} required />
                      </div>
                    </div>
                  </div>

                  <div className="mb-3 p-3 border rounded-3 bg-light">
                    <h6 className="fw-bold mb-3">Security</h6>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Password *</label>
                        <input type="password" className="form-control" name="password" value={formData.password} onChange={handleInputChange} minLength="6" required />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Confirm Password *</label>
                        <input type="password" className="form-control" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} required />
                        {formData.password && formData.confirmPassword && (
                          <small className={formData.password === formData.confirmPassword ? "text-success" : "text-danger"}>
                            {formData.password === formData.confirmPassword ? "✅ Passwords match" : "❌ Passwords do not match"}
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-between mt-3">
                {currentStep > 1 ? (
                  <button type="button" className="btn btn-outline-secondary" onClick={prevStep}>Back</button>
                ) : (
                  <Link to="/login" className="btn btn-outline-secondary">Back to Login</Link>
                )}
                {currentStep < 4 ? (
                  <button type="button" className="btn btn-primary px-4" onClick={nextStep}>Continue</button>
                ) : (
                  <button type="submit" className="btn btn-success px-4" disabled={isLoading}>
                    {isLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-rocket me-2"></i>}
                    Complete Registration
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;