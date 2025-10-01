import React, { useState, useEffect } from 'react';
import { Shield, FileText, CheckCircle, Users } from 'lucide-react';

const API_URL = 'http://localhost:3001';

const StatCard = ({ title, value, icon, color }) => (
    <div className={`bg-${color}-50 p-4 rounded-lg flex items-center`}>
        <div className={`p-3 rounded-full bg-${color}-100 mr-4`}>{icon}</div>
        <div>
            <div className={`text-2xl font-bold text-${color}-900`}>{value}</div>
            <div className="text-sm text-gray-600">{title}</div>
        </div>
    </div>
);

const AdminDashboard = () => {
    const [stats, setStats] = useState({ manifestCount: 0, certificateCount: 0, legacyCount: 0 });
    const [pendingRequests, setPendingRequests] = useState([]);

    const fetchData = async () => {
        try {
            const [statsRes, pendingRes] = await Promise.all([
                fetch(`${API_URL}/api/stats`),
                fetch(`${API_URL}/api/legacy/pending`)
            ]);
            setStats(await statsRes.json());
            setPendingRequests(await pendingRes.json());
        } catch (error) { console.error('Failed to fetch data from server.', error); }
    };

    useEffect(() => { fetchData(); }, []);

    const approveLegacy = async (id) => {
        const txHash = `0x${Math.random().toString(36).substring(2, 66)}`;
        try {
            const response = await fetch(`${API_URL}/api/legacy/approve/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ txHash })
            });
            if (response.ok) fetchData();
        } catch (error) { console.error('Server error during approval.', error); }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Shield className="text-indigo-600" /> Admin Dashboard</h2>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard title="Total Manifests" value={stats.manifestCount} icon={<FileText className="text-indigo-600"/>} color="indigo" />
                    <StatCard title="Certs Issued" value={stats.certificateCount} icon={<CheckCircle className="text-green-600"/>} color="green" />
                    <StatCard title="Pending Legacy" value={stats.legacyCount} icon={<Users className="text-yellow-600"/>} color="yellow" />
                </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-semibold mb-4 text-lg">Pending Legacy Approvals</h3>
                {pendingRequests.length === 0 ? (<p className="text-gray-500">No pending requests.</p>) : (
                    <div className="space-y-3">
                        {pendingRequests.map(req => (
                            <div key={req.id} className="border rounded-lg p-4 transition hover:shadow-sm">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                                    <div>
                                        <p className="font-bold">{req.name} ({req.rollNo})</p>
                                        <p className="text-sm text-gray-600">{req.institute} • Year: {req.year}</p>
                                    </div>
                                    <button onClick={() => approveLegacy(req.id)} className="bg-green-500 text-white px-4 py-2 rounded-lg h-fit mt-3 sm:mt-0 hover:bg-green-600 transition-colors">Approve</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
export default AdminDashboard;