import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause } from 'lucide-react';

interface AudioRecorderProps {
  onRecordingComplete?: (audioBlob: Blob) => void;
}

export default function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioURL, setAudioURL] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
        onRecordingComplete?.(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const togglePause = () => {
    if (mediaRecorderRef.current) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        timerRef.current = setInterval(() => {
          setDuration((prev) => prev + 1);
        }, 1000);
      } else {
        mediaRecorderRef.current.pause();
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      }
      setIsPaused(!isPaused);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-white/10">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <h3 className="text-white font-semibold text-base sm:text-lg">Audio Evidence</h3>
        {isRecording && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white font-mono text-sm sm:text-base">{formatDuration(duration)}</span>
          </div>
        )}
      </div>

      <div className="space-y-3 sm:space-y-4">
        {!isRecording && !audioURL && (
          <button
            onClick={startRecording}
            className="w-full p-3 sm:p-4 bg-gradient-to-r from-red-500 to-purple-600 rounded-xl text-white font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2 touch-manipulation active:scale-95 text-sm sm:text-base"
          >
            <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
            Start Recording
          </button>
        )}

        {isRecording && (
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={togglePause}
              className="flex-1 p-3 sm:p-4 bg-white/10 rounded-xl text-white font-semibold hover:bg-white/20 transition-all flex items-center justify-center gap-2 touch-manipulation active:scale-95 text-sm sm:text-base"
            >
              {isPaused ? <Play className="w-4 h-4 sm:w-5 sm:h-5" /> : <Pause className="w-4 h-4 sm:w-5 sm:h-5" />}
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={stopRecording}
              className="flex-1 p-3 sm:p-4 bg-red-500 rounded-xl text-white font-semibold hover:bg-red-600 transition-all flex items-center justify-center gap-2 touch-manipulation active:scale-95 text-sm sm:text-base"
            >
              <Square className="w-4 h-4 sm:w-5 sm:h-5" />
              Stop
            </button>
          </div>
        )}

        {audioURL && (
          <div className="space-y-2 sm:space-y-3">
            <audio src={audioURL} controls className="w-full" />
            <button
              onClick={() => {
                setAudioURL('');
                setDuration(0);
              }}
              className="w-full p-2.5 sm:p-3 bg-white/10 rounded-xl text-white font-semibold hover:bg-white/20 transition-all touch-manipulation active:scale-95 text-sm sm:text-base"
            >
              Record Again
            </button>
          </div>
        )}

        <p className="text-gray-400 text-xs text-center">
          Recording captures surrounding audio for evidence purposes
        </p>
      </div>
    </div>
  );
}
