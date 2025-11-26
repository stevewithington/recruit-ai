
import React, { useState } from 'react';
import { JobContext, CandidateFile } from '../types';
import { extractJobDetails } from '../services/gemini';

interface Props {
  data: JobContext;
  onChange: (data: JobContext) => void;
  onNext: () => void;
  isEditMode?: boolean; // If true, show "Save Changes" instead of "Next"
}

const StepContext: React.FC<Props> = ({ data, onChange, onNext, isEditMode = false }) => {
  const [isParsingJD, setIsParsingJD] = useState(false);
  const [jdFileError, setJdFileError] = useState<string | null>(null);

  const handleChange = (field: keyof JobContext, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const isFormValid = data.title.length > 2 && data.description.length > 20 && data.mustHaves.length > 5;

  const handleJDUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setJdFileError(null);

    if (file.size > 5 * 1024 * 1024) {
      setJdFileError("File too large (Max 5MB)");
      return;
    }

    setIsParsingJD(true);
    
    // Read file
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const result = ev.target?.result as string;
        const base64 = result.split(',')[1];
        
        const jdFile: CandidateFile = {
          name: file.name,
          type: file.type,
          base64: base64,
        };

        const extractedData = await extractJobDetails(jdFile, data.modelName);
        
        onChange({
          ...data,
          title: extractedData.title || data.title || "New Role",
          description: extractedData.description || data.description,
          roleLevel: extractedData.roleLevel || data.roleLevel,
          mustHaves: extractedData.mustHaves || data.mustHaves,
          niceToHaves: extractedData.niceToHaves || data.niceToHaves,
        });

      } catch (err: any) {
        setJdFileError(err.message || "Failed to parse file. Please ensure it is a valid PDF, DOCX, or TXT.");
        console.error(err);
      } finally {
        setIsParsingJD(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
           {isEditMode ? 'Edit Role Details' : 'Step 1: Define the Role'}
        </h2>
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-slate-600">Model:</label>
          <select 
            data-testid="select-model"
            className="p-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500"
            value={data.modelName}
            onChange={(e) => handleChange('modelName', e.target.value)}
          >
            <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fast)</option>
            <option value="gemini-3-pro-preview">Gemini 3.0 Pro (Reasoning)</option>
          </select>
        </div>
      </div>

      {/* Quick Fill Section */}
      <div className="mb-8 bg-indigo-50 border border-indigo-100 rounded-lg p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-indigo-900">Have a JD Document?</h3>
            <p className="text-sm text-indigo-700">Upload a PDF or Doc to auto-fill the fields below.</p>
          </div>
          <div className="relative">
             {isParsingJD ? (
               <div className="flex items-center space-x-2 px-4 py-2 bg-white rounded-lg border border-indigo-200 shadow-sm">
                 <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                 <span className="text-sm text-indigo-800 font-medium">Analyzing...</span>
               </div>
             ) : (
               <>
                 <input 
                    type="file" 
                    id="jd-upload" 
                    data-testid="input-jd-upload"
                    className="hidden" 
                    accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={handleJDUpload}
                 />
                 <label 
                    htmlFor="jd-upload" 
                    className="cursor-pointer inline-flex items-center px-4 py-2 bg-white text-indigo-700 font-medium text-sm rounded-lg border border-indigo-200 shadow-sm hover:bg-indigo-50 hover:border-indigo-300 transition"
                 >
                   <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                   Upload Job Description
                 </label>
               </>
             )}
          </div>
        </div>
        {jdFileError && <p className="text-xs text-red-600 mt-2 text-right">{jdFileError}</p>}
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Job Title / Role Name</label>
          <input
            data-testid="input-role-title"
            type="text"
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
            placeholder="e.g. Senior Python Developer"
            value={data.title}
            onChange={(e) => handleChange('title', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Job Description (Paste Full Text)</label>
          <textarea
            data-testid="input-jd-text"
            className="w-full h-40 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="Paste the full JD here..."
            value={data.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role Level</label>
            <select
              data-testid="select-role-level"
              className="w-full p-3 border border-slate-300 rounded-lg bg-white"
              value={data.roleLevel}
              onChange={(e) => handleChange('roleLevel', e.target.value)}
            >
              <option value="Junior">Junior (0-2 years)</option>
              <option value="Mid-Level">Mid-Level (3-5 years)</option>
              <option value="Senior">Senior (5-8 years)</option>
              <option value="Lead/Staff">Lead/Staff (8+ years)</option>
              <option value="Executive">Executive</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Interviewer Context</label>
            <input
              data-testid="input-context"
              type="text"
              className="w-full p-3 border border-slate-300 rounded-lg"
              placeholder="e.g., Hiring Manager, Technical Lead"
              value={data.interviewerContext}
              onChange={(e) => handleChange('interviewerContext', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Must-Haves (Deal Breakers)</label>
            <textarea
              data-testid="input-must-haves"
              className="w-full h-24 p-3 border border-slate-300 rounded-lg"
              placeholder="e.g., Python, AWS, 3 years React..."
              value={data.mustHaves}
              onChange={(e) => handleChange('mustHaves', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nice-to-Haves / Culture</label>
            <textarea
              data-testid="input-nice-haves"
              className="w-full h-24 p-3 border border-slate-300 rounded-lg"
              placeholder="e.g., Startup experience, Fintech background..."
              value={data.niceToHaves}
              onChange={(e) => handleChange('niceToHaves', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          data-testid="btn-next-step1"
          onClick={onNext}
          disabled={!isFormValid}
          className={`px-6 py-3 rounded-lg font-semibold text-white transition-all ${
            isFormValid ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md' : 'bg-slate-300 cursor-not-allowed'
          }`}
        >
          {isEditMode ? 'Save Changes' : 'Next: Upload Resume &rarr;'}
        </button>
      </div>
    </div>
  );
};

export default StepContext;
