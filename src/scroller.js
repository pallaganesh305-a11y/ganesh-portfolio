export class StoryScroller {
  constructor(globeInstance) {
    this.globe = globeInstance;
    this.triggers = document.querySelectorAll('.story-trigger');
    this.isActive = true;
    
    if (!this.triggers.length || !this.globe) return;
    
    this.init();
  }
  
  init() {
    // Coordinate mapping for storytelling focuses
    const locationCoords = {
      bangalore: { lat: 12.9716, lng: 77.5946 },
      usa: { lat: 37.7749, lng: -122.4194 },
      global: { lat: 25, lng: 0 } // Centered
    };
    
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.6 // Element is mostly visible
    };
    
    this.observer = new IntersectionObserver((entries) => {
      if (!this.isActive) return;
      
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const locationKey = entry.target.getAttribute('data-location');
          const zoomLevel = parseFloat(entry.target.getAttribute('data-zoom')) || 18;
          
          const coords = locationCoords[locationKey];
          if (coords) {
            // Animate card focus
            entry.target.querySelector('.story-card').classList.add('glow');
            
            // Focus Three.js Globe
            this.globe.rotateToCoordinates(coords.lat, coords.lng, zoomLevel);
          }
        } else {
          entry.target.querySelector('.story-card').classList.remove('glow');
        }
      });
    }, observerOptions);
    
    this.triggers.forEach(trigger => this.observer.observe(trigger));
  }
  
  disable() {
    this.isActive = false;
  }
  
  enable() {
    this.isActive = true;
  }
}
