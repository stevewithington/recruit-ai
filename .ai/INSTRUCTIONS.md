
# Prompt for Rebuilding RecruitAI

Use the following detailed prompt to rebuild this application from scratch using an LLM.

---

**Role:** Senior Full-Stack Engineer & AI Specialist

**Goal:** Build "RecruitAI," an agentic web application for screening candidate resumes against job descriptions using the Google Gemini API.

**Tech Stack:**
- React (Frontend)
- Tailwind CSS (Styling)
- Google Gemini API (AI Logic) via `@google/genai`
- TypeScript (Strict typing)

**Core Functional Requirements:**

1.  **Platform Architecture**
    - **Authentication:**
      - Landing Page with "Login" and "Sign Up Free" modes.
      - **Registration:** Collect Name, Email, Password, Company, Position, Phone.
      - **Persistence:** Simulate a User Database in `localStorage` to handle multiple accounts and password validation.
    - **Dashboard:** A central hub displaying a grid of Saved Roles (Job Descriptions) with statistics (Candidate Count, Last Active).
    - **Profile Management:** A dedicated view for users to update their personal and company details.
    - **Role Detail View:** A table view listing all screened candidates for a specific role, ranked by verdict.

2.  **Role Management Lifecycle**
    - **Creation:** Form to input Job Title, Description (JD), Role Level, Must-Haves, Nice-to-Haves.
    - **Context AI:** File Upload to auto-extract JD details using Gemini.
    - **Editing:** Allow users to modify existing Role details.
    - **Re-analysis Trigger:** If a Role is edited and has existing candidates, prompt the user to "Batch Re-analyze" all candidates against the new criteria.
    - **Deletion:** Ability to delete a Role and cascade delete its associated candidates.
    - **Model Selection:** Users can choose between `gemini-2.5-flash` (Default) or `gemini-3-pro-preview`.

3.  **Candidate Ingestion**
    - Drag & drop upload for Resumes (PDF, DOCX, TXT).
    - Use `mammoth.js` for DOCX parsing. Client-side parsing for TXT.

4.  **Agentic Analysis (The "Brain")**
    - **Crucial:** The AI should not just output a result. It must have a "Thinking" or "Clarification" mode.
    - If the resume is ambiguous, the AI should **stop** and ask the user a clarifying question via a chat interface.
    - The user answers, and the AI continues until a Final Verdict is reached.

5.  **Result & Interview Guide**
    - Display Verdict (Recommended/Not Recommended), Candidate Contact Info, Reasoning, and generated Interview Questions.
    - **Actions:** Download PDF, Copy Markdown.
    - **Feedback:** Allow users to rate the quality of the assessment.
    - **Save:** Automatically persist the result to the selected Role in `localStorage`.

6.  **Global Actions**
    - **Start Over:** Provide a quick way to reset the current flow or return to the dashboard.

**System Instruction for AI:**
- "You are an expert Technical Recruiter. Be objective. If a strict must-have is missing, reject. If unsure, ask the user. Extract contact info."

**Testing:**
- Include a Playwright test specification that mocks the Gemini API to verify the full user flow (Sign Up -> Profile Edit -> Create Role -> Screen Candidate).
