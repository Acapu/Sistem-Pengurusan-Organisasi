import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, ChevronDown } from 'lucide-react';
import { chat } from '../services/api';

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
}

const GREETING: Message = {
  id: 'greeting',
  role: 'bot',
  text: 'Assalamualaikum! 👋 Saya Pembantu SPOKU. Saya di sini untuk membantu anda dengan soalan tentang platform, kempen, sumbangan, dan banyak lagi. Apa yang boleh saya bantu hari ini?',
};

const ERROR_TEXT = 'Maaf, pembantu tidak dapat membalas pada masa ini. Sila cuba lagi atau hubungi support@spoku.my.';

function buildPayload(messages: Message[]) {
  return messages
    .filter((m) => m.id !== 'greeting')
    .map((m) => ({
      role: m.role === 'bot' ? 'assistant' as const : 'user' as const,
      content: m.text,
    }));
}

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, messages]);

  const open = () => {
    setIsOpen(true);
    setHasOpened(true);
  };

  const appendBotReply = (text: string) => {
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'bot', text }]);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      const { reply } = await chat.sendMessage(buildPayload(updatedMessages));
      appendBotReply(reply);
    } catch {
      appendBotReply(ERROR_TEXT);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickReply = async (qr: string) => {
    if (isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: qr };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      const { reply } = await chat.sendMessage(buildPayload(updatedMessages));
      appendBotReply(reply);
    } catch {
      appendBotReply(ERROR_TEXT);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickReplies = ['Cara menderma', 'Daftar akaun', 'Hubungi kami'];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Pembantu SPOKU"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="w-80 sm:w-96 bg-white rounded-3xl shadow-hard flex flex-col overflow-hidden"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="bg-primary-500 px-5 py-4 flex items-center gap-3 flex-shrink-0">
              <img
                src="/logo/spoku-open-circle-64x64.webp"
                alt=""
                aria-hidden="true"
                className="w-9 h-9"
              />
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm leading-tight">Pembantu SPOKU</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 bg-green-300 rounded-full" aria-hidden="true" />
                  <p className="text-primary-100 text-xs" aria-live="polite">Dalam talian</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-primary-600 rounded-xl transition-colors text-white"
                aria-label="Tutup pembantu SPOKU"
              >
                <ChevronDown size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-hide"
              aria-live="polite"
              aria-label="Perbualan dengan pembantu"
              role="log"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'bot' && (
                    <img
                      src="/logo/spoku-open-circle-64x64.webp"
                      alt=""
                      aria-hidden="true"
                      className="w-7 h-7 rounded-full flex-shrink-0 mt-1"
                    />
                  )}
                  <div
                    className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-primary-500 text-white rounded-tr-sm'
                        : 'bg-neutral-100 text-neutral-800 rounded-tl-sm'
                    }`}
                  >
                    {msg.role === 'bot' && <span className="sr-only">Pembantu: </span>}
                    {msg.role === 'user' && <span className="sr-only">Anda: </span>}
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-2 justify-start" aria-label="Pembantu sedang menaip">
                  <img
                    src="/logo/spoku-open-circle-64x64.webp"
                    alt=""
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full flex-shrink-0 mt-1"
                  />
                  <div className="bg-neutral-100 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                    <span className="sr-only">Pembantu sedang menaip...</span>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        aria-hidden="true"
                        className="w-2 h-2 bg-neutral-400 rounded-full block"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick replies */}
            {messages.length <= 1 && !isTyping && (
              <div className="px-4 pb-3 flex flex-wrap gap-2" role="group" aria-label="Soalan lazim">
                {quickReplies.map((qr) => (
                  <button
                    key={qr}
                    onClick={() => handleQuickReply(qr)}
                    className="px-3 py-1.5 text-xs border border-primary-300 text-primary-600 rounded-full hover:bg-primary-50 transition-colors"
                  >
                    {qr}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 py-3 border-t border-neutral-100 flex items-center gap-2 flex-shrink-0">
              <label htmlFor="chatbot-input" className="sr-only">Taip mesej anda</label>
              <input
                ref={inputRef}
                id="chatbot-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Taip mesej anda..."
                disabled={isTyping}
                aria-disabled={isTyping}
                className="flex-1 px-4 py-2.5 bg-neutral-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 disabled:opacity-50 transition"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                aria-disabled={!input.trim() || isTyping}
                aria-label="Hantar mesej"
                className="w-10 h-10 bg-primary-500 hover:bg-primary-600 disabled:opacity-40 text-white rounded-2xl flex items-center justify-center transition-colors flex-shrink-0"
              >
                <Send size={16} aria-hidden="true" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <div className="relative">
        {/* Pulse ring — only shown before user opens chat for first time */}
        {!hasOpened && (
          <>
            <span className="absolute inset-0 rounded-full bg-primary-400 animate-ping opacity-30" />
            <span className="absolute inset-0 rounded-full bg-primary-300 animate-ping opacity-20 animation-delay-200" />
          </>
        )}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => (isOpen ? setIsOpen(false) : open())}
          className="relative w-14 h-14 bg-primary-500 hover:bg-primary-600 text-white rounded-full shadow-hard flex items-center justify-center transition-colors"
          aria-label={isOpen ? 'Tutup chat pembantu' : 'Buka chat pembantu'}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X size={22} />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessageCircle size={22} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
};
