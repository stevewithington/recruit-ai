
import { GoogleGenAI, Chat, Schema, Type } from "@google/genai";
import { AgentResponse, AnalysisStatus, Verdict, JobContext, CandidateFile } from "../types";

// Schema definition to force structured output from the model
const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    step: {
      type: Type.STRING,
      enum: [AnalysisStatus.CLARIFICATION, AnalysisStatus.FINAL_DECISION],
      description: "Set to CLARIFICATION if you need to ask the user a question. Set to FINAL_DECISION only when you have enough info to proceed or reject.",
    },
    content: {
      type: Type.STRING,
      description: "If step is CLARIFICATION, this is the question to the user. If FINAL_DECISION, this is a summary of the candidate profile.",
    },
    verdict: {
      type: Type.STRING,
      enum: [Verdict.PROCEED, Verdict.REJECT, Verdict.UNKNOWN],
      description: "The final decision. Use UNKNOWN if asking for clarification.",
    },
    candidateInfo: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Candidate's full name extracted from resume" },
        email: { type: Type.STRING, description: "Candidate's email address" },
        phone: { type: Type.STRING, description: "Candidate's phone number" }
      },
      description: "Extracted contact details from the candidate resume.",
    },
    reasoning: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of reasons for the verdict. Required for FINAL_DECISION.",
    },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, description: "e.g., Validation, Gap Probing, Behavioral, Curveball" },
          text: { type: Type.STRING, description: "The actual interview question" },
        },
      },
      description: "Generated interview questions. Required if verdict is PROCEED.",
    },
  },
  required: ["step", "content"],
};

// Schema for extracting job details from a file
const JOB_EXTRACTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A short, professional job title extracted from the document." },
    description: { type: Type.STRING, description: "The full job description text summary." },
    roleLevel: { type: Type.STRING, description: "Inferred level: Junior, Mid-Level, Senior, Lead/Staff, or Executive." },
    mustHaves: { type: Type.STRING, description: "List of critical requirements or deal-breakers." },
    niceToHaves: { type: Type.STRING, description: "List of preferred skills or cultural notes." },
  },
  required: ["title", "description", "roleLevel", "mustHaves"],
};

declare global {
  interface Window {
    mammoth: any;
  }
}

let chatSession: Chat | null = null;

const prepareFilePart = async (file: CandidateFile) => {
  const isPdf = file.type === 'application/pdf';
  const isWord = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isTxt = file.type === 'text/plain';

  if (isPdf) {
    return {
      inlineData: {
        mimeType: file.type,
        data: file.base64,
      },
    };
  }

  if (isTxt) {
    try {
      const text = atob(file.base64);
      return { text };
    } catch (e) {
      console.error("Failed to decode text file base64", e);
      throw new Error("Could not read text file.");
    }
  }

  if (isWord) {
    if (typeof window !== 'undefined' && window.mammoth) {
      try {
        const binaryString = atob(file.base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const result = await window.mammoth.extractRawText({ arrayBuffer: bytes.buffer });
        if (!result.value) {
           throw new Error("No text found in DOCX");
        }
        return {
          text: `[Extracted from DOCX Resume/File]:\n${result.value}`,
        };
      } catch (err) {
        console.error("Mammoth Error:", err);
        throw new Error("Failed to parse Word document. Please convert to PDF or Text.");
      }
    } else {
        throw new Error("Word document parser not initialized.");
    }
  }

  throw new Error(`Unsupported file type: ${file.type}. Please upload a PDF, DOCX, or TXT file.`);
};

export const initializeAnalysis = async (
  context: JobContext,
  candidate: CandidateFile
): Promise<AgentResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelToUse = context.modelName || 'gemini-2.5-flash';

  chatSession = ai.chats.create({
    model: modelToUse,
    config: {
      systemInstruction: `You are an expert Technical Recruiter Agent.
      Your goal is to assess a candidate's viability for a specific role based on their resume and the provided Job Description.

      RULES:
      1. Be objective. Ignore age, gender, race, address, school names. Focus on skills and experience.
      2. Extract the candidate's Name, Email, and Phone if available.
      3. If a strict 'Must-Have' is missing, recommend REJECT and state why.
      4. CRITICAL: If you are unsure (e.g., JD is vague, resume uses non-standard terms, or years of experience are borderline), YOU MUST ASK THE USER. Do not guess. Set 'step' to 'CLARIFICATION'.
      5. If the candidate is a match, generate 5-7 questions (Technical Validation, Gap Probing, Behavioral, Curveball).
      6. Always return your response in the specified JSON format.
      `,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const prompt = `
    JOB CONTEXT:
    - Title: ${context.title}
    - Description: ${context.description}
    - Level: ${context.roleLevel}
    - Must-Haves: ${context.mustHaves}
    - Nice-to-Haves: ${context.niceToHaves}
    - Interviewer Note: ${context.interviewerContext}

    Please analyze the attached resume against this context.
  `;

  try {
    const filePart = await prepareFilePart(candidate);
    
    const result = await chatSession.sendMessage({
      message: [
        { text: prompt },
        filePart,
      ],
    });

    const text = result.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AgentResponse;

  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};

export const sendUserClarification = async (userMessage: string): Promise<AgentResponse> => {
  if (!chatSession) {
    throw new Error("Chat session not initialized");
  }

  try {
    const result = await chatSession.sendMessage({
      message: userMessage,
    });

    const text = result.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AgentResponse;
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};

export const extractJobDetails = async (
  file: CandidateFile,
  modelName: string
): Promise<Partial<JobContext>> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const filePart = await prepareFilePart(file);

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { text: "Analyze this document and extract the Job Title, Job Description, Role Level, Must-Haves, and Nice-to-Haves/Culture notes." },
          filePart,
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: JOB_EXTRACTION_SCHEMA,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Partial<JobContext>;
    }
    return {};
  } catch (error) {
    console.error("JD Extraction Error:", error);
    throw error;
  }
};
