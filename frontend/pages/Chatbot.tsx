import React, { useState, useRef, useEffect } from 'react';
import { chatbotApi } from '../services/api';
import { Send, Bot, User, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useCMS } from '../context/CMSContext';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

// ━━━━━━━━━━━━ Simple Markdown Renderer ━━━━━━━━━━━━━━━━━━━━━━
function MarkdownRenderer({ content }: { content: string }) {
  const html = content
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold mt-4 mb-1" style="color: var(--text-primary)">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-5 mb-2" style="color: var(--text-primary)">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-6 mb-2" style="color: var(--text-primary)">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/```[\s\S]*?```/g, (match) => {
      const code = match.replace(/```\w*\n?/g, '').replace(/```/g, '');
      return `<pre class="p-4 text-xs overflow-x-auto my-3 rounded-lg border" style="background: rgba(0,0,0,0.2); border-color: var(--border-color); color: var(--text-primary)"><code>${code}</code></pre>`;
    })
    .replace(/`(.+?)`/g, '<code class="px-1.5 py-0.5 text-xs rounded-md" style="background: rgba(0,0,0,0.2); color: var(--text-primary); border: 1px solid var(--border-color)">$1</code>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-sm" style="color: inherit">$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal text-sm" style="color: inherit">$1</li>')
    .replace(/\n\n/g, '</p><p class="text-sm my-2" style="color: inherit">')
    .replace(/\n/g, '<br />');

  return (
    <div
      className="text-sm prose-p:my-1"
      dangerouslySetInnerHTML={{ __html: `<p class="text-sm my-2 mt-0 cursor-text leading-relaxed">${html}</p>` }}
    />
  );
}

export function Chatbot() {
  const { user } = useCMS();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      text: `Hello ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your AI assistant powered by Gemini. Ask me about schedules, course material, queries or any general doubts!`,
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const context = user?.name ? `User: ${user.name}, Role: ${user.role}` : undefined;
      const response = await chatbotApi.sendMessage(input, context);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.reply,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);
    } catch {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error. Please check your connection and try again.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] w-full max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center px-2 shrink-0">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mr-2" style={{
              background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-light) 100%)',
              boxShadow: '0 4px 12px rgb(240 168 48 / 0.3)'
            }}>
              <Bot className="w-5 h-5 text-white" />
            </div>
            AI Assistant
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Your universal doubt solver and guide, powered by Google Gemini.
          </p>
        </div>
        <div className="hidden sm:flex px-3 py-1.5 rounded-full items-center text-xs font-semibold" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'rgb(167 139 250)' }}>
          <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Gemini 3.1 Flash-Lite
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 rounded-3xl border flex flex-col overflow-hidden relative" style={{
        background: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
        boxShadow: 'var(--shadow-md)',
      }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6" style={{ scrollBehavior: 'smooth' }}>
          {messages.map((msg) => {
             const isUser = msg.sender === 'user';
             return (
              <div key={msg.id} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
                 <div className={`flex gap-3 max-w-[85%] sm:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${
                      isUser 
                        ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' 
                        : 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white'
                    }`}>
                      {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    
                    {/* Bubble */}
                    <div className="flex flex-col gap-1">
                      <div className={`px-4 py-3 text-[15px] shadow-sm relative group ${
                        isUser 
                          ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' 
                          : 'rounded-2xl rounded-tl-sm'
                      }`} style={!isUser ? { background: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' } : {}}>
                        {isUser ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        ) : (
                          <MarkdownRenderer content={msg.text} />
                        )}
                      </div>
                      <span className={`text-[10px] uppercase font-semibold tracking-wider px-1 ${isUser ? 'text-right text-slate-400' : 'text-left'}`} style={{ color: 'var(--text-muted)' }}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                 </div>
              </div>
             );
          })}

          {loading && (
             <div className="flex w-full justify-start">
               <div className="flex gap-3 max-w-[85%] sm:max-w-[75%] flex-row">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="px-5 py-3.5 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2" style={{ background: 'var(--bg-surface-hover)', border: '1px solid var(--border-color)' }}>
                    <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                    <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Thinking...</span>
                  </div>
               </div>
             </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 sm:p-4 shrink-0 border-t" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
          <div className="relative flex items-end gap-2 max-w-4xl mx-auto">
            <div className="relative flex-1">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask your doubt or type a message... (Press Enter to send)"
                className="w-full resize-none rounded-2xl py-3 pl-4 pr-12 outline-none text-sm transition-all"
                style={{ 
                  background: 'var(--bg-body)', 
                  border: '1px solid var(--border-color)', 
                  color: 'var(--text-primary)',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                }}
                rows={1}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                }}
                disabled={loading}
              />
              <div className="absolute right-3 bottom-2.5 hidden sm:block">
                <span className="text-[10px] font-semibold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>Gemini</span>
              </div>
            </div>
            
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed border-none cursor-pointer"
              style={{
                background: input.trim() ? 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-light) 100%)' : 'var(--bg-surface-hover)',
                color: input.trim() ? 'white' : 'var(--text-muted)',
                boxShadow: input.trim() ? '0 4px 12px rgb(240 168 48 / 0.3)' : 'none'
              }}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
            </button>
          </div>
          <div className="text-center mt-2 flex justify-center items-center gap-1">
            <AlertCircle className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>AI can make mistakes. Verify important academic information.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
