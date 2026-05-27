import React, { useState, useEffect } from 'react';
import { usersAPI } from '../../utils/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function CoachesPage() {
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersAPI.getAll({ role: 'coach' }).then(res => {
      setCoaches(res.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Coaching Staff" subtitle={`${coaches.length} coaches`} />
      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {coaches.map(coach => (
            <div key={coach._id} className="card hover:bg-white/8 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-3xl font-bold text-emerald-400">{coach.name?.charAt(0)}</div>
                <div>
                  <div className="font-semibold text-white text-lg">{coach.name}</div>
                  <div className="text-sm text-emerald-400">Coach</div>
                  <div className="text-xs text-white/40">{coach.email}</div>
                </div>
              </div>
              <div className="border-t border-white/10 pt-4">
                <div className="text-xs text-white/40">Phone</div>
                <div className="text-sm text-white">{coach.phone || 'N/A'}</div>
              </div>
            </div>
          ))}
          {coaches.length === 0 && <div className="col-span-3 text-center py-16 text-white/40">No coaches found</div>}
        </div>
      )}
    </div>
  );
}
