import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, MicOff, Volume2, VolumeX, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useComplianceChat } from "@/hooks/useComplianceChat";
import { useToast } from "@/hooks/use-toast";

export function VoiceAssistant() {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [response, setResponse] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

    const { sendMessage, isLoading } = useComplianceChat();
    const { toast } = useToast();

    // Initialize speech recognition
    useEffect(() => {
        if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = "en-IN";

            recognitionRef.current.onresult = (event) => {
                const current = event.results[event.results.length - 1];
                const text = current[0].transcript;
                setTranscript(text);

                if (current.isFinal) {
                    handleVoiceQuery(text);
                }
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech recognition error:", event.error);
                setIsListening(false);
                if (event.error === "not-allowed") {
                    toast({
                        title: "Microphone access denied",
                        description: "Please allow microphone access to use voice commands.",
                        variant: "destructive",
                    });
                }
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, [toast]);

    const handleVoiceQuery = async (query: string) => {
        if (!query.trim()) return;

        setIsProcessing(true);
        try {
            const aiResponse = await sendMessage(query);
            setResponse(aiResponse);

            // Speak the response if not muted
            if (!isMuted) {
                speakResponse(aiResponse);
            }
        } catch (error) {
            console.error("Voice query error:", error);
            setResponse("Sorry, I couldn't process your request. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    const speakResponse = (text: string) => {
        if (!window.speechSynthesis) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = "en-IN";

        // Try to find a natural-sounding voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(
            (v) => v.lang.includes("en") && (v.name.includes("Google") || v.name.includes("Microsoft"))
        );
        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        synthesisRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    };

    const toggleListening = useCallback(() => {
        if (!recognitionRef.current) {
            toast({
                title: "Not supported",
                description: "Voice recognition is not supported in your browser.",
                variant: "destructive",
            });
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setTranscript("");
            setResponse("");
            recognitionRef.current.start();
            setIsListening(true);
        }
    }, [isListening, toast]);

    const stopSpeaking = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }
    };

    return (
        <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
            <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                    {/* Voice Button */}
                    <div className="relative mb-4">
                        <Button
                            onClick={toggleListening}
                            disabled={isProcessing || isLoading}
                            size="lg"
                            className={`h-20 w-20 rounded-full transition-all ${isListening
                                    ? "bg-red-500 hover:bg-red-600 animate-pulse"
                                    : "bg-primary hover:bg-primary/90"
                                }`}
                        >
                            {isProcessing || isLoading ? (
                                <Loader2 className="h-8 w-8 animate-spin" />
                            ) : isListening ? (
                                <MicOff className="h-8 w-8" />
                            ) : (
                                <Mic className="h-8 w-8" />
                            )}
                        </Button>

                        {/* Listening animation rings */}
                        {isListening && (
                            <>
                                <div className="absolute inset-0 rounded-full border-4 border-red-400/50 animate-ping" />
                                <div className="absolute inset-0 rounded-full border-2 border-red-300/30 animate-ping" style={{ animationDelay: "0.2s" }} />
                            </>
                        )}
                    </div>

                    {/* Status Text */}
                    <div className="mb-4">
                        {isListening ? (
                            <Badge variant="destructive" className="gap-1">
                                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                                Listening...
                            </Badge>
                        ) : isProcessing || isLoading ? (
                            <Badge variant="secondary" className="gap-1">
                                <Sparkles className="h-3 w-3" />
                                Processing...
                            </Badge>
                        ) : (
                            <Badge variant="outline">
                                Click to speak
                            </Badge>
                        )}
                    </div>

                    {/* Transcript */}
                    {transcript && (
                        <div className="mb-4 p-3 bg-muted rounded-lg w-full">
                            <p className="text-xs text-muted-foreground mb-1">You said:</p>
                            <p className="text-sm font-medium">"{transcript}"</p>
                        </div>
                    )}

                    {/* Response */}
                    {response && (
                        <div className="mb-4 p-3 bg-primary/10 rounded-lg w-full">
                            <div className="flex items-center justify-between mb-1">
                                <p className="text-xs text-muted-foreground">AI Response:</p>
                                <div className="flex gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => setIsMuted(!isMuted)}
                                    >
                                        {isMuted ? (
                                            <VolumeX className="h-3 w-3" />
                                        ) : (
                                            <Volume2 className="h-3 w-3" />
                                        )}
                                    </Button>
                                    {isSpeaking && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={stopSpeaking}
                                        >
                                            <MicOff className="h-3 w-3" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <p className="text-sm">{response.slice(0, 300)}{response.length > 300 ? "..." : ""}</p>
                        </div>
                    )}

                    {/* Voice Commands Hint */}
                    <div className="text-xs text-muted-foreground mt-2">
                        Try: "What is GST compliance?" or "Explain TDS rules"
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Add type declarations for Web Speech API
declare global {
    interface Window {
        SpeechRecognition: typeof SpeechRecognition;
        webkitSpeechRecognition: typeof SpeechRecognition;
    }
}
