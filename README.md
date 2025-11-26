
# RecruitAI Assistant

RecruitAI is an intelligent, agentic application powered by Google Gemini that streamlines the resume screening process. It acts as an interactive assessment partner, helping recruiters and hiring managers evaluate candidates objectively and efficiently.

![Home Screen](./.inc/home-screen.png "Home Screen")

## Core Features

*   **Role Management Dashboard**: Create, manage, and track multiple open roles in one place.
*   **User Profiles**: Sign up and manage your recruiter profile (Company, Position, Contact).
*   **Resume Screening**: Automatically matches candidate resumes (PDF, DOCX, TXT) against Job Descriptions.
*   **Active Clarification Agent**: Unlike basic keyword matchers, this agent will pause and ask **you** questions if the resume is ambiguous or lacks specific details required by the JD.
*   **Structured Output**: Generates a clear "Go/No-Go" verdict with detailed reasoning.
*   **Interview Guide Generation**: If a candidate is a fit, the agent creates tailored interview questions (Technical, Behavioral, and Gap Probing).
*   **Role Iteration & Re-analysis**: Edit Job Descriptions on the fly. If you change the criteria, the app can automatically re-screen all existing candidates against the new requirements.
*   **Multi-Model Support**: Choose between `gemini-2.5-flash` for speed or `gemini-3-pro-preview` for deep reasoning.
*   **Export Options**: Download assessment reports as PDF or copy to Markdown.
*   **Data Persistence**: Automatically saves roles and candidate results locally.

## How to Use

1.  **Sign Up**: Create a free account with your name and company details.
2.  **Create a Role**: Define the Job Title, Context, Must-Haves, and paste the JD (or upload a file to auto-extract it).
3.  **Screen Candidates**: Select a role from the dashboard and click "Screen Candidate".
4.  **Analysis**: Upload a resume. The AI analyzes it. If needed, it asks clarifying questions via chat.
5.  **Results**: View the verdict, reasoning, and interview guide. The result is automatically saved to the Role.
6.  **Refine**: Edit the role details at any time. The app will offer to re-process your candidate pool to see if the new criteria change the verdicts.

## Technology Stack

*   **Frontend**: React, TailwindCSS
*   **AI**: Google Gemini API (`@google/genai`)
*   **File Parsing**: Mammoth.js (DOCX), Built-in PDF handling
*   **Export**: jsPDF (PDF Generation)
*   **Testing**: Playwright (End-to-End Testing)
*   **Storage**: LocalStorage (Client-side persistence)

## Setup

This project is built to run in a standard Node/React environment.

```bash
npm install
npm run start
```
