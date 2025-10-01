import React, { useState } from 'react';
import { AlertTriangle, Upload, Send } from 'lucide-react';
import Papa from 'papaparse';
import Tesseract from 'tesseract.js';

const API_URL = 'http://localhost:3001';
const generateHash = (data) => `0x${Math.random().toString(36).substr(2, 40)}`;

const InstituteDashboard = () => {
    const [alerts, setAlerts] = useState([]);
    const [ocrProgress, setOcrProgress] = useState(0);

    const addAlert = (type, msg) => {
        const id = Date.now();
        setAlerts(prev => [{ type, msg, id }, ...prev]);
        setTimeout(() => setAlerts(prev => prev.filter(alert => alert.id !== id)), 5000);
    };
    
    const uploadManifest = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        Papa.parse(file, { header: true, skipEmptyLines: true, complete: async (results) => {
            const students = results.data;
            const response = await fetch(`${API_URL}/api/manifests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instituteName: 'BIT Mesra', batch: '2024', studentCount: students.length,
                    merkleRoot: generateHash(JSON.stringify(students)), txHash: `0x${Math.random().toString(36).substr(2, 64)}`
                })
            });
            if (response.ok) addAlert('success', `Manifest with ${students.length} students submitted!`);
            else addAlert('error', 'Failed to submit manifest.');
        }});
    };
    
    const uploadLegacyCert = async (e) => {
        const file = e.target.files[0]; if (!file) return;
        addAlert('info', `Reading certificate... This may take a moment.`);
        setOcrProgress(0);
        const { data: { text } } = await Tesseract.recognize(file, 'eng', { logger: m => m.status === 'recognizing text' && setOcrProgress(m.progress) });
        addAlert('success', `OCR complete! Submitting for verification.`);
        await fetch(`${API_URL}/api/legacy`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rollNo: "JH1998045", name: "Legacy Student", institute: "Old College", year: "1998" })
        });
    };

    return (
        <div>
            <div className="fixed top-5 right-5 z-50 space-y-2 w-80">
              {alerts.map((alert) => (
                 <div key={alert.id} className={`p-4 rounded-lg flex items-center gap-2 shadow-lg text-white ${alert.type === 'success' ? 'bg-green-500' : alert.type === 'error' ? 'bg-red-500' : 'bg-blue-500'}`}>
                   <AlertTriangle size={20} /><span>{alert.msg}</span>
                 </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-md p-6"><h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Upload className="text-indigo-600" /> Upload Data</h2>
                    <div className="space-y-6">
                        <div className="border-2 border-dashed border-indigo-300 rounded-lg p-6 text-center"><h3 className="font-semibold text-gray-800 mb-2">Upload Enrollment Manifest (CSV)</h3><p className="text-sm text-gray-500 mb-4">Anchor a new batch of students on the blockchain.</p><input type="file" id="csv-upload" className="hidden" accept=".csv" onChange={uploadManifest} /><label htmlFor="csv-upload" className="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">Choose CSV File</label></div>
                        <div className="border-2 border-dashed border-yellow-400 rounded-lg p-6 text-center"><h3 className="font-semibold text-gray-800 mb-2">Upload Legacy Certificate (Scan)</h3><p className="text-sm text-gray-500 mb-4">Digitize and verify an old paper certificate.</p><input type="file" id="img-upload" className="hidden" accept="image/*,.pdf" onChange={uploadLegacyCert}/><label htmlFor="img-upload" className="cursor-pointer bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition">Choose Image/PDF</label>
                            {ocrProgress > 0 && ocrProgress < 1 && (<div className="w-full bg-gray-200 rounded-full h-2.5 mt-4"><div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${ocrProgress * 100}%` }}></div></div>)}
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6"><h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Send className="text-green-600" /> Issue Single Certificate</h2><p className="text-sm text-gray-500 mb-4">For special cases. The primary method is manifest upload.</p>
                    <div className="space-y-4"><input placeholder="Roll Number (e.g., JH2024001)" className="w-full border p-2 rounded-lg"/><input placeholder="Student Name" className="w-full border p-2 rounded-lg"/><button className="w-full bg-gray-300 text-gray-500 p-2 rounded-lg cursor-not-allowed">Request & Issue</button></div>
                </div>
            </div>
        </div>
    );
};
export default InstituteDashboard;