import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../data/translations';
import { AISkeleton } from './ShimmerSkeleton';
import { Bot, Send, Mic, MicOff, Volume2, Sparkles, User, RefreshCw } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AIAssistantView: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: `Welcome back. I am Aria, your SheltrX AI Assistant. I have analyzed nearby emergency shelters, food centers, and trauma care facilities.

I can assist you with:
• Fast route guidance to verified emergency shelters
• Locating emergency hospital beds & medical supplies
• Matching daily wage jobs for disaster recovery
• Navigating government welfare applications
• Instant survival safety checklists

How can I help you right now?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = textToSend || input;
    if (!messageContent.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageContent,
          language: LANGUAGES.find((l) => l.code === language)?.name || 'English',
        }),
      });

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.reply || data.fallbackReply || 'I am processing live emergency data. Please check the SheltrX Map for verified coordinates.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: 'Emergency Advisory: Move to high ground immediately if water levels rise, and activate the Emergency SOS button in the top navigation bar.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeakText = (msgId: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (speakingMsgId === msgId) {
        window.speechSynthesis.cancel();
        setSpeakingMsgId(null);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.onend = () => setSpeakingMsgId(null);
      utterance.onerror = () => setSpeakingMsgId(null);

      setSpeakingMsgId(msgId);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (err) {
      setIsListening(false);
    }
  };

  const quickPrompts = [
    'Find nearest verified emergency shelter',
    'How to get free ration & food packets',
    'Emergency medical care & trauma hospitals',
    'Daily wage jobs open today for workers',
    'Explain PM Awas Yojana shelter scheme',
    'Flood & disaster survival safety checklist',
  ];

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] bg-[#050505] text-[#F5F5F5] flex flex-col justify-between p-4 md:p-8 relative">
      {/* Header Bar */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 mb-4 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-[0_0_12px_rgba(147,51,234,0.3)]">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              Aria AI Assistant
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059] fill-[#C5A059]" />
            </h2>
            <span className="text-[10px] text-green-500 uppercase tracking-widest font-bold">
              Online • Multilingual Intelligence
            </span>
          </div>
        </div>

        {/* Language selector */}
        <div className="bg-[#111] border border-[#222] rounded-full px-3 py-1 text-xs text-[#C5A059] font-bold">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent focus:outline-none cursor-pointer text-xs"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#0A0A0A] text-slate-100">
                {l.nativeName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 px-1 py-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.sender === 'user'
                  ? 'bg-[#C5A059] text-black font-bold'
                  : 'bg-gradient-to-tr from-blue-600 to-purple-600 text-white'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] md:max-w-[75%] p-4 text-xs leading-relaxed border ${
                msg.sender === 'user'
                  ? 'bg-[#C5A059]/10 border-[#C5A059]/30 text-[#C5A059] rounded-tl-xl rounded-bl-xl rounded-br-xl'
                  : 'bg-[#1A1A1A] border-[#222] text-gray-300 rounded-tr-xl rounded-bl-xl rounded-br-xl'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#222]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                  {msg.sender === 'user' ? 'You' : 'Aria Intelligence'}
                </span>
                <span className="text-[10px] text-gray-500 font-mono">{msg.timestamp}</span>
              </div>

              <div className="whitespace-pre-line font-sans leading-relaxed">{msg.text}</div>

              {msg.sender === 'ai' && (
                <div className="mt-3 pt-2 border-t border-[#222] flex items-center justify-between text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleSpeakText(msg.id, msg.text)}
                    className="flex items-center gap-1.5 text-gray-400 hover:text-[#C5A059] transition-colors font-medium"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{speakingMsgId === msg.id ? 'Stop Voice' : 'Audio Playback'}</span>
                  </button>
                  <span className="text-[10px] text-gray-500 font-mono">Gemini 3.6 Flash</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && <AISkeleton />}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Starter Chips */}
      <div className="py-2 overflow-x-auto no-scrollbar flex items-center gap-2">
        {quickPrompts.map((prompt, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleSendMessage(prompt)}
            className="px-3.5 py-1.5 rounded-full bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-[#1F1F1F] hover:border-[#C5A059]/40 text-[11px] text-gray-300 font-medium whitespace-nowrap transition-all"
          >
            ⚡ {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-full p-2 flex items-center gap-2 mt-2"
      >
        <button
          type="button"
          onClick={toggleVoiceInput}
          className={`p-2.5 rounded-full border transition-all ${
            isListening
              ? 'bg-red-600 text-white border-red-400 animate-bounce'
              : 'bg-[#111] text-gray-400 border-[#222] hover:text-[#C5A059]'
          }`}
          title="Voice Speech Input"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isListening ? 'Listening your voice query...' : 'Ask Aria about shelters, food, jobs, schemes...'
          }
          className="flex-1 bg-transparent px-3 text-xs text-white placeholder-gray-500 focus:outline-none"
        />

        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="w-8 h-8 rounded-full bg-[#C5A059] hover:bg-[#d1ad64] disabled:opacity-40 text-black flex items-center justify-center font-bold transition-all shadow-md shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

