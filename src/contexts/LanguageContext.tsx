import { createContext, useContext, useState, ReactNode } from "react";

export type Language = "en" | "hi" | "ta" | "te" | "bn";

export interface Translations {
    // Navigation
    dashboard: string;
    profile: string;
    settings: string;
    help: string;
    notifications: string;
    logout: string;

    // Dashboard
    complianceRate: string;
    totalChecks: string;
    violations: string;
    warnings: string;

    // Audit
    startAudit: string;
    uploadData: string;
    runAnalysis: string;
    downloadReport: string;

    // Status
    compliant: string;
    violation: string;
    warning: string;
    pending: string;

    // Common
    loading: string;
    error: string;
    success: string;
    cancel: string;
    confirm: string;
    save: string;
    delete: string;
    edit: string;
    view: string;
    search: string;

    // Voice
    listening: string;
    speakNow: string;
    processing: string;

    // Chatbot
    askQuestion: string;
    welcomeMessage: string;
}

const translations: Record<Language, Translations> = {
    en: {
        dashboard: "Dashboard",
        profile: "Profile",
        settings: "Settings",
        help: "Help",
        notifications: "Notifications",
        logout: "Logout",
        complianceRate: "Compliance Rate",
        totalChecks: "Total Checks",
        violations: "Violations",
        warnings: "Warnings",
        startAudit: "Start Audit",
        uploadData: "Upload Data",
        runAnalysis: "Run Analysis",
        downloadReport: "Download Report",
        compliant: "Compliant",
        violation: "Violation",
        warning: "Warning",
        pending: "Pending",
        loading: "Loading...",
        error: "Error",
        success: "Success",
        cancel: "Cancel",
        confirm: "Confirm",
        save: "Save",
        delete: "Delete",
        edit: "Edit",
        view: "View",
        search: "Search",
        listening: "Listening...",
        speakNow: "Speak now",
        processing: "Processing...",
        askQuestion: "Ask about compliance...",
        welcomeMessage: "Hello! I'm your AI Compliance Assistant. How can I help you today?",
    },
    hi: {
        dashboard: "डैशबोर्ड",
        profile: "प्रोफ़ाइल",
        settings: "सेटिंग्स",
        help: "सहायता",
        notifications: "सूचनाएं",
        logout: "लॉगआउट",
        complianceRate: "अनुपालन दर",
        totalChecks: "कुल जांच",
        violations: "उल्लंघन",
        warnings: "चेतावनी",
        startAudit: "ऑडिट शुरू करें",
        uploadData: "डेटा अपलोड करें",
        runAnalysis: "विश्लेषण चलाएं",
        downloadReport: "रिपोर्ट डाउनलोड करें",
        compliant: "अनुपालन",
        violation: "उल्लंघन",
        warning: "चेतावनी",
        pending: "लंबित",
        loading: "लोड हो रहा है...",
        error: "त्रुटि",
        success: "सफलता",
        cancel: "रद्द करें",
        confirm: "पुष्टि करें",
        save: "सहेजें",
        delete: "हटाएं",
        edit: "संपादित करें",
        view: "देखें",
        search: "खोजें",
        listening: "सुन रहा है...",
        speakNow: "अभी बोलें",
        processing: "प्रसंस्करण...",
        askQuestion: "अनुपालन के बारे में पूछें...",
        welcomeMessage: "नमस्ते! मैं आपका AI अनुपालन सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?",
    },
    ta: {
        dashboard: "டாஷ்போர்டு",
        profile: "சுயவிவரம்",
        settings: "அமைப்புகள்",
        help: "உதவி",
        notifications: "அறிவிப்புகள்",
        logout: "வெளியேறு",
        complianceRate: "இணக்க விகிதம்",
        totalChecks: "மொத்த சோதனைகள்",
        violations: "மீறல்கள்",
        warnings: "எச்சரிக்கைகள்",
        startAudit: "தணிக்கை தொடங்கு",
        uploadData: "தரவை பதிவேற்று",
        runAnalysis: "பகுப்பாய்வு இயக்கு",
        downloadReport: "அறிக்கை பதிவிறக்கு",
        compliant: "இணக்கமான",
        violation: "மீறல்",
        warning: "எச்சரிக்கை",
        pending: "நிலுவையில்",
        loading: "ஏற்றுகிறது...",
        error: "பிழை",
        success: "வெற்றி",
        cancel: "ரத்து",
        confirm: "உறுதிப்படுத்து",
        save: "சேமி",
        delete: "நீக்கு",
        edit: "திருத்து",
        view: "பார்",
        search: "தேடு",
        listening: "கேட்கிறது...",
        speakNow: "இப்போது பேசு",
        processing: "செயலாக்குகிறது...",
        askQuestion: "இணக்கம் பற்றி கேளுங்கள்...",
        welcomeMessage: "வணக்கம்! நான் உங்கள் AI இணக்க உதவியாளர். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
    },
    te: {
        dashboard: "డాష్‌బోర్డ్",
        profile: "ప్రొఫైల్",
        settings: "సెట్టింగ్‌లు",
        help: "సహాయం",
        notifications: "నోటిఫికేషన్లు",
        logout: "లాగ్అవుట్",
        complianceRate: "సమ్మతి రేటు",
        totalChecks: "మొత్తం తనిఖీలు",
        violations: "ఉల్లంఘనలు",
        warnings: "హెచ్చరికలు",
        startAudit: "ఆడిట్ ప్రారంభించు",
        uploadData: "డేటా అప్‌లోడ్",
        runAnalysis: "విశ్లేషణ",
        downloadReport: "రిపోర్ట్ డౌన్‌లోడ్",
        compliant: "సమ్మతి",
        violation: "ఉల్లంఘన",
        warning: "హెచ్చరిక",
        pending: "పెండింగ్",
        loading: "లోడ్ అవుతోంది...",
        error: "లోపం",
        success: "విజయం",
        cancel: "రద్దు",
        confirm: "నిర్ధారించు",
        save: "సేవ్",
        delete: "తొలగించు",
        edit: "ఎడిట్",
        view: "చూడు",
        search: "శోధన",
        listening: "వింటోంది...",
        speakNow: "ఇప్పుడు మాట్లాడండి",
        processing: "ప్రాసెసింగ్...",
        askQuestion: "సమ్మతి గురించి అడగండి...",
        welcomeMessage: "హలో! నేను మీ AI సమ్మతి సహాయకుడిని. ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?",
    },
    bn: {
        dashboard: "ড্যাশবোর্ড",
        profile: "প্রোফাইল",
        settings: "সেটিংস",
        help: "সাহায্য",
        notifications: "বিজ্ঞপ্তি",
        logout: "লগআউট",
        complianceRate: "সম্মতি হার",
        totalChecks: "মোট চেক",
        violations: "লঙ্ঘন",
        warnings: "সতর্কতা",
        startAudit: "অডিট শুরু",
        uploadData: "ডেটা আপলোড",
        runAnalysis: "বিশ্লেষণ চালান",
        downloadReport: "রিপোর্ট ডাউনলোড",
        compliant: "সম্মত",
        violation: "লঙ্ঘন",
        warning: "সতর্কতা",
        pending: "মুলতুবি",
        loading: "লোড হচ্ছে...",
        error: "ত্রুটি",
        success: "সফল",
        cancel: "বাতিল",
        confirm: "নিশ্চিত",
        save: "সংরক্ষণ",
        delete: "মুছুন",
        edit: "সম্পাদনা",
        view: "দেখুন",
        search: "অনুসন্ধান",
        listening: "শুনছে...",
        speakNow: "এখন বলুন",
        processing: "প্রক্রিয়াকরণ...",
        askQuestion: "সম্মতি সম্পর্কে জিজ্ঞাসা করুন...",
        welcomeMessage: "হ্যালো! আমি আপনার AI সম্মতি সহায়ক। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
    },
};

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: keyof Translations) => string;
    availableLanguages: { code: Language; name: string; nativeName: string }[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const availableLanguages: { code: Language; name: string; nativeName: string }[] = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "hi", name: "Hindi", nativeName: "हिंदी" },
    { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
    { code: "te", name: "Telugu", nativeName: "తెలుగు" },
    { code: "bn", name: "Bengali", nativeName: "বাংলা" },
];

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("guardly-language");
            if (saved && saved in translations) {
                return saved as Language;
            }
        }
        return "en";
    });

    const handleSetLanguage = (lang: Language) => {
        setLanguage(lang);
        if (typeof window !== "undefined") {
            localStorage.setItem("guardly-language", lang);
        }
    };

    const t = (key: keyof Translations): string => {
        return translations[language][key] || translations.en[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, availableLanguages }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
