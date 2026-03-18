import React, { useEffect, useRef } from 'react';

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Theme Colors: Cyberpunk Chrome / Ocean Tech
    // Using RGBA strings for easy opacity manipulation
    const colors = [
      '96, 165, 250', // blue-400 (#60a5fa)
      '34, 211, 238', // cyan-400 (#22d3ee)
      '167, 139, 250' // purple-400 (#a78bfa)
    ];

    // Responsive particle count
    let particleCount = window.innerWidth < 768 ? 40 : 100;
    let particles = [];
    
    // Mouse interaction state
    let mouse = { x: null, y: null, radius: 150 };

    // Resize handler
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particleCount = window.innerWidth < 768 ? 40 : 100;
      initParticles();
    };

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 4 + 2; // 2px to 6px
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        
        // Slow drifting velocities
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        
        // Select random color
        const colorStr = colors[Math.floor(Math.random() * colors.length)];
        this.baseOpacity = Math.random() * 0.5 + 0.1; // 0.1 to 0.6
        this.color = `rgba(${colorStr}, ${this.baseOpacity})`;
        
        // Physics for clustering
        this.targetX = this.x;
        this.targetY = this.y;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        
        // Soft glow effect based on size
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = this.color;
        
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      update() {
        // Natural drifting
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around screen edges smoothly
        if (this.x > canvas.width + 10) this.x = -10;
        if (this.x < -10) this.x = canvas.width + 10;
        if (this.y > canvas.height + 10) this.y = -10;
        if (this.y < -10) this.y = canvas.height + 10;

        // Mouse interaction (soft repulsion/parallax)
        if (mouse.x != null && mouse.y != null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < mouse.radius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouse.radius - distance) / mouse.radius;
            
            // Soft push away
            this.x -= forceDirectionX * force * 1.5;
            this.y -= forceDirectionY * force * 1.5;
          }
        }

        this.draw();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    // Draw connection lines for "clustering / intelligent system" feel
    const connectParticles = () => {
      let opacityValue = 1;
      for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
          let distance = 
            ((particles[a].x - particles[b].x) * (particles[a].x - particles[b].x)) + 
            ((particles[a].y - particles[b].y) * (particles[a].y - particles[b].y));
          
          // If close enough, draw a soft web line
          if (distance < (canvas.width / 10) * (canvas.height / 10)) {
            opacityValue = 1 - (distance / 12000);
            if (opacityValue > 0) {
              ctx.strokeStyle = `rgba(34, 211, 238, ${opacityValue * 0.15})`; // extremely faint cyan connection
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(particles[a].x, particles[a].y);
              ctx.lineTo(particles[b].x, particles[b].y);
              ctx.stroke();
            }
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
      }
      
      connectParticles();
      animationFrameId = requestAnimationFrame(animate);
    };

    // Event Listeners
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });
    window.addEventListener('mouseout', () => {
      mouse.x = undefined;
      mouse.y = undefined;
    });

    // Initialize
    resizeCanvas();
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', null);
      window.removeEventListener('mouseout', null);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
        background: 'linear-gradient(to bottom right, #0f172a, #020617)'
      }}
    />
  );
};

export default ParticleBackground;
