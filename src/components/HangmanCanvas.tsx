'use client';

import { useEffect, useRef } from 'react';

interface HangmanCanvasProps {
  attemptsLeft: number;
  maxAttempts: number;
}

export default function HangmanCanvas({ attemptsLeft, maxAttempts }: HangmanCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const wrongGuesses = maxAttempts - attemptsLeft;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with dark background
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Pixel art style settings
    ctx.imageSmoothingEnabled = false;
    
    // Neon cyan for gallows
    const neonCyan = '#00ffff';
    const neonPink = '#ff00ff';
    const neonGreen = '#39ff14';
    const neonRed = '#ff0040';

    // Draw function for pixel-style lines
    const drawPixelLine = (x1: number, y1: number, x2: number, y2: number, color: string, glow: boolean = true) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'square';
      
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    // Draw pixel circle
    const drawPixelCircle = (x: number, y: number, radius: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    // Draw gallows base (always visible) - pixel style
    drawPixelLine(20, 230, 180, 230, neonCyan);

    // Parts to draw based on wrong guesses
    const drawParts = [
      // 1. Vertical pole
      () => drawPixelLine(60, 230, 60, 20, neonCyan),
      // 2. Horizontal beam
      () => drawPixelLine(60, 20, 150, 20, neonCyan),
      // 3. Rope
      () => drawPixelLine(150, 20, 150, 50, neonPink),
      // 4. Head
      () => drawPixelCircle(150, 70, 20, neonPink),
      // 5. Body
      () => drawPixelLine(150, 90, 150, 150, neonPink),
      // 6. Left arm
      () => drawPixelLine(150, 100, 120, 130, neonPink),
      // 7. Right arm
      () => drawPixelLine(150, 100, 180, 130, neonPink),
      // 8. Left leg
      () => drawPixelLine(150, 150, 120, 200, neonPink),
      // 9. Right leg
      () => drawPixelLine(150, 150, 180, 200, neonPink),
      // 10. Dead face
      () => {
        // X eyes in red
        ctx.strokeStyle = neonRed;
        ctx.lineWidth = 3;
        ctx.shadowColor = neonRed;
        ctx.shadowBlur = 10;
        
        // Left X eye
        ctx.beginPath();
        ctx.moveTo(140, 65);
        ctx.lineTo(148, 73);
        ctx.moveTo(148, 65);
        ctx.lineTo(140, 73);
        ctx.stroke();
        
        // Right X eye
        ctx.beginPath();
        ctx.moveTo(152, 65);
        ctx.lineTo(160, 73);
        ctx.moveTo(160, 65);
        ctx.lineTo(152, 73);
        ctx.stroke();
        
        // Sad mouth
        ctx.beginPath();
        ctx.arc(150, 82, 8, 0.2 * Math.PI, 0.8 * Math.PI, true);
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
    ];

    // Scale the drawing based on max attempts
    const partsPerWrong = drawParts.length / maxAttempts;
    
    for (let i = 0; i < wrongGuesses; i++) {
      const startIndex = Math.floor(i * partsPerWrong);
      const endIndex = Math.floor((i + 1) * partsPerWrong);
      
      for (let j = startIndex; j < endIndex && j < drawParts.length; j++) {
        drawParts[j]();
      }
    }

    // Add flickering grid effect
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

  }, [wrongGuesses, maxAttempts]);

  return (
    <div className="flex justify-center">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={200}
          height={250}
          className="rounded-lg neon-border"
          style={{
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.3), inset 0 0 20px rgba(0, 255, 255, 0.1)',
          }}
        />
        {/* CRT scan line effect overlay */}
        <div 
          className="absolute inset-0 pointer-events-none rounded-lg"
          style={{
            background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 1px, transparent 1px, transparent 2px)',
          }}
        />
      </div>
    </div>
  );
}
