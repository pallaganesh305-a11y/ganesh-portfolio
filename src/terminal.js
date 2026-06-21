export class PortfolioTerminal {
  constructor() {
    this.window = document.getElementById('portfolio-terminal');
    this.triggerBtn = document.getElementById('terminal-trigger-btn');
    this.closeBtn = document.getElementById('close-terminal');
    this.input = document.getElementById('terminal-input');
    this.output = document.getElementById('terminal-output');
    
    if (!this.window || !this.triggerBtn) return;
    
    this.commandHistory = [];
    this.historyIndex = -1;
    
    this.konamiCode = [
      'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
      'b', 'a'
    ];
    this.konamiIndex = 0;
    
    this.setupListeners();
  }
  
  setupListeners() {
    this.triggerBtn.addEventListener('click', () => this.toggleWindow());
    this.closeBtn.addEventListener('click', () => this.toggleWindow());
    
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.executeCommand();
      } else if (e.key === 'ArrowUp') {
        this.navigateHistory(1);
      } else if (e.key === 'ArrowDown') {
        this.navigateHistory(-1);
      }
    });
    
    // Global key listener for Konami Code and Easter Eggs
    window.addEventListener('keydown', (e) => {
      // Check Konami Code
      const key = e.key.toLowerCase();
      const expectedKey = this.konamiCode[this.konamiIndex].toLowerCase();
      
      if (key === expectedKey) {
        this.konamiIndex++;
        if (this.konamiIndex === this.konamiCode.length) {
          this.startMatrixMode();
          this.konamiIndex = 0;
        }
      } else {
        this.konamiIndex = 0;
      }
    });
  }
  
  toggleWindow() {
    this.window.classList.toggle('hidden');
    if (!this.window.classList.contains('hidden')) {
      this.input.focus();
    }
  }
  
  navigateHistory(direction) {
    if (this.commandHistory.length === 0) return;
    
    this.historyIndex += direction;
    if (this.historyIndex >= this.commandHistory.length) {
      this.historyIndex = this.commandHistory.length - 1;
    }
    if (this.historyIndex < -1) {
      this.historyIndex = -1;
    }
    
    if (this.historyIndex === -1) {
      this.input.value = "";
    } else {
      this.input.value = this.commandHistory[this.commandHistory.length - 1 - this.historyIndex];
    }
  }
  
  executeCommand() {
    const rawVal = this.input.value;
    const cmd = rawVal.trim();
    this.input.value = '';
    
    if (!cmd) return;
    
    this.commandHistory.push(cmd);
    this.historyIndex = -1;
    
    // Output prompt representation
    this.printLine(`ganesh@portfolio:~$ ${cmd}`, 'prompt-out');
    
    const parts = cmd.toLowerCase().split(' ');
    const primaryCmd = parts[0];
    
    switch (primaryCmd) {
      case 'help':
        this.printHelp();
        break;
      case 'about':
        this.printLine("Palla Ganesh - AI & Machine Learning Engineer, Python Developer based in Bangalore, India.");
        this.printLine("Focuses on building production-grade AI matching engines, statistical classifiers, and data tools.");
        break;
      case 'resume':
        this.printLine("Triggering resume file download...");
        const link = document.createElement('a');
        link.href = './Palla_Ganesh_Resume.pdf';
        link.download = 'Palla_Ganesh_Resume.pdf';
        link.click();
        break;
      case 'projects':
        this.printProjects();
        break;
      case 'skills':
        this.printSkills();
        break;
      case 'github':
        this.printLine("Fetching GitHub statistics...");
        this.printLine("Profile: github.com/pallaganesh305-a11y");
        this.printLine("Flagship Repo: github.com/pallaganesh305-a11y/AI-Career-Copilot");
        this.printLine("Total Repos: 3+ | Stars: 10+");
        break;
      case 'contact':
        this.printLine("Email: pallaganesh305@gmail.com");
        this.printLine("Phone: +91 7671928579");
        this.printLine("Location: Bangalore, Karnataka, India");
        this.printLine("Availability: Open for placements & AI/ML engineering roles.");
        break;
      case 'whoami':
        this.printLine("ganesh@portfolio:~$ guest_recruiter_session");
        break;
      case 'clear':
        this.clearTerminal();
        break;
      case 'neofetch':
        this.printNeofetch();
        break;
      case 'cat':
        if (parts[1] === 'resume.txt') {
          this.printCatResume();
        } else {
          this.printLine("Error: cat requires an argument (e.g. 'cat resume.txt')");
        }
        break;
      case 'matrix':
        this.startMatrixMode();
        break;
      case 'hello':
        this.printLine("Welcome Recruiter 👋! Type 'resume' to download my resume or 'cat resume.txt' to view it here.", 'primary-out');
        break;
      default:
        this.printLine(`Command not found: ${primaryCmd}. Type 'help' for options.`, 'error-out');
    }
  }
  
  printLine(text, className = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`;
    line.innerText = text;
    
    // Insert before prompt line
    const promptLine = this.output.querySelector('.terminal-prompt-line');
    this.output.insertBefore(line, promptLine);
    this.output.scrollTop = this.output.scrollHeight;
  }
  
  clearTerminal() {
    const lines = this.output.querySelectorAll('.terminal-line');
    lines.forEach(line => line.remove());
  }
  
  printHelp() {
    this.printLine("Available commands:");
    this.printLine("  help         Show this helper overview");
    this.printLine("  about        Short profile intro");
    this.printLine("  resume       Download the PDF resume");
    this.printLine("  projects     Detail key portfolio developments");
    this.printLine("  skills       List engineering and AI stacks");
    this.printLine("  github       Output current repository metrics");
    this.printLine("  contact      Print email and telephone contacts");
    this.printLine("  neofetch     ASCII art profile display");
    this.printLine("  cat resume.txt  Dump resume details into console");
    this.printLine("  matrix       Launch matrix digital rain screen");
    this.printLine("  clear        Flush console lines");
  }
  
  printProjects() {
    this.printLine("1. AI Career Copilot (Flagship Project)");
    this.printLine("   - ATS optimization match scoring engine. Custom NLP extraction, Cosine similarity, Plotly dashboards.");
    this.printLine("2. Diet Recommendation System");
    this.printLine("   - Random Forest model trained on 16,000+ nutrition records for predictive diet recommendations.");
    this.printLine("3. Loan Approval Prediction System");
    this.printLine("   - Preprocessing and feature selection prediction engine built in SQL and Scikit-learn.");
  }
  
  printSkills() {
    this.printLine("Languages: Python, SQL");
    this.printLine("AI/ML: Scikit-learn, Regression, Classification, Random Forest, Feature Engineering");
    this.printLine("Backend: Spring Boot, Kafka, Microservices, Spring Data JPA, H2, REST APIs");
    this.printLine("Tools: Streamlit, Plotly, Pandas, NumPy, Git, GitHub, Maven, VS Code");
    this.printLine("Core CS: DSA (100+ LeetCode solved), OOP, DBMS, OS, Computer Networks");
  }
  
  printNeofetch() {
    const ascii = `
      /\\_/\\  
     ( o.o )  Palla Ganesh
      > ^ <   -------------
              OS: PortfolioOS v1.0.0
              Shell: Zsh/Bash (Interactive Terminal)
              CPU: GITAM AI-ML Core
              CGPA: 8.0/10
              Location: Bangalore, India
              Leetcode Solved: 100+ DSA
              Primary Focus: AI/ML & Python Backend
    `;
    this.printLine(ascii);
  }
  
  printCatResume() {
    this.printLine("--------------------------------------------------");
    this.printLine("PALLA GANESH | AI/ML Engineer & Python Developer");
    this.printLine("Bangalore, Karnataka | pallaganesh305@gmail.com");
    this.printLine("--------------------------------------------------");
    this.printLine("EDUCATION:");
    this.printLine("• GITAM University (B.Tech AI/ML) | 2023 - 2027 | CGPA: 8.0/10");
    this.printLine("• Sri Chaitanya Junior College (MPC) | 88.5%");
    this.printLine("• Kesava Reddy School (SSC) | 96.8%");
    this.printLine("--------------------------------------------------");
    this.printLine("SKILLS: Python, SQL, Scikit-learn, Spring Boot, Kafka");
    this.printLine("--------------------------------------------------");
    this.printLine("EXPERIENCE: Full Stack Intern @ Eduskills");
    this.printLine("Forage simulations: JPMorgan (Software Eng), Deloitte (Data Analytics)");
  }
  
  startMatrixMode() {
    this.window.classList.add('hidden'); // Hide terminal window temporarily
    
    const canvas = document.createElement('canvas');
    canvas.id = 'matrix-canvas';
    document.body.appendChild(canvas);
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'matrix-close';
    closeBtn.innerText = 'EXIT MATRIX';
    document.body.appendChild(closeBtn);
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Neural weights, activations, and loss parameters
    const symbols = "01θλωσ∇ΔαβγwiWbh_t[x]W_x0.840.120.990.000.530.760.330.91".split("");
    
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    
    const rainDrops = [];
    for (let x = 0; x < columns; x++) {
      rainDrops[x] = 1;
    }
    
    const draw = () => {
      // Use premium deep navy-black background trail
      ctx.fillStyle = 'rgba(2, 4, 10, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.font = fontSize + 'px monospace';
      
      for (let i = 0; i < rainDrops.length; i++) {
        const text = symbols[Math.floor(Math.random() * symbols.length)];
        
        // Multi-accent gradient mapping (White, Electric Blue, Soft Cyan)
        ctx.fillStyle = Math.random() > 0.92 ? '#F9FAFB' : (Math.random() > 0.5 ? '#3B82F6' : '#06B6D4');
        ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
        
        if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          rainDrops[i] = 0;
        }
        rainDrops[i]++;
      }
    };
    
    const interval = setInterval(draw, 30);
    
    const exitMatrix = () => {
      clearInterval(interval);
      canvas.remove();
      closeBtn.remove();
      this.window.classList.remove('hidden'); // Show terminal again
      this.input.focus();
    };
    
    closeBtn.addEventListener('click', exitMatrix);
    
    // Add escape listener
    const escListener = (e) => {
      if (e.key === 'Escape') {
        exitMatrix();
        window.removeEventListener('keydown', escListener);
      }
    };
    window.addEventListener('keydown', escListener);
  }
}
