import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface Firework {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  exploded: boolean;
}

export const Fireworks: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtxRef.current = new AudioContextClass();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const resizeHandler = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', resizeHandler);

    let fireworks: Firework[] = [];
    let particles: Particle[] = [];
    let animationFrameId: number;

    // Sound effects helpers
    const resumeAudioContext = () => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    };

    const playLaunchSound = () => {
      const audioCtx = audioCtxRef.current;
      if (!audioCtx) return;
      resumeAudioContext();

      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(600, t + 1);

      gain.gain.setValueAtTime(0.05, t); // Quiet launch
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

      osc.start(t);
      osc.stop(t + 0.8);
    };

    const playExplosionSound = () => {
      const audioCtx = audioCtxRef.current;
      if (!audioCtx) return;
      resumeAudioContext();

      const t = audioCtx.currentTime;
      
      // White noise buffer for explosion
      const bufferSize = audioCtx.sampleRate * 0.5; // 0.5 sec
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      // Lowpass filter for "thud"
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;

      // Envelope
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      
      noise.start(t);
      noise.stop(t + 0.4);
    };

    const createFirework = () => {
      const x = Math.random() * width * 0.8 + width * 0.1; // Keep within 10-90% width
      const y = height;
      
      const speed = Math.random() * 3 + 12; // Initial upward speed
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5; // Slight angle variance
      
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      
      const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#ffffff'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      fireworks.push({ x, y, vx, vy, color, exploded: false });
      
      // 50% chance to play launch sound to avoid too much noise
      if (Math.random() > 0.5) {
        playLaunchSound();
      }
    };

    const createExplosion = (x: number, y: number, color: string) => {
      playExplosionSound();

      const particleCount = 50;
      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
        });
      }
    };

    const loop = () => {
      // Clear with trail effect
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      // Randomly spawn new fireworks
      if (Math.random() < 0.05) {
        createFirework();
      }

      // Update and draw fireworks
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        
        fw.vy += 0.2; // Gravity
        fw.x += fw.vx;
        fw.y += fw.vy;

        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
        ctx.fill();

        // Explode condition: near peak (velocity becomes positive)
        if (fw.vy >= 0) {
          createExplosion(fw.x, fw.y, fw.color);
          fireworks.splice(i, 1);
        }
      }

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        
        p.vy += 0.1; // Gravity
        p.vx *= 0.99; // Air resistance
        p.vy *= 0.99;
        
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.015;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener('resize', resizeHandler);
      cancelAnimationFrame(animationFrameId);
      audioCtxRef.current?.close();
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />;
};