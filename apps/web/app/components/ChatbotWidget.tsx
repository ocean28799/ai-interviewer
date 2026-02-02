'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '../lib/LanguageProvider';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

const botResponses: Record<string, { en: string; vi: string }> = {
  greeting: {
    en: "Hi there! 👋 I'm here to help you with InterviewAI. What would you like to know?",
    vi: "Xin chào! 👋 Tôi ở đây để giúp bạn với InterviewAI. Bạn muốn biết điều gì?",
  },
  howToUse: {
    en: "Getting started is easy! 🚀\n\n1. Click 'Start Free Interview' on the homepage\n2. Choose your interview type (Behavioral, Technical, Case Study, or General)\n3. Select your target company and role\n4. Start practicing with our AI interviewer!\n\nNo account needed - you can start right away!",
    vi: "Bắt đầu rất dễ! 🚀\n\n1. Nhấp 'Bắt đầu phỏng vấn miễn phí' trên trang chủ\n2. Chọn loại phỏng vấn (Hành vi, Kỹ thuật, Tình huống, hoặc Tổng hợp)\n3. Chọn công ty và vị trí mục tiêu\n4. Bắt đầu luyện tập với AI phỏng vấn!\n\nKhông cần tài khoản - bạn có thể bắt đầu ngay!",
  },
  pricing: {
    en: "Great news! 🎉 InterviewAI is currently 100% FREE during our launch period!\n\n✅ Unlimited interview sessions\n✅ Full AI feedback\n✅ Voice practice\n✅ AI CV Builder\n✅ All interview types\n\nNo credit card required!",
    vi: "Tin tuyệt vời! 🎉 InterviewAI hiện MIỄN PHÍ 100% trong thời gian ra mắt!\n\n✅ Phiên phỏng vấn không giới hạn\n✅ Phản hồi AI đầy đủ\n✅ Luyện giọng nói\n✅ Tạo CV AI\n✅ Tất cả loại phỏng vấn\n\nKhông cần thẻ tín dụng!",
  },
  contact: {
    en: "You can reach us at:\n\n📧 Email: support@interviewai.app\n🐦 Twitter: @interviewai\n💼 LinkedIn: InterviewAI\n\nWe typically respond within 24 hours!",
    vi: "Bạn có thể liên hệ chúng tôi tại:\n\n📧 Email: support@interviewai.app\n🐦 Twitter: @interviewai\n💼 LinkedIn: InterviewAI\n\nChúng tôi thường phản hồi trong vòng 24 giờ!",
  },
  interviewTypes: {
    en: "We offer 4 interview types:\n\n🎯 **Behavioral** - STAR method, soft skills, teamwork\n💻 **Technical** - Coding, system design, problem solving\n📊 **Case Study** - Business analysis, strategic thinking\n🌟 **General** - Comprehensive mix of all types\n\nEach type is customized for your target role!",
    vi: "Chúng tôi cung cấp 4 loại phỏng vấn:\n\n🎯 **Hành vi** - Phương pháp STAR, kỹ năng mềm, làm việc nhóm\n💻 **Kỹ thuật** - Lập trình, thiết kế hệ thống, giải quyết vấn đề\n📊 **Tình huống** - Phân tích kinh doanh, tư duy chiến lược\n🌟 **Tổng hợp** - Kết hợp đa dạng tất cả các loại\n\nMỗi loại được tùy chỉnh cho vị trí mục tiêu của bạn!",
  },
  cvBuilder: {
    en: "Our AI CV Builder helps you create professional resumes! 📄\n\n✨ Tailored to your target role\n✨ ATS-friendly formatting\n✨ Skill highlighting\n✨ Improvement suggestions\n\nYou can access it from the navigation menu or go to /resume directly!",
    vi: "AI CV Builder giúp bạn tạo CV chuyên nghiệp! 📄\n\n✨ Phù hợp với vị trí mục tiêu\n✨ Định dạng thân thiện ATS\n✨ Làm nổi bật kỹ năng\n✨ Gợi ý cải thiện\n\nBạn có thể truy cập từ menu điều hướng hoặc vào /resume trực tiếp!",
  },
  default: {
    en: "I'm not sure I understand. Here are some things I can help with:\n\n• How to use InterviewAI\n• Interview types available\n• Pricing information\n• CV Builder features\n• Contact support\n\nOr just click one of the quick action buttons below!",
    vi: "Tôi không chắc hiểu ý bạn. Đây là một số điều tôi có thể giúp:\n\n• Cách sử dụng InterviewAI\n• Các loại phỏng vấn có sẵn\n• Thông tin giá\n• Tính năng CV Builder\n• Liên hệ hỗ trợ\n\nHoặc chỉ cần nhấp một trong các nút hành động nhanh bên dưới!",
  },
};

