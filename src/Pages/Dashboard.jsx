import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "../api/apiClient";

function Dashboard({ apiBaseUrl }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSkills, setFilterSkills] = useState("");
  const [filterRegion, setFilterRegion] = useState("");
  const [filterEducation, setFilterEducation] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  
  const navigate = useNavigate();

  const skillIcons = {
    "Electrical": "⚡", "Construction": "🏗️", "Healthcare": "🩺", "ICT": "💻",
    "Engineering": "🔧", "Education": "👨‍🏫", "Business": "📊", "Hospitality": "🏨",
    "Agriculture": "🚜", "Automotive": "🚗", "default": "👨‍💼"
  };

  const educationColors = {
    "Certificate": "success", "Diploma": "info", "Bachelor's Degree": "primary",
    "Master's Degree": "warning", "PhD": "danger"
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    setCurrentUser(user);
    loadUsers();
  }, []);

  // ============ LOAD USERS FROM API ============
  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const usersData = await apiClient.getProfessionals();
      console.log("✅ All users from API:", usersData.length);
      
      // ============ ONDOA DATA ZA PDF KUTOKA KWA WATUMIAJI ============
      // Hifadhi profile_photo lakini ondoa PDF files kubwa
      const cleanUsers = usersData.map(user => {
        // Nakili user bila PDF files
        const { 
          cv, 
          transcript, 
          certificates, 
          birth_certificate,
          // Tunaweka profile_photo kwenye object mpya
          ...cleanUser 
        } = user;
        
        // ============ HIFADHI PROFILE_PHOTO ============
        // Ikiwa profile_photo ipo, ihifadhi (hata kama ni base64)
        // Lakini ikiwa ni kubwa sana (> 500KB), tumia default
        let photo = user.profile_photo || null;
        
        // Ikiwa picha ni kubwa sana (zaidi ya 500KB), isihifadhi kwenye localStorage
        // Lakini itaonekana kwenye UI kwa sababu inatoka kwenye API
        if (photo && photo.length > 500000) {
          console.log(`⚠️ Photo too large for user ${user.id}, using default`);
          photo = null;
        }
        
        return {
          ...cleanUser,
          profile_photo: photo
        };
      });
      
      console.log("✅ Clean users (without PDFs):", cleanUsers.length);
      
      // ============ HAKUNA FILTER - ONYESHA WOTE ============
      const sortedUsers = cleanUsers.sort((a, b) => {
        const dateA = new Date(a.registration_date || 0);
        const dateB = new Date(b.registration_date || 0);
        return dateB - dateA; // Wapya kwanza
      });
      
      setAllUsers(sortedUsers);
      setFilteredUsers(sortedUsers);
      
      // ============ HIFADHI KWENYE localStorage ============
      try {
        const dataString = JSON.stringify(sortedUsers);
        const sizeInMB = dataString.length / 1024 / 1024;
        console.log(`📦 Data size: ${sizeInMB.toFixed(2)} MB`);
        
        if (sizeInMB < 4) {
          localStorage.setItem("allUsersData", dataString);
          console.log("✅ Data saved to localStorage");
        } else {
          console.warn("⚠️ Data too large, saving without photos");
          // Hifadhi bila picha
          const usersWithoutPhotos = sortedUsers.map(u => {
            const { profile_photo, ...rest } = u;
            return rest;
          });
          localStorage.setItem("allUsersData", JSON.stringify(usersWithoutPhotos));
        }
      } catch (storageError) {
        console.warn("⚠️ Could not save to localStorage:", storageError.message);
      }
      
    } catch (error) {
      console.error('❌ Error loading users:', error);
      try {
        const cachedUsers = JSON.parse(localStorage.getItem("allUsersData") || "[]");
        if (cachedUsers.length > 0) {
          setAllUsers(cachedUsers);
          setFilteredUsers(cachedUsers);
        }
      } catch (e) {
        setAllUsers([]);
        setFilteredUsers([]);
      }
    }
    setIsLoading(false);
  };

  // ============ FILTERING ============
  useEffect(() => {
    let filtered = allUsers;
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(user =>
        user.full_name?.toLowerCase().includes(searchLower) ||
        user.field_of_study?.toLowerCase().includes(searchLower) ||
        user.region?.toLowerCase().includes(searchLower) ||
        user.area?.toLowerCase().includes(searchLower)
      );
    }
    
    if (filterSkills) {
      filtered = filtered.filter(user =>
        user.field_of_study?.toLowerCase().includes(filterSkills.toLowerCase())
      );
    }
    
    if (filterRegion) {
      filtered = filtered.filter(user =>
        user.region?.toLowerCase().includes(filterRegion.toLowerCase())
      );
    }
    
    if (filterEducation) {
      filtered = filtered.filter(user =>
        user.education_level?.toLowerCase().includes(filterEducation.toLowerCase())
      );
    }
    
    setFilteredUsers(filtered);
  }, [searchTerm, filterSkills, filterRegion, filterEducation, allUsers]);

  const getSkillIcon = (profession) => {
    for (const [key, icon] of Object.entries(skillIcons)) {
      if (profession?.toLowerCase().includes(key.toLowerCase())) return icon;
    }
    return skillIcons.default;
  };

  const getEducationColor = (education) => {
    for (const [key, color] of Object.entries(educationColors)) {
      if (education?.includes(key)) return color;
    }
    return "secondary";
  };

  const handleMyAccountClick = (e) => {
    e.preventDefault();
    navigate("/login");
  };

  const handleRefresh = () => {
    loadUsers();
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: "3rem", height: "3rem" }}></div>
          <h5 className="text-muted">Loading Professionals...</h5>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f6f9" }}>
      {/* ============ NAVBAR ============ */}
      <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold text-primary" to="/">
            <i className="fas fa-hands-helping me-2"></i>Skills-Connect
          </Link>
          <button className="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#navMenu">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navMenu">
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item">
                <Link className="nav-link" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active fw-bold" to="/dashboard">Find Pros</Link>
              </li>
              
              <li className="nav-item">
                <button
                  onClick={handleMyAccountClick}
                  className="btn btn-outline-primary btn-sm rounded-pill px-3"
                >
                  <i className="fas fa-user me-1"></i> My Account
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* ============ MAIN CONTENT ============ */}
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
          <div>
            <h2 className="fw-bold text-dark">
              <i className="fas fa-users text-primary me-2"></i>Find Professionals
            </h2>
            <p className="text-muted">
              Browse verified skilled professionals across Tanzania
              {allUsers.length > 0 && (
                <span className="ms-2 badge bg-success rounded-pill">{allUsers.length} active</span>
              )}
            </p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary rounded-pill" onClick={handleRefresh}>
              <i className="fas fa-sync me-1"></i> Refresh
            </button>
            <button className="btn btn-outline-primary rounded-pill" onClick={() => setShowFilters(!showFilters)}>
              <i className="fas fa-filter me-2"></i> {showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4"
            >
              <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-search me-1"></i> Search
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Search by name, skill, region or area..." 
                      value={searchTerm} 
                      onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                    <small className="text-muted">Search works with: Name, Skill, Region, Area/District</small>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">Skill</label>
                    <select className="form-select" value={filterSkills} onChange={(e) => setFilterSkills(e.target.value)}>
                      <option value="">All Skills</option>
                      <option value="Electrical">Electrical</option>
                      <option value="Construction">Construction</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="ICT">ICT</option>
                      <option value="Education">Education</option>
                      <option value="Plumber">Plumber</option>
                      <option value="Carpenter">Carpenter</option>
                      <option value="Web Designer">Web Designer</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">Region</label>
                    <select className="form-select" value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)}>
                      <option value="">All Regions</option>
                      <option value="Dar es Salaam">Dar es Salaam</option>
                      <option value="Arusha">Arusha</option>
                      <option value="Mwanza">Mwanza</option>
                      <option value="Zanzibar">Zanzibar</option>
                      <option value="Dodoma">Dodoma</option>
                      <option value="Mbeya">Mbeya</option>
                      <option value="Morogoro">Morogoro</option>
                      <option value="Tanga">Tanga</option>
                      <option value="Kilimanjaro">Kilimanjaro</option>
                      <option value="Pwani">Pwani</option>
                    </select>
                  </div>
                  <div className="col-md-2 d-flex align-items-end">
                    <button className="btn btn-secondary w-100 rounded-pill" onClick={() => { setSearchTerm(""); setFilterSkills(""); setFilterRegion(""); setFilterEducation(""); }}>
                      <i className="fas fa-undo me-1"></i> Reset
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-3 d-flex justify-content-between align-items-center">
          <span className="text-muted">
            Showing {filteredUsers.length} active professionals
            {searchTerm && ` (filtered by "${searchTerm}")`}
          </span>
        </div>

        <div className="row g-4">
          {filteredUsers.length === 0 ? (
            <div className="col-12 text-center py-5">
              <i className="fas fa-user-plus text-muted fa-4x mb-3"></i>
              <h4 className="text-muted">No active professionals found</h4>
              <p className="text-muted">
                {searchTerm ? (
                  <>No results found for "<strong>{searchTerm}</strong>". Try adjusting your search or filters.</>
                ) : (
                  <Link to="/register" className="btn btn-primary rounded-pill">Register now</Link>
                )}
              </p>
            </div>
          ) : (
            filteredUsers.map((user, index) => (
              <motion.div
                key={user.id}
                className="col-md-6 col-lg-4"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                whileHover={{ y: -8, boxShadow: "0 15px 30px rgba(0,0,0,0.1)" }}
              >
                <div className="card border-0 rounded-4 shadow-sm h-100 bg-white p-3">
                  <div className="d-flex align-items-start mb-3">
                    <div className="position-relative">
                      {/* ============ PICHA YA PROFAILI - IMEBORESHA ============ */}
                      <img 
                        src={user.profile_photo || "https://i.pravatar.cc/150"} 
                        className="rounded-circle shadow-sm" 
                        alt={user.full_name} 
                        style={{ 
                          width: "70px", 
                          height: "70px", 
                          objectFit: "cover",
                          borderRadius: "50%"
                        }} 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://i.pravatar.cc/150";
                        }}
                      />
                      {user.verified && (
                        <span className="position-absolute bottom-0 end-0 bg-success text-white rounded-circle p-1" style={{ fontSize: "0.7rem" }}>
                          <i className="fas fa-check"></i>
                        </span>
                      )}
                    </div>
                    <div className="ms-3 flex-grow-1">
                      <h5 className="fw-bold mb-0 text-dark">{user.full_name || "Unknown"}</h5>
                      <p className="text-muted small mb-1">{user.field_of_study || "Professional"}</p>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="badge bg-light text-dark border" title={`${user.region || "N/A"} • ${user.area || "N/A"}`}>
                          <i className="fas fa-map-marker-alt text-danger me-1"></i>
                          {user.region || "N/A"}
                          {user.area && <span className="text-muted ms-1">• {user.area}</span>}
                        </span>
                        {user.education_level && (
                          <span className={`badge bg-${getEducationColor(user.education_level)}`}>
                            {user.education_level?.split(" ")[0] || "N/A"}
                          </span>
                        )}
                        {user.verified && <span className="badge bg-success"><i className="fas fa-star me-1"></i>{user.rating || "5.0"}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                    <div className="text-muted small">
                      <i className="fas fa-briefcase me-1"></i>{user.experience_years || 0} yrs
                    </div>
                    <Link to={`/view-profile/${user.id}`} className="btn btn-primary btn-sm rounded-pill px-4">
                      <i className="fas fa-eye me-1"></i> View Profile
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;