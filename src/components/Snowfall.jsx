import { useEffect, useRef, useState } from 'react';

const Snowfall = ({ enabled, zIndex = 1 }) => {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const snowflakesRef = useRef([]);
  const [isClient, setIsClient] = useState(false);

  // Ensure client-side only
  useEffect(() => {
    setIsClient(true);
  }, []);

  // All snowfall logic wrapped in useEffect
  useEffect(() => {
    // Early return if not client-side
    if (typeof window === 'undefined' || !isClient) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Check for prefers-reduced-motion
    let prefersReducedMotion = false;
    try {
      prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      // Fallback if matchMedia not supported
      console.warn('matchMedia not supported');
    }
    
    // Set canvas size function
    const resizeCanvas = () => {
      if (typeof window === 'undefined' || !canvas) return;
      canvas.width = window.innerWidth || 1920;
      canvas.height = window.innerHeight || 1080;
    };
    
    // Initial resize
    resizeCanvas();
    
    // Add resize listener
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', resizeCanvas);
    }

    // Early return if disabled or prefers reduced motion
    if (!enabled || prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return () => {
        if (typeof window !== 'undefined') {
          window.removeEventListener('resize', resizeCanvas);
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
      };
    }

    // Snowflake class - all logic inside useEffect
    class Snowflake {
      constructor() {
        this.x = Math.random() * (canvas.width || 1920);
        this.y = Math.random() * (canvas.height || 1080);
        this.size = Math.random() * 2 + 1;
        this.speedY = Math.random() * 0.5 + 0.3;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.wobble = Math.random() * 0.02;
        this.wobbleX = Math.random() * Math.PI * 2;
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.wobbleX) * this.wobble;
        this.wobbleX += 0.01;

        // Reset if off screen
        if (this.y > canvas.height) {
          this.y = -5;
          this.x = Math.random() * canvas.width;
        }
        if (this.x > canvas.width) {
          this.x = 0;
        } else if (this.x < 0) {
          this.x = canvas.width;
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 0, 0, ${this.opacity * 0.15})`;
        ctx.fill();
      }
    }

    // Initialize snowflakes
    const snowflakeCount = Math.floor(((canvas.width || 1920) * (canvas.height || 1080)) / 8000);
    snowflakesRef.current = Array.from({ length: snowflakeCount }, () => new Snowflake());

    // Animation loop
    const animate = () => {
      if (!enabled || !canvas || !ctx) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        return;
      }
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      snowflakesRef.current.forEach(snowflake => {
        snowflake.update();
        snowflake.draw();
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Start animation
    animate();

    // Cleanup function
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', resizeCanvas);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      // Clear canvas on cleanup
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [enabled, isClient]);

  // Always render canvas (for proper hydration)
  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: zIndex || 1 }}
      aria-hidden="true"
    />
  );
};

export default Snowfall;

