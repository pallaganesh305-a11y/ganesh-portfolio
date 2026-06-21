import * as THREE from 'three';

export class PortfolioGlobe {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.globe = null;
    this.pins = [];
    this.arcs = [];
    this.isActive = true;
    this.targetRotationY = 0;
    this.targetRotationX = 0;
    
    this.mouse = { x: 0, y: 0 };
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    
    this.coordinates = {
      bangalore: { lat: 12.9716, lng: 77.5946, label: "Bangalore, India (GITAM)" },
      usa: { lat: 37.7749, lng: -122.4194, label: "San Francisco, USA (Virtual Simulation)" },
      london: { lat: 51.5074, lng: -0.1278, label: "London, UK (Global Work)" },
      tokyo: { lat: 35.6762, lng: 139.6503, label: "Tokyo, Japan" }
    };
    
    this.init();
    this.animate();
    this.setupInteractions();
  }
  
  init() {
    const width = this.container.clientWidth || 400;
    const height = this.container.clientHeight || 400;
    
    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.z = 18;
    
    // Renderer
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);
    
    // Ambient & Point Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x3B82F6, 1.5, 100);
    pointLight.position.set(10, 10, 10);
    this.scene.add(pointLight);
    
    // Create Globe Group
    this.globeGroup = new THREE.Group();
    this.scene.add(this.globeGroup);
    
    // Outer gridded wireframe sphere
    const globeRadius = 5;
    const geometry = new THREE.SphereGeometry(globeRadius, 32, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0x3B82F6,
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });
    this.globe = new THREE.Mesh(geometry, material);
    this.globeGroup.add(this.globe);
    
    // Inner Solid Sphere representing dark Earth core
    const coreGeometry = new THREE.SphereGeometry(globeRadius - 0.05, 32, 32);
    const coreMaterial = new THREE.MeshPhongMaterial({
      color: 0x02040A,
      shininess: 20,
      transparent: true,
      opacity: 0.85
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    this.globeGroup.add(core);
    
    // Add Latitude/Longitude outline rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x06B6D4, transparent: true, opacity: 0.25 });
    const ringGeo = new THREE.RingGeometry(globeRadius + 0.01, globeRadius + 0.03, 64);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    this.globeGroup.add(ring);
    
    // Add Pins & Curved Arcs
    this.addPinsAndArcs(globeRadius);
  }
  
  latLngToVector3(lat, lng, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    
    const x = -(radius * Math.sin(phi) * Math.sin(theta));
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);
    
    return new THREE.Vector3(x, y, z);
  }
  
  addPinsAndArcs(radius) {
    const pinGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const mainPinMat = new THREE.MeshBasicMaterial({ color: 0x3B82F6 });
    const otherPinMat = new THREE.MeshBasicMaterial({ color: 0x06B6D4 });
    
    const bangaloreVec = this.latLngToVector3(
      this.coordinates.bangalore.lat,
      this.coordinates.bangalore.lng,
      radius
    );
    
    // Bangalore Pin
    const mainPin = new THREE.Mesh(pinGeo, mainPinMat);
    mainPin.position.copy(bangaloreVec);
    this.globeGroup.add(mainPin);
    this.pins.push(mainPin);
    
    // Other Hubs and Arcs connecting to Bangalore
    const destinations = ['usa', 'london', 'tokyo'];
    destinations.forEach((destKey) => {
      const destCoords = this.coordinates[destKey];
      const destVec = this.latLngToVector3(destCoords.lat, destCoords.lng, radius);
      
      // Destination Pin
      const pin = new THREE.Mesh(pinGeo, otherPinMat);
      pin.position.copy(destVec);
      this.globeGroup.add(pin);
      this.pins.push(pin);
      
      // Arc connecting Bangalore and Destination
      this.createConnectionArc(bangaloreVec, destVec);
    });
  }
  
  createConnectionArc(start, end) {
    const points = [];
    const numPoints = 30;
    
    // Determine height of arc
    const startVec = start.clone();
    const endVec = end.clone();
    const midPoint = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
    const dist = startVec.distanceTo(endVec);
    
    // Normal vector pointing outwards from Earth center
    const normal = midPoint.clone().normalize();
    const arcHeight = dist * 0.45;
    midPoint.addScaledVector(normal, arcHeight);
    
    const curve = new THREE.QuadraticBezierCurve3(startVec, midPoint, endVec);
    const curvePoints = curve.getPoints(numPoints);
    
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x3B82F6,
      transparent: true,
      opacity: 0.65
    });
    
    const line = new THREE.Line(arcGeo, arcMat);
    this.globeGroup.add(line);
    this.arcs.push(line);
  }
  
  setupInteractions() {
    const onPointerDown = (e) => {
      this.isDragging = true;
      this.previousMousePosition = {
        x: e.clientX || (e.touches && e.touches[0].clientX) || 0,
        y: e.clientY || (e.touches && e.touches[0].clientY) || 0
      };
    };
    
    const onPointerMove = (e) => {
      if (!this.isDragging) return;
      
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      
      const deltaMove = {
        x: clientX - this.previousMousePosition.x,
        y: clientY - this.previousMousePosition.y
      };
      
      // Update targeted rotations with scaling factor
      this.targetRotationY += deltaMove.x * 0.005;
      this.targetRotationX += deltaMove.y * 0.005;
      
      // Restrict vertical rotation to prevent flipping
      this.targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetRotationX));
      
      this.previousMousePosition = { x: clientX, y: clientY };
    };
    
    const onPointerUp = () => {
      this.isDragging = false;
    };
    
    // Add Mouse and Touch Listeners
    const dom = this.renderer.domElement;
    dom.addEventListener('mousedown', onPointerDown);
    dom.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    
    dom.addEventListener('touchstart', onPointerDown);
    dom.addEventListener('touchmove', onPointerMove);
    window.addEventListener('touchend', onPointerUp);
  }
  
  rotateToCoordinates(lat, lng, zoomLevel = 18) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    
    // Target rotation to focus camera directly at target coordinates
    this.targetRotationY = -theta + Math.PI / 2;
    this.targetRotationX = phi - Math.PI / 2;
    
    // Camera zoom
    this.camera.position.z = zoomLevel;
  }
  
  pause() {
    this.isActive = false;
  }
  
  resume() {
    if (!this.isActive) {
      this.isActive = true;
      this.animate();
    }
  }
  
  animate() {
    if (!this.isActive) return;
    
    // Easing the rotations
    this.globeGroup.rotation.y += (this.targetRotationY - this.globeGroup.rotation.y) * 0.05;
    this.globeGroup.rotation.x += (this.targetRotationX - this.globeGroup.rotation.x) * 0.05;
    
    // Autorotate slowly if not dragging and not scrolling focus
    if (!this.isDragging && Math.abs(this.targetRotationY - this.globeGroup.rotation.y) < 0.01) {
      this.targetRotationY += 0.001;
    }
    
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.animate());
  }
  
  resize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
