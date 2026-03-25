import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Sparkles, Send, Bot, User, BookOpen, HelpCircle, Zap } from 'lucide-react';
import './FloatingBot.css';

const FloatingBot = ({ language = 'English' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  
  const isTanglish = language === 'Tanglish';
  const isTamil = language === 'Tamil';

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 1,
          type: 'bot',
          text: getWelcomeMessage(),
          timestamp: new Date()
        }
      ]);
    }
  }, [isOpen, language]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const getWelcomeMessage = () => {
    if (isTanglish) return "Enna help venum? Nan ready! 😄";
    if (isTamil) return "உங்களுக்கு எப்படி உதவ முடியும்?";
    return "Hello! I'm Cosmic Bot. How can I help you today?";
  };

  const getQuickActions = () => {
    if (isTanglish) {
      return [
        { id: 'upload', label: 'Book Upload pannanum', icon: BookOpen },
        { id: 'summaries', label: 'Summaries venum', icon: Zap },
        { id: 'help', label: 'Help needed', icon: HelpCircle },
      ];
    }
    if (isTamil) {
      return [
        { id: 'upload', label: 'புத்தகம் பதிவேற்ற', icon: BookOpen },
        { id: 'summaries', label: 'சுருக்கங்கள் வேண்டும்', icon: Zap },
        { id: 'help', label: 'உதவி தேவை', icon: HelpCircle },
      ];
    }
    return [
      { id: 'upload', label: 'How to upload a book?', icon: BookOpen },
      { id: 'summaries', label: 'Get book summaries', icon: Zap },
      { id: 'help', label: 'Need help', icon: HelpCircle },
    ];
  };

  const getBotResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (isTanglish) {
      if (lowerMessage.includes('upload') || lowerMessage.includes('book')) {
        return "Book upload pannanunga, 'Upload' button click pannunga. PDF file select pannunga, upload aagum! 📚";
      }
      if (lowerMessage.includes('summary') || lowerMessage.includes('summarize')) {
        return "Book upload panna aparam 'Dashboard' la select pannunga. Summary automatic generate aagum! ✨";
      }
      if (lowerMessage.includes('character') || lowerMessage.includes('map')) {
        return "Character map view pannunga - book details page la 'Characters' button iruku! 🗺️";
      }
      if (lowerMessage.includes('audio') || lowerMessage.includes('listen')) {
        return "Audio summary venuma? Book details page la 'Audio' button click pannunga! 🎧";
      }
      if (lowerMessage.includes('help')) {
        return "Nan umakku help pannuven! Upload pannunga, summaries read pannunga, audio listen pannunga - everything simple! 💡";
      }
      return "Sorry, understand pannala. Quick actions use pannunga!";
    }
    
    if (isTamil) {
      if (lowerMessage.includes('upload') || lowerMessage.includes('பதிவேற்ற')) {
        return "புத்தகம் பதிவேற்ற பகுதியில் 'பதிவேற்ற' பட்டனை கிளிக் செய்து PDF கோப்பைத் தேர்வு செய்யுங்கள்! 📚";
      }
      if (lowerMessage.includes('summary') || lowerMessage.includes('சுருக்க')) {
        return "புத்தகம் பதிவேற்றிய பிறகு 'டாஷ்போர்ட்' பகுதியில் தேர்வு செய்யுங்கள். சுருக்கம் தானாக உருவாக்கப்படும்! ✨";
      }
      if (lowerMessage.includes('character') || lowerMessage.includes('கதை மாந்தர்')) {
        return "கதை மாந்தர் வரைபடம் புத்தக விவரம் பகுதியில் 'கதை மாந்தர்' பட்டனைக் கிளிக் செய்யுங்கள்! 🗺️";
      }
      if (lowerMessage.includes('audio') || lowerMessage.includes('ஆடியோ')) {
        return "ஆடியோ சுருக்கம் கேட்க புத்தக விவரம் பகுதியில் 'ஆடியோ' பட்டனைக் கிளிக் செய்யுங்கள்! 🎧";
      }
      if (lowerMessage.includes('help') || lowerMessage.includes('உதவி')) {
        return "நான் உங்களுக்கு உதவமுடியும்! பதிவேற்றுங்கள், சுருக்கங்களைப் படியுங்கள், ஆடியோ கேட்குங்கள்! 💡";
      }
      return "மன்னிக்கவும், புரியவில்லை. விரைவு செயல்பாடுகளைப் பயன்படுத்துங்கள்!";
    }
    
    // English responses
    if (lowerMessage.includes('upload') || lowerMessage.includes('book')) {
      return "To upload a book, click the 'Upload' button in the navigation. Select a PDF file and it will be processed automatically! 📚";
    }
    if (lowerMessage.includes('summary') || lowerMessage.includes('summarize')) {
      return "After uploading a book, go to Dashboard and select the book. The summary will be generated automatically! ✨";
    }
    if (lowerMessage.includes('character') || lowerMessage.includes('map')) {
      return "View the character map from the book details page - just click the 'Characters' button! 🗺️";
    }
    if (lowerMessage.includes('audio') || lowerMessage.includes('listen')) {
      return "Want audio summary? Click the 'Audio' button on the book details page to listen! 🎧";
    }
    if (lowerMessage.includes('help')) {
      return "I'm here to help! You can upload books, read summaries, listen to audio - everything is simple! 💡";
    }
    return "I'm not sure I understood that. Try using the quick actions below!";
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot typing delay
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        type: 'bot',
        text: getBotResponse(inputValue),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (actionId) => {
    const action = getQuickActions().find(a => a.id === actionId);
    if (action) {
      setInputValue(action.label);
      handleSendMessage();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="floating-bot-container">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bot-dialog glass-dark"
          >
            <div className="bot-header">
              <div className="bot-info">
                <Sparkles size={16} className="bot-glow-icon" />
                <span>COSMIC BOT</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="close-bot" aria-label="Close Bot">
                <X size={16} />
              </button>
            </div>
            
            <div className="bot-messages">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`message ${message.type}`}
                >
                  <div className="message-icon">
                    {message.type === 'bot' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className="message-content">
                    <p>{message.text}</p>
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <div className="message bot typing">
                  <div className="message-icon">
                    <Bot size={16} />
                  </div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="bot-quick-actions">
              {getQuickActions().map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.id)}
                  className="quick-action-btn"
                >
                  <action.icon size={14} />
                  <span>{action.label}</span>
                </button>
              ))}
            </div>

            <div className="bot-input-container">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={isTanglish ? "Message type..." : isTamil ? "செய்தி தட்டச்சு..." : "Type a message..."}
                className="bot-input"
              />
              <button 
                onClick={handleSendMessage} 
                className="bot-send-btn"
                disabled={!inputValue.trim()}
                aria-label="Send Message"
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="bot-trigger"
        aria-label={isOpen ? "Close Bot" : "Open Bot"}
      >
        <div className="bot-trigger-glow"></div>
        {isOpen ? <X size={24} color="#fff" /> : <MessageSquare size={24} color="#fff" />}
      </motion.button>
    </div>
  );
};

export default FloatingBot;
