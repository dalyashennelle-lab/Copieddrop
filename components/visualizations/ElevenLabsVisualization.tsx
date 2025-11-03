import React, { useEffect, useRef } from 'react';

export const ElevenLabsVisualization: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;

        const resolveColor = (cssVar: string, fallback: string) => {
            try {
                const computed = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
                return computed || fallback;
            } catch (e) {
                return fallback;
            }
        };

        const setup = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        setup();

        const animate = (time: number) => {
            const width = canvas.width;
            const height = canvas.height;
            const centerY = height / 2;

            ctx.clearRect(0, 0, width, height);

            // Resolve CSS variables to concrete colors before passing to canvas
            const accent2 = resolveColor('--theme-accent2', '#06b6d4');
            const accent1 = resolveColor('--theme-accent1', '#8b5cf6');

            const gradient = ctx.createLinearGradient(0, 0, width, 0);
            let gradientOk = true;
            try {
                gradient.addColorStop(0, accent2);
                gradient.addColorStop(0.5, '#ec4899');
                gradient.addColorStop(1, accent1);
            } catch (err) {
                // If addColorStop fails for any reason, fallback to a simple solid stroke
                gradientOk = false;
                ctx.strokeStyle = '#ec4899';
            }

            const stability = 0.5 + Math.sin(time * 0.0001) * 0.4;
            const energy = 0.6 + Math.cos(time * 0.0002) * 0.4;

            for (let j = 1; j <= 5; j++) {
                ctx.beginPath();
                ctx.lineWidth = j === 1 ? 2.5 : 1.5;
                // Use gradient when available, otherwise keep fallback color
                if (gradientOk) ctx.strokeStyle = gradient as unknown as CanvasGradient;
                ctx.globalAlpha = j === 1 ? 1 : 0.3;

                for (let i = 0; i < width; i++) {
                    const frequency = (5 + (1 - stability) * 10) / (j * 1.5);
                    const amplitude = (10 + energy * (height / 4)) / j;
                    const phase = i / (200 / frequency);
                    const noise = Math.sin(i * 0.005 * j + time * 0.001) * ((1 - stability) * 20);
                    const y = centerY + Math.sin(phase + time * 0.002 * j) * amplitude + noise;

                    if (i === 0) {
                        ctx.moveTo(i, y);
                    } else {
                        ctx.lineTo(i, y);
                    }
                }
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            animationFrameId = requestAnimationFrame(animate);
        };

        animationFrameId = requestAnimationFrame(animate);
        window.addEventListener('resize', setup);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', setup);
        };
    }, []);

    return (
        <div className="elevenlabs-visualization-root w-full h-full">
            <canvas ref={canvasRef} className="elevenlabs-canvas w-full h-full" />
        </div>
    );
};

export default ElevenLabsVisualization;
