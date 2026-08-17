import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import apiClient from "../api/apiClient";

function Management() {
  const [activeTab, setActiveTab] = useState("registeredUsers");
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total_users: 0, verified_users: 0, incomplete_users: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const admin = JSON.parse(localStorage.getItem('adminUser'));
    const isAuthenticated = localStorage.getItem('adminAuthenticated') === 'true';

    if (!isAuthenticated || !admin) {
      navigate('/admin-login');
      return;
    }

    loadData();
  }, [navigate]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const usersData = await apiClient.getProfessionals();
      setUsers(usersData);
      
      // Firebase doesn't have getAdminStats, calculate manually
      const total = usersData.length;
      const verified = usersData.filter(u => u.verified).length;
      const incomplete = usersData.filter(u => !u.full_name || !u.email || !u.phone_number || !u.region || !u.field_of_study || !u.education_level || !u.profile_photo || !u.cv || !u.birth_certificate).length;
      setStats({ total_users: total, verified_users: verified, incomplete_users: incomplete });
      
    } catch (error) {
      console.error('Error loading data:', error);
      setUsers([]);
    }
    setIsLoading(false);
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await apiClient.deleteProfessional(userId);
      await loadData();
      if (selectedUser?.id === userId) {
        setSelectedUser(null);
        setShowDetailsModal(false);
      }
    } catch (error) {
      alert('Failed to delete user: ' + error.message);
    }
  };

  const viewDetails = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const incompleteUsers = users.filter(user => {
    return !user.full_name || !user.email || !user.phone_number || 
           !user.region || !user.field_of_study || !user.education_level || 
           !user.profile_photo || !user.cv || !user.birth_certificate;
  });

  const currentList = activeTab === 'registeredUsers' ? users : incompleteUsers;

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', background: '#f4f6f9' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
          <p className="mt-3 text-muted">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex" style={{ background: '#f4f6f9', minHeight: '100vh' }}>
      <div className="vh-100 p-3 position-fixed" style={{ width: '280px', background: '#0f2027', color: '#fff' }}>
        <h5 className="mb-4 text-center fw-bold">
          <i className="fas fa-user-shield me-2 text-warning"></i>Admin Panel
        </h5>
        
        <div className="mb-4">
          <div className="bg-dark bg-opacity-25 p-3 rounded-3 mb-2">
            <small className="text-muted">Total Users</small>
            <h4 className="text-white">{stats.total_users}</h4>
          </div>
          <div className="bg-dark bg-opacity-25 p-3 rounded-3 mb-2">
            <small className="text-muted">Verified</small>
            <h4 className="text-success">{stats.verified_users}</h4>
          </div>
          <div className="bg-dark bg-opacity-25 p-3 rounded-3">
            <small className="text-muted">Incomplete</small>
            <h4 className="text-warning">{stats.incomplete_users}</h4>
          </div>
        </div>
        
        <div className="d-grid gap-2 mb-4">
          <button
            className={`btn text-start ${activeTab === 'registeredUsers' ? 'btn-primary' : 'btn-outline-light'}`}
            onClick={() => setActiveTab('registeredUsers')}
          >
            <span className="d-flex justify-content-between align-items-center">
              <span>Registered Users</span>
              <span className="badge bg-white text-dark">{users.length}</span>
            </span>
          </button>
          <button
            className={`btn text-start ${activeTab === 'incompleteUsers' ? 'btn-primary' : 'btn-outline-light'}`}
            onClick={() => setActiveTab('incompleteUsers')}
          >
            <span className="d-flex justify-content-between align-items-center">
              <span>Incomplete Users</span>
              <span className="badge bg-white text-dark">{incompleteUsers.length}</span>
            </span>
          </button>
        </div>

        <button 
          className="btn btn-outline-danger w-100 mt-auto"
          onClick={() => { 
            localStorage.removeItem('adminAuthenticated'); 
            localStorage.removeItem('adminUser'); 
            navigate('/admin-login'); 
          }}
        >
          <i className="fas fa-sign-out-alt me-2"></i>Logout
        </button>
      </div>

      <div style={{ marginLeft: '280px', flexGrow: 1, padding: '24px' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">
          <div>
            <h2 className="fw-bold mb-1 text-dark">User Management</h2>
            <p className="text-muted mb-0">Manage registered professionals</p>
          </div>
          <button className="btn btn-outline-primary btn-sm" onClick={loadData}>
            <i className="fas fa-sync me-2"></i>Refresh
          </button>
        </div>

        <div className="card shadow-sm rounded-4 border-0 bg-white">
          <div className="card-body p-0">
            {currentList.length === 0 ? (
              <div className="text-center p-5 text-muted">
                <i className="fas fa-user-slash fa-3x mb-3"></i>
                <p>{activeTab === 'registeredUsers' ? 'No registered users yet.' : 'No incomplete users found.'}</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Region</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentList.map((user, index) => (
                      <tr key={user.id}>
                        <td>{index + 1}</td>
                        <td>{user.full_name || 'Incomplete'}</td>
                        <td>{user.email || 'Missing'}</td>
                        <td>{user.phone_number || 'Missing'}</td>
                        <td>{user.region || 'Missing'}</td>
                        <td>
                          <span className={`badge ${user.verified ? 'bg-success' : 'bg-secondary'}`}>
                            {user.verified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td className="d-flex gap-2 flex-wrap">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => viewDetails(user)}>
                            <i className="fas fa-eye me-1"></i>View
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(user.id)}>
                            <i className="fas fa-trash me-1"></i>Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {showDetailsModal && selectedUser && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 2000 }}>
          <div className="modal-dialog modal-xl modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">User Details</h5>
                <button className="btn-close" onClick={() => setShowDetailsModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-4">
                  <div className="col-lg-4 text-center">
                    <img
                      src={selectedUser.profile_photo || 'https://i.pravatar.cc/150?img=1'}
                      alt="Profile"
                      className="rounded-circle shadow-sm mb-3"
                      style={{ width: '140px', height: '140px', objectFit: 'cover' }}
                    />
                    <h5 className="fw-bold mb-1">{selectedUser.full_name || 'Incomplete User'}</h5>
                    <p className="text-muted mb-1">{selectedUser.field_of_study || 'Unknown field'}</p>
                    <span className={`badge ${selectedUser.verified ? 'bg-success' : 'bg-secondary'} mb-2`}>
                      {selectedUser.verified ? 'Verified' : 'Pending'}
                    </span>
                    <div className="d-grid gap-2">
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(selectedUser.id)}>
                        <i className="fas fa-trash me-1"></i>Delete User
                      </button>
                    </div>
                  </div>
                  <div className="col-lg-8">
                    <div className="row g-3">
                      {[
                        ['Full Name', selectedUser.full_name],
                        ['Email', selectedUser.email],
                        ['Phone', selectedUser.phone_number],
                        ['Region', selectedUser.region],
                        ['Area', selectedUser.area],
                        ['Cardinal Location', selectedUser.cardinal_location],
                        ['Education', selectedUser.education_level],
                        ['Experience', `${selectedUser.experience_years || 'N/A'} years`],
                        ['Job Type', selectedUser.preferred_job_type],
                        ['DOB', selectedUser.date_of_birth],
                      ].map(([label, value]) => (
                        <div key={label} className="col-md-6">
                          <div className="p-3 bg-light rounded-3">
                            <small className="text-muted d-block">{label}</small>
                            <p className="mb-0 fw-semibold">{value || 'Missing'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-secondary rounded-pill" onClick={() => setShowDetailsModal(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Management;