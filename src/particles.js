export class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.blobs = [];
    this.mouse = { x: null, y: null, radius: 180 };
    this.isActive = true;
    
    // Core parameters for standard operation (extremely subtle)
    this.config = {
      maxParticles: 25,
      particleSpeed: 0.2, // slow drift
      connectionDistance: 120,
      baseColor: '#02040A' // Premium deep navy-black
    };
    
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    window.addEventListener('mouseout', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }
  
  init() {
    this.resize();
    
    // Create soft slow radial gradient light blobs
    this.blobs = [
      {
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: 650,
        color: 'rgba(59, 130, 246, 0.04)' // Soft Electric Blue
      },
      {
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: 750,
        color: 'rgba(124, 58, 237, 0.03)' // Soft Deep Violet
      },
      {
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        radius: 550,
        color: 'rgba(6, 182, 212, 0.03)' // Soft Cyan
      }
    ];
    
    // Create sparse, technical nodes
    this.particles = [];
    for (let i = 0; i < this.config.maxParticles; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * this.config.particleSpeed,
        vy: (Math.random() - 0.5) * this.config.particleSpeed,
        radius: Math.random() * 1.5 + 0.8,
        alpha: Math.random() * 0.3 + 0.1
      });
    }
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  pause() {
    this.isActive = false;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
  
  resume() {
    if (!this.isActive) {
      this.isActive = true;
      this.animate();
    }
  }
  
  animate() {
    if (!this.isActive) return;
    
    // Clear and draw solid dark background
    this.ctx.fillStyle = this.config.baseColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // 1. Draw slow-moving ambient light blobs
    this.blobs.forEach(blob => {
      // Update position
      blob.x += blob.vx;
      blob.y += blob.vy;
      
      // Bounce boundaries
      if (blob.x < 0 || blob.x > this.canvas.width) blob.vx *= -1;
      if (blob.y < 0 || blob.y > this.canvas.height) blob.vy *= -1;
      
      // Draw radial gradient
      const grad = this.ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius);
      grad.addColorStop(0, blob.color);
      grad.addColorStop(1, 'rgba(2, 4, 10, 0)');
      
      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    });
    
    // 2. Draw mathematical grid dots/crosses (high precision aesthetic)
    const gridSpacing = 120;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
    this.ctx.lineWidth = 1;
    for (let x = gridSpacing; x < this.canvas.width; x += gridSpacing) {
      for (let y = gridSpacing; y < this.canvas.height; y += gridSpacing) {
        this.ctx.beginPath();
        this.ctx.moveTo(x - 3, y);
        this.ctx.lineTo(x + 3, y);
        this.ctx.moveTo(x, y - 3);
        this.ctx.lineTo(x, y + 3);
        this.ctx.stroke();
      }
    }
    
    // 3. Update and draw sparse data nodes
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      
      p.x += p.vx * (this.config.particleSpeed / 0.2); // Scale with easter egg speed if overridden
      p.y += p.vy * (this.config.particleSpeed / 0.2);
      
      // Bounces
      if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;
      
      // Gentle mouse interaction
      if (this.mouse.x !== null && this.mouse.y !== null) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < this.mouse.radius) {
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          const angle = Math.atan2(dy, dx);
          p.x += Math.cos(angle) * force * 1.2;
          p.y += Math.sin(angle) * force * 1.2;
        }
      }
      
      // Draw node point (clean white-blue data points)
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(249, 250, 251, ${p.alpha})`; // Scientific White
      this.ctx.fill();
      
      // Draw faint connections
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < this.config.connectionDistance) {
          const alpha = ((this.config.connectionDistance - dist) / this.config.connectionDistance) * 0.04;
          
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          
          // Faint, clean white-blue gradient connections
          const grad = this.ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
          grad.addColorStop(0, `rgba(59, 130, 246, ${alpha})`); // electric blue
          grad.addColorStop(1, `rgba(124, 58, 237, ${alpha})`); // deep violet
          
          this.ctx.strokeStyle = grad;
          this.ctx.lineWidth = 0.8;
          this.ctx.stroke();
        }
      }
    }
    
    requestAnimationFrame(() => this.animate());
  }
}
