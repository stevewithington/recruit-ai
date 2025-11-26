
import React from 'react';
import { SavedRole, SavedCandidate, Verdict } from '../types';

interface Props {
  role: SavedRole;
  candidates: SavedCandidate[];
  onAddCandidate: () => void;
  onViewCandidate: (candidate: SavedCandidate) => void;
  onBack: () => void;
  onEditRole: () => void;
  onDeleteRole: () => void;
}

const RoleDetail: React.FC<Props> = ({ role, candidates, onAddCandidate, onViewCandidate, onBack, onEditRole, onDeleteRole }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 flex items-center mb-4 text-sm font-medium">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Dashboard
        </button>
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              {role.title}
            </h1>
            <p className="text-slate-500 mt-1">{role.roleLevel} • {role.modelName}</p>
          </div>
          
          <div className="flex items-center space-x-3">
             <button
              onClick={onEditRole}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              <span>Edit Role</span>
            </button>
            <button
              onClick={onDeleteRole}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg font-medium hover:bg-red-50 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              <span>Delete</span>
            </button>
            <div className="h-6 w-px bg-slate-300 mx-2"></div>
            <button
              data-testid="btn-add-candidate"
              onClick={onAddCandidate}
              className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              <span>Screen Candidate</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
           <h3 className="font-bold text-slate-800">Candidates ({candidates.length})</h3>
        </div>
        
        {candidates.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500 mb-4">No candidates screened for this role yet.</p>
            <button onClick={onAddCandidate} className="text-indigo-600 font-medium hover:underline">Screen your first candidate</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Verdict</th>
                  <th className="px-6 py-4">Analyzed</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidates.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {c.analysis.candidateInfo?.name || c.fileData.name}
                    </td>
                    <td className="px-6 py-4">
                      {c.analysis.verdict === Verdict.PROCEED ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Recommended
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Not Recommended
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {new Date(c.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => onViewCandidate(c)}
                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                      >
                        View Report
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

export default RoleDetail;