function getBotResponse(message: string, language: 'en' | 'vi'): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('xin chào') || lowerMessage.includes('chào')) {
    return botResponses.greeting[language];
  }
  if (lowerMessage.includes('how') && (lowerMessage.includes('use') || lowerMessage.includes('start') || lowerMessage.includes('work'))) {
    return botResponses.howToUse[language];
  }
  if (lowerMessage.includes('cách') || lowerMessage.includes('bắt đầu') || lowerMessage.includes('sử dụng')) {
    return botResponses.howToUse[language];
  }
  if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('free') || lowerMessage.includes('pay')) {
    return botResponses.pricing[language];
  }
  if (lowerMessage.includes('giá') || lowerMessage.includes('miễn phí') || lowerMessage.includes('trả')) {
    return botResponses.pricing[language];
  }
  if (lowerMessage.includes('contact') || lowerMessage.includes('email') || lowerMessage.includes('support')) {
    return botResponses.contact[language];
  }
  if (lowerMessage.includes('liên hệ') || lowerMessage.includes('hỗ trợ')) {
    return botResponses.contact[language];
  }
  if (lowerMessage.includes('interview') && lowerMessage.includes('type')) {
    return botResponses.interviewTypes[language];
  }
  if (lowerMessage.includes('loại') && lowerMessage.includes('phỏng vấn')) {
    return botResponses.interviewTypes[language];
  }
  if (lowerMessage.includes('cv') || lowerMessage.includes('resume')) {
    return botResponses.cvBuilder[language];
  }
  
  return botResponses.default[language];
}

export default function ChatbotWidget() {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize with welcome message when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: '1',
          text: t('chatbot.welcome'),
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, messages.length, t]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSendMessage = (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      isBot: false,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot typing and response
    setTimeout(() => {
      const botResponse = getBotResponse(messageText, language);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 800 + Math.random() * 500);
  };

  const handleQuickAction = (action: string) => {
    let response: string;
    switch (action) {
      case 'howToUse':
        response = botResponses.howToUse[language];
        break;
      case 'pricing':
        response = botResponses.pricing[language];
        break;
      case 'contact':
        response = botResponses.contact[language];
        break;
      default:
        response = botResponses.default[language];
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: action === 'howToUse' ? t('chatbot.howToUse') : action === 'pricing' ? t('chatbot.pricing') : t('chatbot.contact'),
      isBot: false,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-blue-500/25 ${isOpen ? 'rotate-0' : ''}`}
        aria-label="Open chat support"
      >
        {isOpen ? (
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-48px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 dark:border-gray-700 dark:bg-gray-900 ${
          isOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
              <span className="text-xl">🤖</span>
            </div>
            <div>
              <h3 className="font-semibold text-white">{t('chatbot.title')}</h3>
              <p className="text-xs text-white/80">
                {language === 'en' ? 'Usually replies instantly' : 'Thường phản hồi ngay'}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="h-[320px] overflow-y-auto bg-gray-50 p-4 dark:bg-gray-800/50">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                    message.isBot
                      ? 'bg-white text-gray-800 shadow-sm dark:bg-gray-700 dark:text-gray-100'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-gray-700">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
          <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            {t('chatbot.quickActions')}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/mock-interview"
              className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-800/50"
            >
              {t('chatbot.startInterview')}
            </Link>
            <button
              onClick={() => handleQuickAction('howToUse')}
              className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              {t('chatbot.howToUse')}
            </button>
            <button
              onClick={() => handleQuickAction('pricing')}
              className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              {t('chatbot.pricing')}
            </button>
            <button
              onClick={() => handleQuickAction('contact')}
              className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              {t('chatbot.contact')}
            </button>
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={t('chatbot.placeholder')}
              className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 outline-none transition-colors focus:border-blue-500 focus:bg-white dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-blue-400 dark:focus:bg-gray-700"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white transition-all hover:shadow-lg disabled:opacity-50 disabled:hover:shadow-none"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
