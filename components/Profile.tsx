
import React, { useState } from 'react';
import { User } from '../types';
import { updateUserProfile } from '../services/storage';

interface Props {
  user: User;
  onUpdate: (updatedUser: User) => void;
  onBack: () => void;
}

const Profile: React.FC<Props> = ({ user, onUpdate, onBack }) => {
  const [formData, setFormData] = useState<User>(user);
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (field: keyof User, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(formData);
    onUpdate(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-fade-in">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 flex items-center mb-6 text-sm font-medium">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Dashboard
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Your Profile</h2>
                    <p className="text-sm text-slate-500">Manage your personal information</p>
                </div>
                <div className="h-12 w-12 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xl font-bold">
                    {formData.name.charAt(0).toUpperCase()}
                </div>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                    <input
                        type="email"
                        disabled
                        className="w-full p-3 border border-slate-200 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed"
                        value={formData.email}
                    />
                    <p className="text-xs text-slate-400 mt-1">Email cannot be changed.</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                        data-testid="profile-name"
                        type="text"
                        required
                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                        <input
                            data-testid="profile-company"
                            type="text"
                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Acme Inc."
                            value={formData.company || ''}
                            onChange={(e) => handleChange('company', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Position / Job Title</label>
                        <input
                            data-testid="profile-position"
                            type="text"
                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Hiring Manager"
                            value={formData.position || ''}
                            onChange={(e) => handleChange('position', e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                    <input
                        data-testid="profile-phone"
                        type="tel"
                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="+1 (555) 123-4567"
                        value={formData.phone || ''}
                        onChange={(e) => handleChange('phone', e.target.value)}
                    />
                </div>

                <div className="pt-4 flex items-center justify-between">
                    <div className="text-green-600 font-medium text-sm">
                        {isSaved && (
                            <span className="flex items-center animate-fade-in">
                                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                Profile updated successfully
                            </span>
                        )}
                    </div>
                    <button
                        data-testid="profile-save"
                        type="submit"
                        className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition shadow-sm"
                    >
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default Profile;
