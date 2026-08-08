import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Paperclip, Bot, User, Brain, Search, ExternalLink, Image as ImageIcon, RefreshCw, X, Check, Code, HelpCircle } from 'lucide-react';
import { ChatMessage } from '../types';

interface GeminiMentorChatProps {
  initialTopic?: string;
  isOpenAsModal?: boolean;
  onCloseModal?: () => void;
}

const QUICK_FRESHER_PROMPTS = [
  '🔍 Search 2026 Fresher ECE & IT jobs in India with Google Search',
  '📚 Find trusted learning sources and docs for SystemVerilog UVM',
  '⚡ High Thinking: Explain Verilog FSM vs Non-blocking Assignments in detail',
  '💼 What are top 10 interview questions for Qualcomm / NVIDIA freshers?',
  '🛠️ How do I write a resume for 0-2 yrs Embedded C & RTOS roles?'
];

export const GeminiMentorChat: React.FC<GeminiMentorChatProps> = ({
  initialTopic,
  isOpenAsModal = false,
  onCloseModal
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `Hello! I am your **Gemini AI Career & Skill Mentor**. I specialize in helping freshers (0-2 years experience) in **ECE (VLSI/Embedded/Silicon)** and **IT (Software/Cloud/AI)**.

I can help you:
1. **Search Live Fresher Job Openings** using real-time Google Search data.
2. **Find Trusted Learning Sources** (Official Docs, MDN, IEEE, GeeksforGeeks, NPTEL).
3. **High Thinking Mode**: Deep technical reasoning for hardware/software design & interview prep.
4. **Image & Code Analysis**: Upload circuit diagrams or code snippets for step-by-step guidance.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputMessage, setInputMessage] = useState(initialTopic || '');
  const [thinkingLevel, setThinkingLevel] = useState<'HIGH' | 'LOW' | 'MINIMAL'>('HIGH');
  const [enableGoogleSearch, setEnableGoogleSearch] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be under 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAttachedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() && !attachedImage) return;

    const userMsgId = `usr-${Date.now()}`;
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imageBase64: attachedImage || undefined
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputMessage('');
    const imageToSubmit = attachedImage;
    setAttachedImage(null);
    setIsSending(true);

    try {
      // Build conversation history excluding initial welcome
      const historyPayload = messages
        .filter(m => m.id !== 'welcome-1')
        .slice(-8)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          thinkingLevel,
          enableGoogleSearch,
          imageBase64: imageToSubmit || undefined
        })
      });

      const json = await response.json();

      if (json.success) {
        const assistantMsg: ChatMessage = {
          id: `ast-${Date.now()}`,
          role: 'assistant',
          content: json.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          thinkingLevel,
          searchQueries: json.searchQueries,
          groundingChunks: json.groundingChunks,
          thinkingTimeMs: json.thinkingTimeMs
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        throw new Error(json.error || 'Failed to get response');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **AI Mentor Notice**: ${err.message || 'Connection error. Please check your network or API key.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={`bg-white border-2 border-black flex flex-col shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${isOpenAsModal ? 'h-[85vh] max-w-4xl mx-auto' : 'h-[650px] w-full'}`}>
      
      {/* Header bar */}
      <div className="bg-[#1a1a1a] text-[#F8F7F2] p-3.5 border-b-2 border-black flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-yellow-400 text-black flex items-center justify-center font-bold border border-black shadow-[1px_1px_0px_0px_rgba(255,255,255,1)]">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-black text-sm text-white tracking-wide">Gemini AI Career & Skill Mentor</h3>
              <span className="bg-green-500 text-black text-[9px] font-mono font-bold px-1.5 py-0.2 rounded uppercase">
                Online
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-300">
              ECE & IT Fresher Specialist · Google Search Grounded
            </p>
          </div>
        </div>

        {/* Feature Toggles */}
        <div className="flex items-center gap-2">
          {/* Thinking Level Toggle */}
          <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 p-1 text-[10px] font-mono">
            <Brain className="h-3 w-3 text-yellow-400" />
            <span className="text-slate-300 font-bold hidden sm:inline">Thinking:</span>
            {(['HIGH', 'LOW'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setThinkingLevel(lvl)}
                className={`px-1.5 py-0.5 text-[9px] font-bold ${
                  thinkingLevel === lvl
                    ? 'bg-yellow-400 text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Google Search Toggle */}
          <button
            onClick={() => setEnableGoogleSearch(!enableGoogleSearch)}
            className={`flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-bold border transition-all ${
              enableGoogleSearch
                ? 'bg-blue-600 text-white border-blue-400'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Toggle Google Search Grounding for live jobs and docs"
          >
            <Search className="h-3 w-3" />
            <span className="hidden sm:inline">Google Search</span>
          </button>

          {isOpenAsModal && onCloseModal && (
            <button
              onClick={onCloseModal}
              className="p-1 text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F7F2]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1 px-1">
              {msg.role === 'assistant' ? (
                <span className="text-[10px] font-mono font-bold text-black flex items-center gap-1 uppercase">
                  <Bot className="h-3 w-3 text-blue-700" /> Gemini Mentor
                  {msg.thinkingTimeMs && (
                    <span className="bg-yellow-200 text-yellow-900 text-[9px] px-1 font-mono rounded">
                      🧠 Think: {(msg.thinkingTimeMs / 1000).toFixed(1)}s
                    </span>
                  )}
                </span>
              ) : (
                <span className="text-[10px] font-mono font-bold text-slate-700 flex items-center gap-1 uppercase">
                  <User className="h-3 w-3 text-slate-700" /> You
                </span>
              )}
              <span className="text-[9px] text-slate-400 font-mono">{msg.timestamp}</span>
            </div>

            <div
              className={`max-w-[88%] p-3.5 border-2 border-black text-xs space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                msg.role === 'user'
                  ? 'bg-black text-[#F8F7F2]'
                  : 'bg-white text-black font-sans leading-relaxed'
              }`}
            >
              {msg.imageBase64 && (
                <div className="mb-2 border border-slate-700 overflow-hidden max-w-xs">
                  <img src={msg.imageBase64} alt="User attachment" className="max-h-48 object-contain" />
                </div>
              )}

              {/* Formatted Text Content */}
              <div className="whitespace-pre-wrap leading-relaxed font-sans">
                {msg.content}
              </div>

              {/* Grounding Sources Citations if present */}
              {msg.groundingChunks && msg.groundingChunks.length > 0 && (
                <div className="pt-2.5 mt-2 border-t border-slate-300 space-y-1">
                  <span className="text-[10px] font-mono font-bold text-blue-900 flex items-center gap-1 uppercase">
                    <Search className="h-3 w-3" /> Verified Search Citations:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.groundingChunks.map((chunk, idx) => {
                      if (!chunk.web?.uri) return null;
                      return (
                        <a
                          key={idx}
                          href={chunk.web.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-50 border border-blue-300 text-blue-800 text-[10px] font-mono px-2 py-0.5 hover:bg-blue-100 flex items-center gap-1 transition-all"
                        >
                          <span>{chunk.web.title || 'Source Link'}</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 p-3 bg-white border-2 border-black max-w-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="animate-spin text-base">⚡</div>
            <div className="text-xs font-mono font-bold text-black">
              Gemini Reasoning ({thinkingLevel} Thinking Mode)...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Fresher Prompt Chips */}
      <div className="p-2 bg-[#eee] border-t border-black overflow-x-auto flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase shrink-0">Prompts:</span>
        {QUICK_FRESHER_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(prompt)}
            disabled={isSending}
            className="shrink-0 bg-white border border-black px-2.5 py-1 text-[10px] font-bold hover:bg-yellow-200 transition-all font-mono shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="p-3 bg-white border-t-2 border-black shrink-0 space-y-2">
        {attachedImage && (
          <div className="flex items-center justify-between bg-yellow-50 border border-black p-2 text-xs font-mono">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-black" />
              <span className="font-bold">Image Attached for Gemini Analysis</span>
            </div>
            <button onClick={() => setAttachedImage(null)} className="text-red-600 font-bold hover:underline">
              Remove
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border-2 border-black p-2 hover:bg-[#F8F7F2] transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            title="Attach image or circuit diagram"
          >
            <Paperclip className="h-4 w-4 text-black" />
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder="Ask about fresher jobs, trusted sources, code verification, or interview questions..."
            className="flex-1 bg-[#F8F7F2] border-2 border-black p-2 text-xs font-sans text-black focus:outline-none focus:border-yellow-500 font-medium"
          />

          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={isSending || (!inputMessage.trim() && !attachedImage)}
            className="bg-black text-[#F8F7F2] hover:bg-slate-800 border-2 border-black px-4 py-2 text-xs font-bold font-mono shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5 disabled:opacity-50 transition-all"
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
