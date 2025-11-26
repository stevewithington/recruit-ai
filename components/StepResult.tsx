
import React, { useState } from 'react';
import { AgentResponse, Verdict } from '../types';
import jsPDF from "jspdf";

interface Props {
  result: AgentResponse;
  onReset: () => void; // Screen another for same role
  onBackToRole: () => void; // Go back to role detail
}

const StepResult: React.FC<Props> = ({ result, onReset, onBackToRole }) => {
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [rating, setRating] = useState<'positive' | 'negative' | null>(null);
  const [comment, setComment] = useState('');
  const [copied, setCopied] = useState(false);

  const isProceed = result.verdict === Verdict.PROCEED;

  const handleFeedbackSubmit = () => {
    if (!rating) return;
    const feedbackData = {
      rating,
      comment,
      resultId: Date.now(), 
      modelDecision: result.verdict,
    };
    console.log("User Feedback Submitted:", feedbackData);
    setFeedbackSent(true);
  };

  const getMarkdownContent = () => {
    let text = `# Candidate Assessment: ${result.candidateInfo?.name || 'Candidate'}\n`;
    text += `**Verdict:** ${result.verdict}\n\n`;
    
    if (result.candidateInfo) {
       text += `**Contact:** ${result.candidateInfo.email || ''} | ${result.candidateInfo.phone || ''}\n\n`;
    }

    text += `**Reasoning:**\n`;
    result.reasoning?.forEach(r => text += `- ${r}\n`);
    text += `\n`;
    
    if (result.questions && result.questions.length > 0) {
      text += `## Interview Guide\n\n`;
      result.questions.forEach((q, i) => {
        text += `### ${i + 1}. ${q.category}\n${q.text}\n\n`;
      });
    }
    return text;
  };

  const handleCopyMarkdown = async () => {
    const text = getMarkdownContent();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxLineWidth = pageWidth - margin * 2;
    
    let cursorY = 20;

    // Title & Candidate Info
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text("Candidate Assessment Report", margin, cursorY);
    cursorY += 10;
    
    doc.setFontSize(14);
    doc.setTextColor(80, 80, 80);
    doc.text(result.candidateInfo?.name || "Unknown Candidate", margin, cursorY);
    cursorY += 7;

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const contactText = [result.candidateInfo?.email, result.candidateInfo?.phone].filter(Boolean).join(" | ");
    if (contactText) {
      doc.text(contactText, margin, cursorY);
      cursorY += 15;
    } else {
      cursorY += 8;
    }

    // Verdict
    doc.setFontSize(14);
    if (isProceed) {
      doc.setTextColor(22, 101, 52); // Green
      doc.text("VERDICT: RECOMMENDED", margin, cursorY);
    } else {
      doc.setTextColor(153, 27, 27); // Red
      doc.text("VERDICT: NOT RECOMMENDED", margin, cursorY);
    }
    cursorY += 15;

    // Reasoning
    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "bold");
    doc.text("Reasoning:", margin, cursorY);
    cursorY += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    result.reasoning?.forEach((reason) => {
      const lines = doc.splitTextToSize(`• ${reason}`, maxLineWidth);
      doc.text(lines, margin, cursorY);
      cursorY += (lines.length * 7) + 3;
    });
    cursorY += 10;

    // Questions
    if (result.questions && result.questions.length > 0) {
      if (cursorY > 250) {
        doc.addPage();
        cursorY = 20;
      }

      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.setFont("helvetica", "bold");
      doc.text("Interview Guide", margin, cursorY);
      cursorY += 15;

      doc.setFontSize(11);
      result.questions.forEach((q, i) => {
        if (cursorY > 260) {
          doc.addPage();
          cursorY = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setTextColor(79, 70, 229); // Indigo
        doc.text(`Q${i + 1} (${q.category})`, margin, cursorY);
        cursorY += 7;

        doc.setFont("helvetica", "normal");
        doc.setTextColor(60, 60, 60);
        const questionLines = doc.splitTextToSize(q.text, maxLineWidth);
        doc.text(questionLines, margin, cursorY);
        cursorY += (questionLines.length * 7) + 10;
      });
    }

    doc.save(`${(result.candidateInfo?.name || 'candidate').replace(/\s+/g, '_').toLowerCase()}_assessment.pdf`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      
      {/* Action Toolbar */}
      <div className="flex justify-between items-center">
        <button onClick={onBackToRole} className="text-slate-500 hover:text-slate-800 text-sm font-medium flex items-center">
           <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
           Back to Role
        </button>

        <div className="flex space-x-3">
            <button
            onClick={handleCopyMarkdown}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition text-sm font-medium shadow-sm"
            >
            {copied ? (
                <>
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                <span className="text-green-600">Copied!</span>
                </>
            ) : (
                <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                <span>Copy Markdown</span>
                </>
            )}
            </button>
            <button
            onClick={handleDownloadPDF}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition text-sm font-medium shadow-sm"
            >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <span>Download PDF</span>
            </button>
        </div>
      </div>

      {/* Candidate Profile Card */}
      {result.candidateInfo && (result.candidateInfo.name || result.candidateInfo.email) && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between">
           <div className="flex items-center mb-4 md:mb-0">
             <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mr-4">
               <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
             </div>
             <div>
               <h3 className="text-xl font-bold text-slate-800">{result.candidateInfo.name || "Candidate"}</h3>
               <div className="flex flex-col sm:flex-row sm:space-x-4 text-slate-500 text-sm mt-1">
                 {result.candidateInfo.email && (
                    <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        {result.candidateInfo.email}
                    </span>
                 )}
                 {result.candidateInfo.phone && (
                    <span className="flex items-center mt-1 sm:mt-0">
                        <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        {result.candidateInfo.phone}
                    </span>
                 )}
               </div>
             </div>
           </div>
        </div>
      )}

      {/* Verdict Card */}
      <div data-testid="result-card" className={`p-8 rounded-xl shadow-md border-l-8 ${isProceed ? 'bg-white border-green-500' : 'bg-white border-red-500'}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Assessment Verdict</h2>
          <span className={`px-4 py-2 rounded-full font-bold text-sm tracking-wide ${
            isProceed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {isProceed ? 'RECOMMENDED' : 'NOT RECOMMENDED'}
          </span>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Reasoning</h3>
          <ul className="space-y-2">
            {result.reasoning?.map((reason, idx) => (
              <li key={idx} className="flex items-start">
                <span className={`mr-2 mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${isProceed ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <span className="text-slate-700 leading-relaxed">{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interview Guide (Only if Proceed) */}
      {isProceed && result.questions && (
        <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-indigo-100 rounded-lg">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800">Generated Interview Guide</h3>
          </div>
          
          <div className="space-y-6">
            {result.questions.map((q, idx) => (
              <div key={idx} className="group">
                <div className="flex items-baseline space-x-3 mb-1">
                   <span className="text-xs font-bold px-2 py-1 bg-indigo-50 text-indigo-700 rounded uppercase">{q.category}</span>
                </div>
                <p className="text-lg text-slate-800 font-medium group-hover:text-indigo-700 transition-colors">
                  {q.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Section */}
      <div className="bg-slate-100 rounded-xl p-6 border border-slate-200 mt-8">
        {!feedbackSent ? (
          <div>
            <h4 className="font-semibold text-slate-800 mb-2">How was this assessment?</h4>
            <p className="text-sm text-slate-500 mb-4">Your feedback helps us fine-tune our models.</p>
            
            <div className="flex items-center space-x-4 mb-4">
              <button 
                data-testid="feedback-btn-positive"
                onClick={() => setRating('positive')}
                className={`p-3 rounded-full transition ${rating === 'positive' ? 'bg-green-100 text-green-700 ring-2 ring-green-500' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>
              </button>
              <button 
                data-testid="feedback-btn-negative"
                onClick={() => setRating('negative')}
                className={`p-3 rounded-full transition ${rating === 'negative' ? 'bg-red-100 text-red-700 ring-2 ring-red-500' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.92m0 0h3.5a2 2 0 012 2v6a2 2 0 01-2 2H15m-2.5-10v6m0 0l3 3m-3-3h2v6a1 1 0 01-1 1h-9a1 1 0 01-1-1v-6h2" /></svg>
              </button>
            </div>

            {rating && (
              <div className="animate-fade-in">
                <textarea
                  data-testid="feedback-comment"
                  className="w-full p-3 border border-slate-300 rounded-lg text-sm mb-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Tell us more (optional)..."
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button
                  data-testid="feedback-submit"
                  onClick={handleFeedbackSubmit}
                  className="px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-900 transition"
                >
                  Submit Feedback
                </button>
              </div>
            )}
          </div>
        ) : (
          <div data-testid="feedback-success" className="flex flex-col items-center justify-center py-4 text-center">
            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="font-semibold text-slate-800">Thank you for your help!</p>
            <p className="text-sm text-slate-500">Your feedback has been recorded.</p>
          </div>
        )}
      </div>

      <div className="flex justify-center space-x-6 pt-6 border-t border-slate-100">
        <button
          onClick={onReset}
          className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-colors font-medium"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          <span>Screen Another Candidate</span>
        </button>
      </div>
    </div>
  );
};

export default StepResult;
