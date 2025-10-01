import React, { useState } from 'react';
import AdminDashboard from './components/AdminDashboard.jsx';
import InstituteDashboard from './components/InstituteDashboard.jsx';
import VerifierDashboard from './components/VerifierDashboard.jsx';

const App = () => {
  const [role, setRole] = useState('institute');

  const renderDashboard = () => {
    switch (role) {
      case 'admin': return <AdminDashboard />;
      case 'institute': return <InstituteDashboard />;
      case 'verifier': return <VerifierDashboard />;
      default: return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="container mx-auto p-4">
        <header className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-indigo-900">Blockchain Certificate System</h1>
              <p className="text-gray-600 mt-1">SIH 2025 • Full Stack Prototype</p>
            </div>
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              {['admin', 'institute', 'verifier'].map(r => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-4 py-2 rounded-md font-semibold text-sm transition-colors ${
                    role === r ? 'bg-indigo-600 text-white shadow' : 'bg-transparent text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </header>
        <main>{renderDashboard()}</main>
      </div>
    </div>
  );
};
export default App;