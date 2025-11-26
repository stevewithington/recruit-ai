import React, { useState, useEffect, useRef } from 'react';
import { AgentResponse, AnalysisStatus, ChatMessage } from '../types';
import { sendUserClarification } from '../services/gemini';

interface Props {
  initialResponse: AgentResponse;
  onFinalResult: (result: AgentResponse) => void;
}

const StepAnalysis: React.FC<Props> = ({ initialResponse, onFinalResult }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize with the first message from the AI
    setMessages([{ role: 'model', text: initialResponse.content }]);
    if (initialResponse.step === AnalysisStatus.FINAL_DECISION) {
      setTimeout(() => onFinalResult(initialResponse), 1500);
    }
  }, [initialResponse, onFinalResult]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg = inputValue;
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await sendUserClarification(userMsg);
      
      setMessages((prev) => [...prev, { role: 'model', text: response.content }]);

      if (response.step === AnalysisStatus.FINAL_DECISION) {
         // Allow the user to read the final message before switching view
         setTimeout(() => onFinalResult(response), 2000);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'model', text: "I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[600px] bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200">
      <div className="bg-indigo-600 p-4 text-white flex items-center shadow-sm z-10">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse mr-3"></div>
        <h2 className="font-semibold">Assessment Agent</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-bl-none border border-slate-100 shadow-sm">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex space-x-2">
          <input
            data-testid="input-chat"
            type="text"
            className="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            placeholder="Type your answer here..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <button
            data-testid="btn-chat-send"
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepAnalysis;