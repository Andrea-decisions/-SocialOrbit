
import React, { useState, useEffect } from 'react';
import { Person, Visit } from '../types';
import { X, Plus, Calendar, Trash2, Heart, User } from 'lucide-react';

interface ProfileModalProps {
  person: Person | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (person: Person) => void;
  onDelete?: (id: string) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ person, isOpen, onClose, onSave, onDelete }) => {
  const [nickname, setNickname] = useState('');
  const [isFriend, setIsFriend] = useState(false);
  const [visits, setVisits] = useState<Visit[]>([]);

  // Reset/Sync state whenever the modal opens or the target person changes
  useEffect(() => {
    if (isOpen) {
      setNickname(person?.nickname || '');
      setIsFriend(person?.isFriend || false);
      setVisits(person?.visits || []);
    }
  }, [person, isOpen]);

  if (!isOpen) return null;

  const handleAddVisit = () => {
    const newVisit: Visit = {
      id: Math.random().toString(36).substr(2, 9),
      startDate: '',
      endDate: ''
    };
    setVisits([...visits, newVisit]);
  };

  const handleUpdateVisit = (id: string, field: 'startDate' | 'endDate', value: string) => {
    setVisits(visits.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const handleRemoveVisit = (id: string) => {
    setVisits(visits.filter(v => v.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    
    onSave({
      id: person?.id || Math.random().toString(36).substr(2, 9),
      nickname: nickname.trim(),
      isFriend,
      visits: visits.filter(v => v.startDate && v.endDate)
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <User className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              {person ? 'Edit Profile' : 'New Profile'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Identity Section */}
          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
              Identity
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nickname</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="e.g. Atlas"
                  required
                />
              </div>
              <button
                type="button"
                onClick={() => setIsFriend(!isFriend)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border transition-all ${
                  isFriend 
                    ? 'bg-rose-50 border-rose-200 text-rose-600' 
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFriend ? 'fill-rose-600' : ''}`} />
                <span className="text-sm font-bold">{isFriend ? 'Close Friend' : 'General Peer'}</span>
              </button>
            </div>
          </section>

          {/* Visits Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                Planned Stays
              </h3>
              <button
                type="button"
                onClick={handleAddVisit}
                className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline"
              >
                <Plus className="w-3 h-3" /> Add Visit
              </button>
            </div>

            <div className="space-y-3">
              {visits.map((v) => (
                <div key={v.id} className="group p-4 bg-slate-50 border border-slate-200 rounded-2xl relative">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Start</label>
                      <input
                        type="date"
                        value={v.startDate}
                        onChange={(e) => handleUpdateVisit(v.id, 'startDate', e.target.value)}
                        className="w-full text-sm bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none py-1"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">End</label>
                      <input
                        type="date"
                        value={v.endDate}
                        onChange={(e) => handleUpdateVisit(v.id, 'endDate', e.target.value)}
                        className="w-full text-sm bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none py-1"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveVisit(v.id)}
                    className="absolute -top-2 -right-2 p-1.5 bg-white border border-slate-200 rounded-full shadow-sm text-slate-400 hover:text-rose-500 hover:border-rose-200 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {visits.length === 0 && (
                <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                  <Calendar className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No stays recorded yet.</p>
                </div>
              )}
            </div>
          </section>
        </form>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          {person && onDelete ? (
            <button
              type="button"
              onClick={() => {
                if (confirm(`Delete profile for ${nickname}?`)) {
                  onDelete(person.id);
                  onClose();
                }
              }}
              className="flex items-center gap-2 text-sm font-bold text-rose-500 hover:text-rose-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete Profile
            </button>
          ) : <div />}
          
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-8 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
            >
              Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
