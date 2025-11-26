
import React, { useState, useEffect } from 'react';
import { AppStep, AppView, JobContext, CandidateFile, AgentResponse, User, SavedRole, SavedCandidate } from './types';
import { saveUser, getUser, logoutUser, getRoles, saveRole, getCandidates, saveCandidateResult, deleteRole, updateCandidate } from './services/storage';
import { initializeAnalysis } from './services/gemini';

// Components
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import RoleDetail from './components/RoleDetail';
import StepContext from './components/StepContext';
import StepCandidate from './components/StepCandidate';
import StepAnalysis from './components/StepAnalysis';
import StepResult from './components/StepResult';
import Profile from './components/Profile';

const INITIAL_CONTEXT: JobContext = {
  title: '',
  modelName: 'gemini-2.5-flash',
  description: '',
  roleLevel: 'Mid-Level',
  mustHaves: '',
  niceToHaves: '',
  interviewerContext: '',
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.LANDING);
  
  // Dashboard Data
  const [roles, setRoles] = useState<SavedRole[]>([]);
  const [selectedRole, setSelectedRole] = useState<SavedRole | null>(null);
  const [roleCandidates, setRoleCandidates] = useState<SavedCandidate[]>([]);
  
  // Screening Flow State
  const [screeningStep, setScreeningStep] = useState<AppStep>(AppStep.CONTEXT);
  const [jobContext, setJobContext] = useState<JobContext>(INITIAL_CONTEXT);
  const [candidate, setCandidate] = useState<CandidateFile | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AgentResponse | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  // Re-analysis State
  const [pendingReanalysisRole, setPendingReanalysisRole] = useState<SavedRole | null>(null);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [reanalysisProgress, setReanalysisProgress] = useState({ current: 0, total: 0 });

  // Initialize
  useEffect(() => {
    const existingUser = getUser();
    if (existingUser) {
      setUser(existingUser);
      loadDashboardData();
    }
  }, []);

  const loadDashboardData = () => {
    const savedRoles = getRoles();
    // Sort by last active
    savedRoles.sort((a, b) => b.lastActive - a.lastActive);
    setRoles(savedRoles);
  };

  // --- Auth Handlers ---
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    loadDashboardData();
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setCurrentView(AppView.LANDING);
  };

  // --- View Navigators ---
  const goDashboard = () => {
    loadDashboardData();
    setJobContext(INITIAL_CONTEXT);
    setCandidate(null);
    setAnalysisResult(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const goCreateRole = () => {
    setJobContext(INITIAL_CONTEXT);
    setCurrentView(AppView.CREATE_ROLE);
  };

  const goRoleDetail = (role: SavedRole) => {
    setSelectedRole(role);
    setRoleCandidates(getCandidates(role.id));
    setCurrentView(AppView.ROLE_DETAIL);
  };

  const goScreeningForRole = (role: SavedRole) => {
     // Prepare screening flow with existing role context
     setJobContext(role);
     setSelectedRole(role); // ensure we know which role we are adding to
     setScreeningStep(AppStep.CANDIDATE);
     setCurrentView(AppView.SCREENING_FLOW);
  };

  const goViewCandidateReport = (candidate: SavedCandidate) => {
      // Load read-only result
      setAnalysisResult(candidate.analysis);
      setScreeningStep(AppStep.RESULT);
      setCurrentView(AppView.SCREENING_FLOW);
  };
  
  const goProfile = () => {
      setCurrentView(AppView.PROFILE);
  };

  // --- Role Management (Edit/Delete) ---

  const handleEditRole = (role: SavedRole) => {
    setJobContext(role);
    setCurrentView(AppView.CREATE_ROLE);
  };

  const handleDeleteRole = () => {
    if (selectedRole && window.confirm(`Are you sure you want to delete "${selectedRole.title}" and all its candidates?`)) {
      deleteRole(selectedRole.id);
      goDashboard();
    }
  };

  // Step 1: Save Role (Handle both Create and Edit)
  const handleSaveRoleContext = () => {
    // Save the new/updated role
    const savedRole = saveRole(jobContext);
    setSelectedRole(savedRole);

    // If we are editing an existing role (it has an ID)
    if (jobContext.id) {
       const existingCandidates = getCandidates(savedRole.id);
       // If there are candidates, ask user if they want to re-analyze them
       if (existingCandidates.length > 0) {
         setPendingReanalysisRole(savedRole);
       } else {
         goRoleDetail(savedRole);
       }
    } else {
      // New Role -> Go to Screening Flow to upload first candidate
      setScreeningStep(AppStep.CANDIDATE);
      setCurrentView(AppView.SCREENING_FLOW);
    }
  };

  // Re-analysis Logic
  const performReanalysis = async () => {
    if (!pendingReanalysisRole) return;
    
    setIsReanalyzing(true);
    setPendingReanalysisRole(null); // Close modal
    
    const candidates = getCandidates(pendingReanalysisRole.id);
    setReanalysisProgress({ current: 0, total: candidates.length });

    try {
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        try {
          // Re-run analysis with NEW context but SAME file
          const newAnalysis = await initializeAnalysis(pendingReanalysisRole, c.fileData);
          
          const updatedCandidate: SavedCandidate = {
             ...c,
             analysis: newAnalysis,
             timestamp: Date.now()
          };
          updateCandidate(updatedCandidate);
        } catch (err) {
          console.error(`Failed to re-analyze candidate ${c.id}`, err);
        }
        setReanalysisProgress(prev => ({ ...prev, current: i + 1 }));
      }
    } catch (error) {
       console.error("Batch re-analysis error", error);
    } finally {
      setIsReanalyzing(false);
      goRoleDetail(pendingReanalysisRole);
    }
  };

  const skipReanalysis = () => {
    if (pendingReanalysisRole) {
      goRoleDetail(pendingReanalysisRole);
      setPendingReanalysisRole(null);
    }
  };

  // --- Screening Flow Handlers ---

  // Step 2 -> Step 3 (Upload -> Analyze)
  const handleStartAnalysis = async (file: CandidateFile) => {
    setCandidate(file);
    setIsInitializing(true);
    try {
      const response = await initializeAnalysis(jobContext, file);
      setAnalysisResult(response);
      setScreeningStep(AppStep.ANALYSIS);
    } catch (error) {
      alert("Analysis failed. Please try again.");
      console.error(error);
    } finally {
      setIsInitializing(false);
    }
  };

  // Step 3 -> Step 4 (Complete -> Result)
  const handleFinalResult = (result: AgentResponse) => {
    setAnalysisResult(result);
    setScreeningStep(AppStep.RESULT);

    // Save Result to Persistence
    if (selectedRole && candidate) {
        saveCandidateResult(selectedRole.id, candidate, result);
    }
  };

  // Step 4 Actions
  const handleScreenAnother = () => {
    setCandidate(null);
    setAnalysisResult(null);
    setScreeningStep(AppStep.CANDIDATE);
  };

  const handleBackToRole = () => {
      if (selectedRole) {
          goRoleDetail(selectedRole);
      } else {
          goDashboard();
      }
  };

  const handleStartOver = () => {
     if(window.confirm("Are you sure? This will discard current progress.")) {
        goDashboard();
     }
  };
  
  const handleUpdateProfile = (updatedUser: User) => {
      setUser(updatedUser);
  };

  // --- Render ---

  if (!user || currentView === AppView.LANDING) {
    return <LandingPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans relative">
      {/* App Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-3 cursor-pointer group" 
            onClick={handleStartOver}
            title="Back to Dashboard"
          >
             <div className="bg-indigo-600 p-2 rounded-lg group-hover:bg-indigo-700 transition">
               <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
             </div>
             <h1 className="text-xl font-bold text-slate-800 tracking-tight group-hover:text-indigo-600 transition">RecruitAI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
             <button 
                onClick={goProfile}
                className="text-sm text-slate-600 hover:text-indigo-600 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition flex items-center space-x-2"
                title="Edit Profile"
             >
                <div className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline font-medium">{user.name}</span>
             </button>
             <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-red-600 font-medium ml-2">Sign Out</button>
          </div>
        </div>
      </header>

      {/* Main Content Router */}
      <main>
        {currentView === AppView.DASHBOARD && (
          <Dashboard 
            roles={roles} 
            onCreateNew={goCreateRole}
            onSelectRole={goRoleDetail} 
          />
        )}
        
        {currentView === AppView.PROFILE && (
            <Profile 
                user={user} 
                onUpdate={handleUpdateProfile} 
                onBack={goDashboard} 
            />
        )}

        {currentView === AppView.CREATE_ROLE && (
          <div className="py-10 px-4">
             <button onClick={goDashboard} className="max-w-3xl mx-auto block mb-4 text-slate-500 hover:text-slate-800 text-sm font-medium">
               &larr; Cancel and Back to Dashboard
             </button>
             <StepContext 
                data={jobContext} 
                onChange={setJobContext} 
                onNext={handleSaveRoleContext} 
                isEditMode={!!jobContext.id}
             />
          </div>
        )}

        {currentView === AppView.ROLE_DETAIL && selectedRole && (
          <RoleDetail 
            role={selectedRole}
            candidates={roleCandidates}
            onAddCandidate={() => goScreeningForRole(selectedRole)}
            onViewCandidate={goViewCandidateReport}
            onBack={goDashboard}
            onEditRole={() => handleEditRole(selectedRole)}
            onDeleteRole={handleDeleteRole}
          />
        )}

        {currentView === AppView.SCREENING_FLOW && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
             {/* Screening Wizard Steps */}
             
             {screeningStep === AppStep.CONTEXT && (
               // This state is rarely reached in this flow unless editing context
               <StepContext 
                  data={jobContext} 
                  onChange={setJobContext} 
                  onNext={() => setScreeningStep(AppStep.CANDIDATE)}
                  isEditMode={true}
               />
             )}

             {screeningStep === AppStep.CANDIDATE && !isInitializing && (
                <>
                  <div className="max-w-2xl mx-auto mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Screening for: <span className="text-indigo-600">{jobContext.title}</span></h2>
                  </div>
                  <StepCandidate 
                    onNext={handleStartAnalysis} 
                    onBack={handleBackToRole} 
                  />
                </>
             )}

             {isInitializing && (
                <div className="flex flex-col items-center justify-center h-96">
                  <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-lg font-medium text-slate-700">Reading Resume & Analyzing Fit...</p>
                  <p className="text-sm text-slate-500">Using {jobContext.modelName}</p>
                </div>
             )}

             {screeningStep === AppStep.ANALYSIS && analysisResult && (
                <StepAnalysis 
                   initialResponse={analysisResult} 
                   onFinalResult={handleFinalResult} 
                />
             )}

             {screeningStep === AppStep.RESULT && analysisResult && (
                <StepResult 
                   result={analysisResult}
                   onReset={handleScreenAnother}
                   onBackToRole={handleBackToRole}
                />
             )}
          </div>
        )}
      </main>

      {/* Re-analysis Prompt Modal */}
      {pendingReanalysisRole && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-fade-in">
             <h3 className="text-xl font-bold text-slate-900 mb-2">Update Candidates?</h3>
             <p className="text-slate-600 mb-6">
               You modified the Job Description. Do you want to re-analyze existing candidates using the new criteria?
             </p>
             <div className="flex justify-end space-x-3">
               <button 
                 onClick={skipReanalysis}
                 className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium"
               >
                 No, Keep Existing
               </button>
               <button 
                 onClick={performReanalysis}
                 className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
               >
                 Yes, Re-analyze All
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Re-analysis Progress Overlay */}
      {isReanalyzing && (
        <div className="fixed inset-0 bg-white/90 backdrop-blur-sm z-[70] flex flex-col items-center justify-center p-4">
           <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
           <h3 className="text-xl font-bold text-slate-900 mb-2">Updating Analyses...</h3>
           <p className="text-slate-600 mb-6">
             Processing candidate {reanalysisProgress.current} of {reanalysisProgress.total}
           </p>
           <div className="w-full max-w-sm bg-slate-200 rounded-full h-2.5">
             <div 
               className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300" 
               style={{ width: `${(reanalysisProgress.current / reanalysisProgress.total) * 100}%` }}
             ></div>
           </div>
        </div>
      )}

    </div>
  );
}

export default App;
