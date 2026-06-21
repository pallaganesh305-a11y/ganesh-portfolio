document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileOverlay = document.querySelector('.mobile-nav-overlay');
  
  if (menuToggle && mobileOverlay) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', !isOpen);
      mobileOverlay.classList.toggle('open');
      document.body.classList.toggle('nav-open');
    });
    
    mobileOverlay.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileOverlay.classList.remove('open');
        document.body.classList.remove('nav-open');
      });
    });
  }

  // 2. Active Nav Link Scroll Tracker
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.main-nav a, .mobile-nav a');
  
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (window.scrollY >= (sectionTop - 180)) {
        current = section.getAttribute('id');
      }
    });
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // 3. Case Study Inference Pipeline Simulation
  const runInferenceBtn = document.getElementById('run-inference-btn');
  const inferenceOutput = document.getElementById('inference-output-text');
  const pipelineSteps = [
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3'),
    document.getElementById('step-4')
  ];
  
  if (runInferenceBtn && inferenceOutput) {
    runInferenceBtn.addEventListener('click', () => {
      if (runInferenceBtn.disabled) return;
      
      runInferenceBtn.disabled = true;
      runInferenceBtn.innerText = "Processing...";
      inferenceOutput.classList.add('hidden');
      
      // Clear previous active states
      pipelineSteps.forEach(step => {
        if (step) {
          step.classList.remove('active', 'completed');
        }
      });
      
      let currentStep = 0;
      
      function processNextStep() {
        if (currentStep > 0 && pipelineSteps[currentStep - 1]) {
          pipelineSteps[currentStep - 1].classList.remove('active');
          pipelineSteps[currentStep - 1].classList.add('completed');
        }
        
        if (currentStep < pipelineSteps.length) {
          const stepEl = pipelineSteps[currentStep];
          if (stepEl) {
            stepEl.classList.add('active');
          }
          currentStep++;
          setTimeout(processNextStep, 700); // 700ms transition per block
        } else {
          // Finished pipeline
          inferenceOutput.classList.remove('hidden');
          runInferenceBtn.disabled = false;
          runInferenceBtn.innerText = "Run Inference Pipeline";
          
          if (pipelineSteps[3]) {
            pipelineSteps[3].classList.add('completed');
          }
        }
      }
      
      processNextStep();
    });
  }

  // 4. Contact Form Validation & Submission Simulation
  const contactForm = document.getElementById('portfolio-contact-form');
  const formFeedback = document.getElementById('form-feedback');
  
  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('form-name').value;
      const email = document.getElementById('form-email').value;
      const msg = document.getElementById('form-msg').value;
      
      if (!name || !email || !msg) {
        formFeedback.className = "form-feedback error";
        formFeedback.innerText = "Please fill in all details.";
        formFeedback.classList.remove('hidden');
        return;
      }
      
      formFeedback.className = "form-feedback";
      formFeedback.innerText = "Sending message securely...";
      formFeedback.classList.remove('hidden');
      
      setTimeout(() => {
        formFeedback.className = "form-feedback success";
        formFeedback.innerText = `Thank you, ${name}! Your message was sent successfully. Ganesh will get back to you soon.`;
        contactForm.reset();
      }, 1200);
    });
  }
});
