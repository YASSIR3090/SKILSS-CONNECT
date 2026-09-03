import React, { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.min.css";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import apiClient from './api/apiClient';

const slideImages = [
  "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1920&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=1920&auto=format&fit=crop"
];

function HomePage() {
  const navigate = useNavigate();
  
  const { ref: statsRef, inView: statsInView } = useInView({ triggerOnce: true, threshold: 0.3 });
  const { ref: howRef, inView: howInView } = useInView({ triggerOnce: true, threshold: 0.2 });
  
  const [scrolled, setScrolled] = useState(false);
  const [topProfessionals, setTopProfessionals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) setScrolled(true);
      else setScrolled(false);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ============ LOAD REAL USERS FROM API - FILTER TEST USERS ============
  useEffect(() => {
    const loadProfessionals = async () => {
      setIsLoading(true);
      try {
        const users = await apiClient.getProfessionals();
        console.log("✅ All users from API:", users.length);
        
        // ============ FILTER: ONDOA TEST PROFESSIONAL ============
        const fakeNames = [
          "unknown", "test", "test professional", "test user", 
          "dummy", "sample", "example", "admin", "user", "testpro"
        ];
        
        const validUsers = users.filter(user => {
          const name = (user.full_name || "").toLowerCase().trim();
          const email = (user.email || "").toLowerCase().trim();
          const field = (user.field_of_study || "").toLowerCase().trim();
          
          const isFakeName = fakeNames.some(fake => name.includes(fake));
          const hasValidName = name.length > 2 && !isFakeName;
          const hasValidEmail = email.length > 5 && email.includes('@');
          const hasValidField = field.length > 1;
          
          return hasValidName && hasValidEmail && hasValidField;
        });
        
        console.log("✅ Valid users (real):", validUsers.length);
        console.log("❌ Test/Fake users filtered out:", users.length - validUsers.length);
        
        const topUsers = validUsers.slice(0, 4);
        setTopProfessionals(topUsers);
        
        localStorage.setItem("allUsersData", JSON.stringify(validUsers));
      } catch (error) {
        console.error('❌ Error loading professionals:', error);
        const usersFromStorage = JSON.parse(localStorage.getItem("allUsersData") || "[]");
        if (usersFromStorage.length > 0) {
          setTopProfessionals(usersFromStorage.slice(0, 4));
        } else {
          setTopProfessionals([]);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadProfessionals();
  }, []);

  const handleSearch = () => {
    navigate('/dashboard');
  };

  // ============ RENDER TOP PROFESSIONALS ============
  const renderTopProfessionals = () => {
    if (isLoading) {
      return (
        <div className="col-12 text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted">Loading professionals...</p>
        </div>
      );
    }

    if (topProfessionals.length === 0) {
      return (
        <div className="col-12 text-center py-5">
          <i className="fas fa-user-plus text-muted fa-3x mb-3"></i>
          <p className="text-muted">No active professionals registered yet.</p>
          <Link to="/register" className="btn btn-primary rounded-pill">Be the first to register!</Link>
        </div>
      );
    }

    return topProfessionals.map((pro, index) => (
      <motion.div
        key={pro.id}
        className="col-md-6 col-lg-3"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: index * 0.15 }}
        whileHover={{ y: -15, boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}
      >
        <div className="card border-0 rounded-4 text-center p-4 h-100 bg-white">
          <div className="position-relative mb-3">
            <img 
              src={pro.profile_photo || "https://i.pravatar.cc/150"} 
              className="rounded-circle shadow-sm" 
              alt={pro.full_name} 
              style={{ width: '100px', height: '100px', objectFit: 'cover' }} 
            />
            {pro.verified && (
              <span className="position-absolute bottom-0 end-0 bg-success text-white rounded-circle p-1">
                <i className="fas fa-check fa-xs"></i>
              </span>
            )}
          </div>
          <h5 className="fw-bold mb-0 text-truncate" title={pro.full_name}>{pro.full_name}</h5>
          <p className="text-muted small mb-2">{pro.field_of_study || "Professional"}</p>
          
          {/* ============ LOCATION: REGION + AREA ============ */}
          <p className="small text-muted mb-2" title={`${pro.region || "N/A"} • ${pro.area || "N/A"}`}>
            <i className="fas fa-map-marker-alt text-danger me-1"></i>
            {pro.region || "N/A"}
            {pro.area && <span className="ms-1">• {pro.area}</span>}
          </p>
          
          <div className="mb-3">
            <span className="text-warning"><i className="fas fa-star"></i></span>
            <span className="ms-1 fw-bold">{pro.rating || "4.5"}</span>
            <small className="text-muted"> (0 reviews)</small>
          </div>
          <Link to={`/view-profile/${pro.id}`} className="btn btn-primary btn-sm rounded-pill w-100">
            <i className="fas fa-eye me-1"></i> View Profile
          </Link>
        </div>
      </motion.div>
    ));
  };

  return (
    <div className="bg-light" style={{ overflowX: 'hidden' }}>
      {/* ============ NAVBAR - IMEBORESHA ============ */}
      <nav 
        className={`navbar navbar-expand-lg fixed-top ${scrolled ? 'bg-white shadow-sm' : 'bg-transparent'}`} 
        style={{ 
          transition: 'all 0.3s ease', 
          zIndex: 1050 
        }}
      >
        <div className="container">
          {/* ===== LOGO - ICON INABILU RANGI YAYE, MAANDISHI YANABADILIKA ===== */}
          <Link 
            className="navbar-brand fw-bold d-flex align-items-center" 
            to="/"
            style={{ 
              color: scrolled ? '#212529' : '#ffffff',
              transition: 'color 0.3s ease'
            }}
          >
            <i className="fas fa-hands-helping me-2 text-primary"></i>
            <span>Skills-Connect</span>
          </Link>
          
          <button 
            className="navbar-toggler border-0" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
            style={{ color: scrolled ? '#212529' : '#ffffff' }}
          >
            <span className="navbar-toggler-icon" style={{ 
              filter: scrolled ? 'none' : 'brightness(0) invert(1)'
            }}></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item">
                <Link 
                  className={`nav-link fw-semibold ${scrolled ? 'text-dark' : 'text-white'}`} 
                  to="/"
                  style={{ transition: 'color 0.3s ease' }}
                >
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link fw-semibold ${scrolled ? 'text-dark' : 'text-white'}`} 
                  to="/dashboard"
                  style={{ transition: 'color 0.3s ease' }}
                >
                  Find Pros
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  to="/login" 
                  className={`btn btn-sm rounded-pill px-4 ${scrolled ? 'btn-outline-primary' : 'btn-outline-light'}`}
                  style={{ transition: 'all 0.3s ease' }}
                >
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  to="/register" 
                  className="btn btn-sm rounded-pill px-4 btn-primary"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* ============ HERO SECTION ============ */}
      <section className="position-relative vh-100" style={{ minHeight: '600px' }}>
        <Swiper
          modules={[Autoplay, Pagination, EffectFade]}
          effect="fade"
          speed={1000}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop={true}
          className="h-100 w-100 position-absolute top-0 start-0"
        >
          {slideImages.map((img, index) => (
            <SwiperSlide key={index}>
              <div className="h-100 w-100" style={{
                backgroundImage: `url(${img})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
              }}>
                <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.8), rgba(0,0,0,0.3))' }}></div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="container h-100 position-relative d-flex align-items-center" style={{ zIndex: 10 }}>
          <div className="row w-100">
            <div className="col-lg-8">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.5 }}
              >
                <h1 className="display-3 fw-bold text-white mb-3">
                  Find Skilled <span className="text-primary">Professionals</span> <br /> Near You
                </h1>
                <p className="lead text-white mb-4">
                  Connect with verified local experts for your projects and jobs. Fast, reliable, and trusted by thousands.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="bg-white p-3 rounded-pill shadow-lg d-flex flex-wrap align-items-center gap-2"
              >
                <div className="flex-grow-1 d-flex align-items-center px-3 border-end">
                  <i className="fas fa-search text-muted me-2"></i>
                  <input 
                    type="text" 
                    className="form-control border-0 shadow-none" 
                    placeholder="Search skills, region or area (e.g. Electrician, Dar es Salaam)..." 
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <div className="d-flex align-items-center px-3 border-end">
                  <i className="fas fa-map-marker-alt text-muted me-2"></i>
                  <select className="form-select border-0 shadow-none bg-transparent" style={{ width: '130px' }}>
                    <option>Location</option>
                    <option>Dar es Salaam</option>
                    <option>Arusha</option>
                    <option>Mwanza</option>
                    <option>Zanzibar</option>
                    <option>Dodoma</option>
                    <option>Mbeya</option>
                    <option>Morogoro</option>
                    <option>Tanga</option>
                    <option>Kilimanjaro</option>
                    <option>Pwani</option>
                  </select>
                </div>
                <button className="btn btn-primary rounded-pill px-4 py-2 fw-bold" onClick={handleSearch}>
                  <i className="fas fa-search me-2"></i> Find Professionals
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CATEGORIES ============ */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="row g-4 justify-content-center">
            {['Electrician', 'Plumber', 'Carpenter', 'IT & Tech', 'Teacher', 'Web Designer'].map((cat, index) => (
              <motion.div
                key={index}
                className="col-6 col-md-4 col-lg-2 text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -10, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/dashboard')}
              >
                <div className="card border-0 shadow-sm rounded-4 py-4 h-100">
                  <div className="card-body">
                    <i className={`fas fa-${cat === 'Electrician' ? 'bolt' : cat === 'Plumber' ? 'wrench' : cat === 'Carpenter' ? 'hammer' : cat === 'IT & Tech' ? 'laptop-code' : cat === 'Teacher' ? 'chalkboard-teacher' : 'paint-brush'} fa-2x text-primary mb-2`}></i>
                    <h6 className="fw-bold mb-0">{cat}</h6>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TOP PROFESSIONALS ============ */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold">Top <span className="text-primary">Professionals</span></h2>
            <Link to="/dashboard" className="btn btn-outline-primary rounded-pill">
              View All <i className="fas fa-arrow-right ms-2"></i>
            </Link>
          </div>
          <div className="row g-4">
            {renderTopProfessionals()}
          </div>
        </div>
      </section>

      {/* ============ STATISTICS ============ */}
      <section ref={statsRef} className="py-5 text-white" style={{ background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)' }}>
        <div className="container">
          <div className="row text-center g-4">
            <div className="col-md-4">
              <h2 className="display-4 fw-bold">
                {statsInView ? <CountUp end={500} duration={2.5} /> : '0'}+
              </h2>
              <p className="lead mb-0">Verified Professionals</p>
            </div>
            <div className="col-md-4">
              <h2 className="display-4 fw-bold">
                {statsInView ? <CountUp end={1200} duration={2.5} /> : '0'}+
              </h2>
              <p className="lead mb-0">Jobs Completed</p>
            </div>
            <div className="col-md-4">
              <h2 className="display-4 fw-bold">
                {statsInView ? <CountUp end={26} duration={2.5} /> : '0'}+
              </h2>
              <p className="lead mb-0">Regions Covered</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section ref={howRef} className="py-5 bg-white">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">How <span className="text-primary">Skills-Connect</span> Works</h2>
          <div className="row g-4">
            {[
              { icon: 'user-plus', title: 'Register', desc: 'Create your professional profile in minutes.' },
              { icon: 'search-location', title: 'Find Professional', desc: 'Search by skill, location, and experience.' },
              { icon: 'check-double', title: 'Get Job Done', desc: 'Hire and get your project completed successfully.' }
            ].map((item, index) => (
              <motion.div
                key={index}
                className="col-md-4 text-center"
                initial={{ opacity: 0, y: 40 }}
                animate={howInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <div className="p-4 rounded-4 bg-light h-100">
                  <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '80px', height: '80px' }}>
                    <i className={`fas fa-${item.icon} fa-2x`}></i>
                  </div>
                  <h4 className="fw-bold">{item.title}</h4>
                  <p className="text-muted">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA SECTION ============ */}
      <motion.section
        className="py-5 text-center text-white"
        style={{ background: 'linear-gradient(90deg, #007bff, #00a8ff)' }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      >
        <div className="container">
          <h2 className="display-5 fw-bold mb-3">Ready to Find Your Next Professional?</h2>
          <p className="lead mb-4">Join thousands of clients and professionals across Tanzania.</p>
          <Link to="/register" className="btn btn-light btn-lg rounded-pill px-5 fw-bold text-primary shadow">Get Started Today <i className="fas fa-arrow-right ms-2"></i></Link>
        </div>
      </motion.section>

      {/* ============ FOOTER ============ */}
      <footer className="py-4 bg-dark text-white text-center">
        <div className="container">
          <p className="mb-0">&copy; {new Date().getFullYear()} Skills-Connect. All rights reserved.</p>
        </div>
      </footer>

      <style>{`
        .navbar-brand { font-size: 1.5rem; }
        .nav-link { font-weight: 500; }
        .swiper-pagination-bullet { background: #fff !important; opacity: 0.8; }
        .swiper-pagination-bullet-active { background: #007bff !important; }
        @media (max-width: 768px) {
          .search-box { flex-direction: column; border-radius: 20px !important; padding: 15px !important; }
          .search-box .border-end { border: none !important; padding-bottom: 10px; }
        }
      `}</style>
      
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
    </div>
  );
}

export default HomePage;  