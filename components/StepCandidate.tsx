import React, { useState } from 'react';
import { CandidateFile } from '../types';

interface Props {
  onNext: (file: CandidateFile) => void;
  onBack: () => void;
}

const StepCandidate: React.FC<Props> = ({ onNext, onBack }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<CandidateFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (rawFile: File) => {
    setError(null);
    if (rawFile.size > 5 * 1024 * 1024) {
      setError("File size too large (Max 5MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Extract base64 part only
      const base64 = result.split(',')[1];
      setFile({
        name: rawFile.name,
        type: rawFile.type,
        base64: base64,
      });
    };
    reader.readAsDataURL(rawFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Step 2: Upload Candidate</h2>
      <p className="text-slate-500 mb-6">Supported formats: PDF, DOCX, TXT</p>

      <div
        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all ${
          dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-50'
        } ${file ? 'border-green-500 bg-green-50' : ''}`}
        onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          data-testid="input-candidate-upload"
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={(e) => e.target.files && handleFile(e.target.files[0])}
        />
        
        {file ? (
          <div className="flex flex-col items-center">
            <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="font-medium text-slate-800">{file.name}</p>
            <p className="text-sm text-slate-500 mt-1">Ready to analyze</p>
          </div>
        ) : (
          <div className="flex flex-col items-center pointer-events-none">
            <div className="h-12 w-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
            </div>
            <p className="font-medium text-slate-800">Click to upload or drag and drop</p>
            <p className="text-sm text-slate-500 mt-1">PDF, DOCX, or TXT (Max 5MB)</p>
          </div>
        )}
      </div>

      {error && <p className="text-red-500 text-sm mt-3 text-center">{error}</p>}

      <div className="mt-8 flex justify-between">
        <button onClick={onBack} className="text-slate-600 hover:text-slate-900 font-medium">
          &larr; Back
        </button>
        <button
          data-testid="btn-analyze"
          onClick={() => file && onNext(file)}
          disabled={!file}
          className={`px-6 py-3 rounded-lg font-semibold text-white transition-all ${
            file ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md' : 'bg-slate-300 cursor-not-allowed'
          }`}
        >
          Analyze Candidate &rarr;
        </button>
      </div>
    </div>
  );
};

export default StepCandidate;