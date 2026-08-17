import React, { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.min.css";
// Import Swiper
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
// Import Framer Motion & CountUp
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

// Picha za Hero Slider
const slideImages = [
  "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1920&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=1920&auto=format&fit=crop"
];

function HomePage() {
  const navigate = useNavigate();
  
  // Hooks za Scroll Animation
  const { ref: statsRef, inView: statsInView } = useInView({ triggerOnce: true, threshold: 0.3 });
  const { ref: howRef, inView: howInView } = useInView({ triggerOnce: true, threshold: 0.2 });
  
  // Navbar state
  const [scrolled, setScrolled] = useState(false);
  const [topProfessionals, setTopProfessionals] = useState([]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) setScrolled(true);
      else setScrolled(false);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load professionals from localStorage for "Top Professionals" section
  useEffect(() => {
    const usersFromStorage = JSON.parse(localStorage.getItem("allUsersData") || "[]");
    if (usersFromStorage.length > 0) {
      // Take only first 4 to show on homepage
      setTopProfessionals(usersFromStorage.slice(0, 4));
    } else {
      // Fallback data if no users exist
      setTopProfessionals([
        { id: 1, fullName: "Ali Khamis", fieldOfStudy: "Electrician", region: "Dar es Salaam", rating: 4.8, profilePhoto: "https://i.pravatar.cc/150?img=11", verified: true },
        { id: 2, fullName: "Juma Said", fieldOfStudy: "Plumber", region: "Zanzibar", rating: 4.7, profilePhoto: "https://i.pravatar.cc/150?img=33", verified: true },
        { id: 3, fullName: "Hassan Mwinyi", fieldOfStudy: "Carpenter", region: "Dar es Salaam", rating: 4.9, profilePhoto: "https://i.pravatar.cc/150?img=59", verified: true },
        { id: 4, fullName: "Fatma Abdallah", fieldOfStudy: "Web Designer", region: "Zanzibar", rating: 4.6, profilePhoto: "https://i.pravatar.cc/150?img=5", verified: true },
      ]);
    }
  }, []);

  // Handle search navigation
  const handleSearch = () => {
    navigate('/dashboard');
  };

  return (
    <div className="bg-light" style={{ overflowX: 'hidden' }}>
      {/* 1. NAVBAR */}
      <nav className={`navbar navbar-expand-lg fixed-top ${scrolled ? 'bg-white shadow-sm' : 'bg-transparent'}`} style={{ transition: 'all 0.3s ease', zIndex: 1050 }}>
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center" to="/">
            <i className="fas fa-hands-helping me-2 text-primary"></i>
            Skills-Connect
          </Link>
          <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item"><Link className={`nav-link ${scrolled ? 'text-dark' : 'text-white'}`} to="/">Home</Link></li>
              {/* Badilisha hapa: Dashboard inaelekeza moja kwa moja */}
              <li className="nav-item"><Link className={`nav-link ${scrolled ? 'text-dark' : 'text-white'}`} to="/dashboard">Find Pros</Link></li>
              {/* Login/Register buttons */}
              <li className="nav-item">
                <Link to="/login" className="btn btn-outline-primary btn-sm rounded-pill px-4">Login</Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="btn btn-primary btn-sm rounded-pill px-4">Register</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* 2. HERO SECTION (Swiper Slider) */}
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

              {/* Search Box (Fade In baada ya text) */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="bg-white p-3 rounded-pill shadow-lg d-flex flex-wrap align-items-center gap-2"
              >
                <div className="flex-grow-1 d-flex align-items-center px-3 border-end">
                  <i className="fas fa-search text-muted me-2"></i>
                  <input type="text" className="form-control border-0 shadow-none" placeholder="Search skills (e.g. Electrician, Plumber)..." />
                </div>
                <div className="d-flex align-items-center px-3 border-end">
                  <i className="fas fa-map-marker-alt text-muted me-2"></i>
                  <select className="form-select border-0 shadow-none bg-transparent" style={{ width: '130px' }}>
                    <option>Location</option>
                    <option>Dar es Salaam</option>
                    <option>Arusha</option>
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

      {/* 3. CATEGORIES (Stagger Animation) */}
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

      {/* 4. TOP PROFESSIONALS (Slide Up + Hover) */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold">Top <span className="text-primary">Professionals</span></h2>
            {/* Mabadiliko: View All inaelekeza kwenye Dashboard */}
            <Link to="/dashboard" className="btn btn-outline-primary rounded-pill">View All <i className="fas fa-arrow-right ms-2"></i></Link>
          </div>
          <div className="row g-4">
            {topProfessionals.map((pro, index) => (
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
                    <img src={pro.profilePhoto} className="rounded-circle shadow-sm" alt={pro.fullName} style={{ width: '100px', height: '100px', objectFit: 'cover' }} />
                    {pro.verified && <span className="position-absolute bottom-0 end-0 bg-success text-white rounded-circle p-1"><i className="fas fa-check fa-xs"></i></span>}
                  </div>
                  <h5 className="fw-bold mb-0">{pro.fullName}</h5>
                  <p className="text-muted small mb-2">{pro.fieldOfStudy}</p>
                  <p className="small text-muted mb-2"><i className="fas fa-map-marker-alt text-danger me-1"></i>{pro.region}</p>
                  <div className="mb-3">
                    <span className="text-warning"><i className="fas fa-star"></i></span>
                    <span className="ms-1 fw-bold">{pro.rating || "4.5"}</span>
                    <small className="text-muted"> (32 reviews)</small>
                  </div>
                  {/* Mabadiliko muhimu hapa: Link inaelekeza kwenye view-profile ya mtu huyo */}
                  <Link to={`/view-profile/${pro.id}`} className="btn btn-primary btn-sm rounded-pill w-100">View Profile</Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. STATISTICS (Count Up) */}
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

      {/* 6. HOW IT WORKS (Reveal Slide Up) */}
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

      {/* 7. CTA SECTION (Fade In) */}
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

      {/* 8. FOOTER */}
      <footer className="py-4 bg-dark text-white text-center">
        <div className="container">
          <p className="mb-0">&copy; {new Date().getFullYear()} Skills-Connect. All rights reserved.</p>
        </div>
      </footer>

      {/* Custom CSS Styles za ziada */}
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
      
      {/* Font Awesome */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
    </div>
  );
}

export default HomePage;