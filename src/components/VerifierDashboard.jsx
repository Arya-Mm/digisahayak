import React, { useState } from 'react';
import { Search, CheckCircle, XCircle, AlertTriangle, FileText, Hash, Fingerprint } from 'lucide-react';

const API_URL = 'http://localhost:3001';

const VerifierDashboard = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleVerification = async (e) => {
        e.preventDefault(); if (!searchTerm) return;
        setIsLoading(true); setResult(null);
        try {
            const response = await fetch(`${API_URL}/api/verify/${searchTerm}`);
            setResult(await response.json());
        } catch (error) { setResult({ status: 'invalid' }); }
        finally { setIsLoading(false); }
    };
    
    const ResultCard = () => {
        if (!result) return null;
        const config = {
            valid: { class: 'border-green-500 bg-green-50', icon: <CheckCircle size={48} className="text-green-600" />, title: 'Valid Certificate' },
            'legacy-verified': { class: 'border-yellow-500 bg-yellow-50', icon: <AlertTriangle size={48} className="text-yellow-600" />, title: 'Legacy Certificate Verified' },
            'legacy-pending': { class: 'border-blue-500 bg-blue-50', icon: <AlertTriangle size={48} className="text-blue-600" />, title: 'Legacy Certificate Pending' },
            invalid: { class: 'border-red-500 bg-red-50', icon: <XCircle size={48} className="text-red-600" />, title: 'Invalid / Not Found' }
        }[result.status];
        if (!config) return null;

        return (
            <div className={`border-2 rounded-lg p-6 mt-6 ${config.class}`}>
                <div className="flex items-center gap-4 mb-4">{config.icon}<div><h3 className="text-2xl font-bold">{config.title}</h3></div></div>
                {result.data && (
                    <div className="bg-white rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="col-span-2"><strong>Student:</strong> {result.data.name}</div>
                        <div><strong>Roll No:</strong> {result.data.rollNo}</div>
                        <div><strong>Institute:</strong> {result.data.institute || result.data.manifest?.institute.name}</div>
                        {result.data.course && <div><strong>Course:</strong> {result.data.course}</div>}
                        <div className="col-span-2 mt-2 space-y-2">
                            {result.data.hash && <p className="flex items-center gap-2 break-all"><FileText size={16}/> <strong>Cert Hash:</strong> <code className="text-xs">{result.data.hash}</code></p>}
                            {result.data.txHash && <p className="flex items-center gap-2 break-all"><Hash size={16}/> <strong>TX Hash:</strong> <code className="text-xs">{result.data.txHash}</code></p>}
                            {result.data.did && <p className="flex items-center gap-2 break-all"><Fingerprint size={16}/> <strong>DID:</strong> <code className="text-xs">{result.data.did}</code></p>}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Search className="text-indigo-600" /> Certificate Verification</h2>
            <form onSubmit={handleVerification} className="flex flex-col sm:flex-row gap-2">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Enter Roll Number or Certificate Hash" className="border rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500 outline-none"/>
                <button type="submit" disabled={isLoading} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400">{isLoading ? 'Verifying...' : 'Verify'}</button>
            </form>
            <p className="mt-2 text-sm text-gray-500">Try: `JH1998045` (legacy) or `FAKE123` (invalid)</p>
            <ResultCard />
        </div>
    );
};
export default VerifierDashboard;