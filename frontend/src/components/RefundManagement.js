import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader, AlertTriangle, CheckCircle, XCircle, Search, ArrowLeft } from 'lucide-react';
import { apiCall } from '../utils/api';

const RefundManagement = ({ setCurrentView }) => {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null); // refund_id currently being processed

  const handleApproveRefund = async (id) => {
    if (!window.confirm('Are you sure you want to approve this refund?')) return;
    setActionLoading(id);
    try {
      const res = await apiCall(`/api/admin/refunds/${id}/approve`, {
        method: 'PUT',
      });
      if (res.refund) {
        setRefunds(refunds.map(r => r.refund_id === id ? res.refund : r));
      }
    } catch (error) {
      alert('Error approving refund.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRefund = async (id) => {
    if (!window.confirm('Are you sure you want to reject this refund?')) return;
    setActionLoading(id);
    try {
      const res = await apiCall(`/api/admin/refunds/${id}/reject`, {
        method: 'PUT',
      });
      if (res.refund) {
        setRefunds(refunds.map(r => r.refund_id === id ? res.refund : r));
      }
    } catch (error) {
      alert('Error rejecting refund.');
    } finally {
      setActionLoading(null);
    }
  };

 

  useEffect(() => {
    const fetchRefunds = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('accessToken');
        const res = await apiCall('/api/admin/pending-refunds', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRefunds(res.refunds || []);
      } catch (err) {
        setError('Failed to load refunds.');
      }
      setLoading(false);
    };
    fetchRefunds();
  }, []);

  const filteredRefunds = refunds.filter(r =>
    r.user?.toLowerCase().includes(search.toLowerCase()) ||
    r.booking_id?.toString().includes(search) ||
    r.origin?.toLowerCase().includes(search.toLowerCase()) ||
    r.destination?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDFAF6] to-[#FAF1E6] dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => setCurrentView('admin')}
          className="flex items-center mb-6 text-[#99BC85] hover:text-[#7DA572]"
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white flex items-center">
          <AlertTriangle className="w-7 h-7 text-yellow-600 mr-2" /> Pending Refund Requests
        </h1>
        <div className="mb-6 flex items-center">
          <Search className="w-5 h-5 text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Search by name, email, or booking ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] w-full max-w-md"
          />
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <Loader className="animate-spin w-8 h-8 text-[#99BC85]" />
          </div>
        ) : error ? (
          <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <XCircle className="w-5 h-5 mr-2" /> {error}
          </div>
        ) : filteredRefunds.length === 0 ? (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 text-yellow-700 dark:text-yellow-200 flex items-center">
            <AlertTriangle className="w-6 h-6 mr-3" /> No pending refund requests found.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg shadow-md">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Booking ID</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Requested At</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Admin ID</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filteredRefunds.map(refund => (
                  <tr key={refund.id} className="hover:bg-[#E4EFE7]/40 dark:hover:bg-gray-700/40">
                    <td className="px-6 py-4 whitespace-nowrap font-mono">{refund.booking_id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{refund.user}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{refund.origin} → {refund.destination}</td>
                    <td className="px-6 py-4 whitespace-nowrap">৳{refund.refund_amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 dark:text-gray-300">
                      {new Date(refund.request_date).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-gray-700 dark:text-gray-200">
                      {refund.admin_id || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                      <button
                        className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                        title="Approve Refund"
                        onClick={() => handleApproveRefund(refund.refund_id)}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" /> Approve
                      </button>
                      <button
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
                        title="Reject Refund"
                        onClick={() => handleRejectRefund(refund.refund_id)}
                      >
                        <XCircle className="w-4 h-4 mr-1" /> Reject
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
  );
};

export default RefundManagement;
