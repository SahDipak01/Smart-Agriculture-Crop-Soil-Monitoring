import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  X,
  ExternalLink,
  HelpCircle,
  Wheat,
  FlaskConical,
  Droplets,
  TrendingUp,
  Languages
} from 'lucide-react';

const SUPPORTED_LANGUAGES = [
  { code: 'kn-IN', name: 'ಕನ್ನಡ', label: 'Kannada' },
  { code: 'hi-IN', name: 'हिन्दी', label: 'Hindi' },
  { code: 'ta-IN', name: 'தமிழ்', label: 'Tamil' },
  { code: 'te-IN', name: 'తెలుగు', label: 'Telugu' },
  { code: 'en-IN', name: 'English', label: 'English (India)' }
];

export default function VoiceFarmCopilot() {
  const { isFarmer } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Namaste! I am your KrishiSetu AI Voice Copilot. Ask me anything about your soil health, irrigation schedule, mandi rates, or crop simulations in your language.',
      lang: 'en-IN',
      citation: 'ICAR Package of Practices & Agmarknet APMC Standard'
    }
  ]);

  const recognitionRef = useRef(null);

  // Initialize Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = selectedLang;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (e) => {
        console.error('Speech recognition error:', e.error);
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        handleUserVoiceQuery(text, selectedLang);
      };

      recognitionRef.current = recognition;
    } else {
      setVoiceSupported(false);
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, [selectedLang]);

  // Text to Speech
  const speakText = (text, langCode) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode || selectedLang;
    utterance.rate = 0.95; // Slightly slower for clear rural vernacular comprehension
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported by your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      stopSpeaking();
      recognitionRef.current.lang = selectedLang;
      recognitionRef.current.start();
    }
  };

  // Vernacular Agricultural Intent & Entity Router
  const handleUserVoiceQuery = async (queryText, langCode) => {
    const userMsg = { sender: 'user', text: queryText, lang: langCode };
    setMessages(prev => [...prev, userMsg]);

    const lower = queryText.toLowerCase();
    let responseText = '';
    let citation = 'ICAR Agricultural Reference Standard';
    let actionLink = null;

    // 1. Soil Health Query
    if (
      lower.includes('soil') || lower.includes('health') || lower.includes('ph') ||
      lower.includes('मिट्टी') || lower.includes('स्वास्थ्य') ||
      lower.includes('ಮಣ್ಣು') || lower.includes('ಆರೋಗ್ಯ') ||
      lower.includes('மண்') || lower.includes('భూమి')
    ) {
      if (langCode === 'kn-IN') {
        responseText = 'ನಿಮ್ಮ ಹೊಲದ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸೂಚ್ಯಂಕ 88/100 ಆಗಿದೆ. ಮಣ್ಣಿನ ಪಿಎಚ್ 7.2 ಆಗಿದ್ದು ಗೋಧಿ ಮತ್ತು ಸಾಸಿವೆ ಬೆಳೆಗೆ ಸೂಕ್ತವಾಗಿದೆ.';
      } else if (langCode === 'hi-IN') {
        responseText = 'आपकी खेत की मिट्टी का स्वास्थ्य स्कोर 88/100 है। मिट्टी का pH 7.2 सामान्य है और जैविक कार्बन 0.55% है। गेहूं और सरसों के लिए यह उत्तम है।';
      } else if (langCode === 'ta-IN') {
        responseText = 'உங்கள் பண்ணை மண்ணின் ஆரோக்கிய மதிப்பெண் 88/100. மண்ணின் pH 7.2 உகந்ததாக உள்ளது.';
      } else if (langCode === 'te-IN') {
        responseText = 'మీ నేల ఆరోగ్య స్కోర్ 88/100. నేల pH 7.2 గోధుమ పంటకు అనుకూలంగా ఉంది.';
      } else {
        responseText = 'Your latest Soil Health Score is 88/100 (Lab Certified). Soil pH is 7.2 (Neutral), Electrical Conductivity is 0.6 dS/m (Normal salinity), and Organic Carbon is 0.55%. Ideal for Wheat and Mustard.';
      }
      citation = 'Soil Health Card Scheme & ICAR Central Soil Salinity Research Institute';
      actionLink = { label: 'View Soil Health Card', url: '/farmer/soil-tests' };
    }
    // 2. Irrigation & Water Query
    else if (
      lower.includes('water') || lower.includes('irrigation') || lower.includes('paani') ||
      lower.includes('पानी') || lower.includes('सिंचाई') ||
      lower.includes('ನೀರು') || lower.includes('ತೇವಾಂಶ') ||
      lower.includes('தண்ணீர்') || lower.includes('నీరు')
    ) {
      if (langCode === 'kn-IN') {
        responseText = 'ಮುಂದಿನ 4 ದಿನಗಳಲ್ಲಿ ಮಳೆಯ ಮುನ್ಸೂಚನೆ ಇಲ್ಲ. ನಿಮ್ಮ ಗೋಧಿ ಬೆಳೆಗೆ 45 ಮಿ.ಮೀ ನೀರಾವರಿ ನೀಡಲು ಇದು ಸೂಕ್ತ ಸಮಯ.';
      } else if (langCode === 'hi-IN') {
        responseText = 'ओपन-मेटियो मौसम पूर्वानुमान के अनुसार अगले 4 दिन बारिश की संभावना नहीं है। आपकी गेहूं की फसल को अभी 45mm सिंचाई की आवश्यकता है। ड्रिप विधि अपनाने से 65% पानी की बचत होगी।';
      } else if (langCode === 'ta-IN') {
        responseText = 'அடுத்த 4 நாட்களுக்கு மழை வாய்ப்பில்லை. உங்கள் பயிருக்கு பாசனம் செய்ய இது சரியான நேரம்.';
      } else if (langCode === 'te-IN') {
        responseText = 'రాబోయే 4 రోజుల్లో వర్షం పడే అవకాశం లేదు. పంటకు నీటిపారుదల చేయడానికి ఇది సరైన సమయం.';
      } else {
        responseText = 'According to Open-Meteo agrometeorology forecasts, 0 mm rain is expected over the next 4 days. Your Wheat plot needs 45mm irrigation at Crown Root stage. Adopting Drip will save 65% pumping energy.';
      }
      citation = 'FAO 56 Crop Evapotranspiration & Open-Meteo Meteorological Feed';
      actionLink = { label: 'Open Irrigation Tracker', url: '/farmer/irrigation' };
    }
    // 3. Mandi Prices & Market Query
    else if (
      lower.includes('mandi') || lower.includes('price') || lower.includes('rate') || lower.includes('market') ||
      lower.includes('मंडी') || lower.includes('भाव') || lower.includes('दाम') ||
      lower.includes('ಮಾರುಕಟ್ಟೆ') || lower.includes('ದರ') ||
      lower.includes('விலை') || lower.includes('ధర')
    ) {
      if (langCode === 'kn-IN') {
        responseText = 'ಖನ್ನಾ ಎಪಿಎಂಸಿ ಮಂಡಿಯಲ್ಲಿ ಗೋಧಿ ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹2,380 ಆಗಿದೆ. ಇದು ಸರಕಾರದ ಬೆಂಬಲ ಬೆಲೆಗಿಂತ ₹105 ಹೆಚ್ಚಾಗಿದೆ.';
      } else if (langCode === 'hi-IN') {
        responseText = 'खन्ना APMC मंडी में आज गेहूं का मॉडल भाव ₹2,380 प्रति क्विंटल है, जो सरकार के MSP (₹2,275) से ₹105 अधिक है। सरसों का भाव ₹5,720 प्रति क्विंटल दर्ज किया गया है।';
      } else if (langCode === 'ta-IN') {
        responseText = 'மண்டி சந்தையில் கோதுமை மாதிரி விலை குவிண்டாலுக்கு ₹2,380 ஆக உள்ளது.';
      } else if (langCode === 'te-IN') {
        responseText = 'ఖన్నా మార్కెట్లో గోధుమ మోడల్ ధర క్వింటాలుకు ₹2,380 గా ఉంది.';
      } else {
        responseText = 'Current APMC Mandi benchmark for Wheat at Khanna Mandi is ₹2,380/Quintal (+2.8% rising, ₹105 above Govt MSP of ₹2,275). Mustard is trading at ₹5,720/q in Aligarh APMC.';
      }
      citation = 'Agmarknet Directorate of Marketing & Inspection, Ministry of Agriculture';
      actionLink = { label: 'Explore Mandi Rates', url: '/farmer/market-economics' };
    }
    // 4. Crop Simulation & What-If Query
    else if (
      lower.includes('simulate') || lower.includes('mustard') || lower.includes('wheat') || lower.includes('drip') ||
      lower.includes('सरसों') || lower.includes('फसल') || lower.includes('मुनाफा') ||
      lower.includes('ಬೆಳೆ') || lower.includes('ಲಾಭ')
    ) {
      if (langCode === 'kn-IN') {
        responseText = 'ಗೋಧಿ ಬದಲು ಹನಿ ನೀರಾವರಿ ಮೂಲಕ ಸಾಸಿವೆ ಬೆಳೆದರೆ 2.1 ಲಕ್ಷ ಲೀಟರ್ ನೀರು ಉಳಿತಾಯವಾಗಲಿದ್ದು, ₹24,500 ಹೆಚ್ಚು ನಿವ್ವಳ ಲಾಭ ಸಿಗುತ್ತದೆ.';
      } else if (langCode === 'hi-IN') {
        responseText = 'फार्म डिजिटल ट्विन सिमुलेशन के अनुसार: गेहूं के स्थान पर ड्रिप सिंचाई के साथ सरसों लगाने से 2.1 लाख लीटर पानी की बचत होगी और प्रति एकड़ ₹24,500 अतिरिक्त शुद्ध लाभ प्राप्त होगा।';
      } else {
        responseText = 'Farm Digital Twin Simulation: Switching 2.5 acres from Flood Wheat to Drip Mustard saves 2.1 Lakh Liters of groundwater (62% reduction) and generates +₹24,500 higher net profit due to ₹5,650/q MSP.';
      }
      citation = 'ICAR Package of Practices & CGWB Micro-irrigation Standard';
      actionLink = { label: 'Open Digital Twin Simulator', url: '/farmer/digital-twin' };
    }
    // 5. Default Fallback
    else {
      if (langCode === 'hi-IN') {
        responseText = `मैंने सुना: "${queryText}". आप मुझसे मिट्टी स्वास्थ्य, सिंचाई की योजना, आज का मंडी भाव या फसल लाभ के बारे में पूछ सकते हैं।`;
      } else if (langCode === 'kn-IN') {
        responseText = `ನಿಮ್ಮ ಪ್ರಶ್ನೆ: "${queryText}". ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ, ನೀರಾವರಿ ಸಮಯ ಅಥವಾ ಇಂದಿನ ಮಂಡಿ ದರದ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಬಹುದು.`;
      } else {
        responseText = `I received your query: "${queryText}". You can ask me: "What is my soil health?", "When to irrigate Wheat?", or "What is today's Mandi rate for Wheat?".`;
      }
    }

    const botMsg = {
      sender: 'bot',
      text: responseText,
      lang: langCode,
      citation,
      actionLink
    };

    setMessages(prev => [...prev, botMsg]);
    speakText(responseText, langCode);
  };

  return (
    <>
      {/* Floating Copilot Activation Orb Button */}
      <div className={`fixed bottom-20 z-40 transition-all duration-200 ${
        isFarmer 
          ? 'left-4 sm:left-auto sm:right-24 sm:bottom-6' 
          : 'right-4 sm:right-6 sm:bottom-6'
      }`}>
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white px-4 py-3 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-white/40 cursor-pointer"
          title="KrishiSetu Vernacular Voice Copilot"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
          </div>
          <span className="text-xs font-black tracking-tight hidden sm:inline">
            Voice Farm Copilot
          </span>
          <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full font-bold">
            5 Langs
          </span>
        </button>
      </div>

      {/* Slide-out Vernacular Voice Assistant Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:justify-end p-2 sm:p-6 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full sm:w-[440px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col h-[560px] max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-200">
            {/* Copilot Header */}
            <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    KrishiSetu Voice Copilot
                    <span className="text-[10px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.2 rounded-full">
                      ICAR AI
                    </span>
                  </h3>
                  <p className="text-[10px] text-emerald-200/80">
                    Multilingual Vernacular Agricultural Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {isSpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="p-1.5 bg-rose-500/30 hover:bg-rose-500/50 rounded-lg text-rose-200 transition-colors"
                    title="Mute speech"
                  >
                    <VolumeX className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    stopSpeaking();
                    setIsOpen(false);
                  }}
                  className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Language Selector Bar */}
            <div className="bg-slate-100 px-3 py-2 border-b border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-slate-600 font-bold text-[11px]">
                <Languages className="w-3.5 h-3.5 text-emerald-600" />
                <span>Language:</span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLang(lang.code);
                      stopSpeaking();
                    }}
                    className={`text-[10px] font-bold px-2 py-0.8 rounded-lg transition-all ${
                      selectedLang === lang.code
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-white text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat History & Transcripts */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs bg-slate-50/50">
              {messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={index}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 shadow-2xs ${
                        isUser
                          ? 'bg-emerald-600 text-white rounded-br-xs'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs space-y-2'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.text}</p>

                      {!isUser && msg.citation && (
                        <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>Source: {msg.citation}</span>
                        </div>
                      )}

                      {!isUser && msg.actionLink && (
                        <a
                          href={msg.actionLink.url}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                        >
                          {msg.actionLink.label}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}

              {isListening && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-bold bg-emerald-50 p-3 rounded-2xl border border-emerald-200 animate-pulse">
                  <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full animate-ping" />
                  Listening in {SUPPORTED_LANGUAGES.find(l => l.code === selectedLang)?.name}... Speak now!
                </div>
              )}
            </div>

            {/* Vernacular Quick Prompt Chips */}
            <div className="bg-white px-3 py-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px]">
              <button
                onClick={() => handleUserVoiceQuery(selectedLang === 'hi-IN' ? 'मेरी मिट्टी का स्वास्थ्य कैसा है?' : selectedLang === 'kn-IN' ? 'ನನ್ನ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಹೇಗಿದೆ?' : 'What is my soil health?', selectedLang)}
                className="whitespace-nowrap px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-full text-slate-700 border border-slate-200 transition-colors"
              >
                🧪 {selectedLang === 'hi-IN' ? 'मिट्टी का स्वास्थ्य' : selectedLang === 'kn-IN' ? 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ' : 'Soil Health'}
              </button>
              <button
                onClick={() => handleUserVoiceQuery(selectedLang === 'hi-IN' ? 'गेहूं में पानी कब देना है?' : selectedLang === 'kn-IN' ? 'ಗೋಧಿ ಬೆಳೆಗೆ ಯಾವಾಗ ನೀರು ಕೊಡಬೇಕು?' : 'When to irrigate Wheat?', selectedLang)}
                className="whitespace-nowrap px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-full text-slate-700 border border-slate-200 transition-colors"
              >
                💧 {selectedLang === 'hi-IN' ? 'सिंचाई समय' : selectedLang === 'kn-IN' ? 'ನೀರಾವರಿ ಸಮಯ' : 'Irrigation'}
              </button>
              <button
                onClick={() => handleUserVoiceQuery(selectedLang === 'hi-IN' ? 'गेहूं का मंडी भाव क्या है?' : selectedLang === 'kn-IN' ? 'ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಗೋಧಿ ದರ ಎಷ್ಟಿದೆ?' : 'What is Wheat Mandi price?', selectedLang)}
                className="whitespace-nowrap px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-full text-slate-700 border border-slate-200 transition-colors"
              >
                📊 {selectedLang === 'hi-IN' ? 'मंडी भाव' : selectedLang === 'kn-IN' ? 'ಮಂಡಿ ದರ' : 'Mandi Price'}
              </button>
            </div>

            {/* Microphone Interaction Action Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500 flex-1">
                {isListening ? (
                  <strong className="text-emerald-700 font-bold">Listening to voice...</strong>
                ) : isSpeaking ? (
                  <strong className="text-indigo-600 font-bold flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 animate-bounce" /> Speaking regional voice...
                  </strong>
                ) : (
                  <span>Tap mic & speak in <strong>{SUPPORTED_LANGUAGES.find(l => l.code === selectedLang)?.name}</strong></span>
                )}
              </div>

              <button
                onClick={toggleListening}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-200 ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-700 scale-110 animate-pulse'
                    : 'bg-emerald-600 hover:bg-emerald-500 active:scale-95'
                }`}
                title={isListening ? 'Stop listening' : 'Start speaking'}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
