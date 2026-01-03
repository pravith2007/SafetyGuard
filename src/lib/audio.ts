// Audio utilities for siren and ringtone sounds using Web Audio API

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

// Generate siren sound using Web Audio API
export function playSirenSound(duration: number = 3000): void {
  try {
    const ctx = getAudioContext();
    const playSirenCycle = (startTime: number) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(800, startTime);
      osc1.frequency.exponentialRampToValueAtTime(1200, startTime + 0.25);
      osc1.frequency.exponentialRampToValueAtTime(800, startTime + 0.5);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1000, startTime);
      osc2.frequency.exponentialRampToValueAtTime(1400, startTime + 0.25);
      osc2.frequency.exponentialRampToValueAtTime(1000, startTime + 0.5);

      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.15, startTime + 0.5);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + 0.5);
      osc2.stop(startTime + 0.5);
    };

    const cycles = Math.ceil(duration / 500);
    for (let i = 0; i < cycles; i++) {
      playSirenCycle(ctx.currentTime + i * 0.5);
    }
  } catch (error) {
    console.error('Error playing siren sound:', error);
  }
}

// Generate phone ringtone using Web Audio API
export function playRingtone(): () => void {
  try {
    const ctx = getAudioContext();
    let isPlaying = true;
    let intervalId: NodeJS.Timeout | null = null;

    const playRing = () => {
      if (!isPlaying) return;

      const oscillator1 = ctx.createOscillator();
      const oscillator2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Classic phone ringtone pattern
      oscillator1.type = 'sine';
      oscillator1.frequency.value = 440;
      oscillator2.type = 'sine';
      oscillator2.frequency.value = 480;

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.2, ctx.currentTime + 0.4);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);

      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator1.start(ctx.currentTime);
      oscillator2.start(ctx.currentTime);
      oscillator1.stop(ctx.currentTime + 0.5);
      oscillator2.stop(ctx.currentTime + 0.5);
    };

    // Play ring pattern: 0.5s on, 0.5s off, 0.5s on, 2s off (repeats)
    playRing();
    setTimeout(() => {
      if (isPlaying) playRing();
    }, 1000);

    intervalId = setInterval(() => {
      if (isPlaying) {
        playRing();
        setTimeout(() => {
          if (isPlaying) playRing();
        }, 500);
      }
    }, 3000);

    // Return stop function
    return () => {
      isPlaying = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  } catch (error) {
    console.error('Error playing ringtone:', error);
    return () => {};
  }
}

