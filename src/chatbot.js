export class PortfolioChatbot {
  constructor() {
    this.widget = document.getElementById('portfolio-chat');
    this.triggerBtn = document.getElementById('chat-trigger-btn');
    this.closeBtn = document.getElementById('close-chat');
    this.sendBtn = document.getElementById('send-chat-btn');
    this.chatInput = document.getElementById('chat-input');
    this.messagesContainer = document.getElementById('chat-messages');
    
    if (!this.widget || !this.triggerBtn) return;
    
    this.knowledgeBase = {
      about: "Palla Ganesh is a final-year B.Tech undergraduate in Artificial Intelligence & Machine Learning at GITAM University, Bangalore. He maintains an 8.0 CGPA and is passionate about building production-grade AI systems, full-stack backend architectures, and analyzing data. He also works as a part-time calligraphy instructor, applying precision and design detail to his software layouts.",
      projects: "Ganesh's projects are focused on practical AI utilities:\n1. **AI Career Copilot (Flagship)**: An ATS optimization scanner with automated PDF/DOCX parsing, cosine similarity matching, and interactive Streamlit/Plotly recruiter dashboards.\n2. **Personalized Diet Recommendation System**: Built a Random Forest-based recommender trained on 16,000+ records.\n3. **Loan Approval Prediction System**: Preprocessing, feature selection, and supervised learning pipelines using SQL & Scikit-learn.",
      skills: "Here is Ganesh's core tech stack:\n• **Languages**: Python, SQL\n• **AI/ML**: Scikit-learn, Regression, Classification, Random Forests, Feature Engineering\n• **Backend & DBs**: REST APIs, Spring Boot, Apache Kafka, MySQL, H2, Spring Data JPA\n• **Tools**: Streamlit, Plotly, Pandas, NumPy, Git, GitHub, Maven, Jupyter\n• **Core CS**: DSA (100+ solved on LeetCode), OOP, DBMS, OS, Computer Networks.",
      education: "Academic qualifications:\n• **B.Tech (AI & ML)**: GITAM University, Bangalore (2023 - 2027) | CGPA: 8.0/10\n• **Intermediate (MPC)**: Sri Chaitanya Junior College (2021 - 2023) | Marks: 88.5%\n• **SSC**: Kesava Reddy School (2019 - 2020) | Marks: 96.8%",
      certifications: "Ganesh holds multiple verified credentials:\n• **Forage Job Simulations**: Software Engineering (JPMorgan Chase & Co. — Kafka & Spring Boot), Data Analytics (Deloitte)\n• **Skill India**: AI Data Engineering Analyst, Software & Product Developer\n• **Cisco Academy**: Data Science Essentials with Python, Intro to Data Science\n• **Eduskills**: Python Full Stack Development",
      contact: "You can reach Ganesh directly at:\n• **Email**: pallaganesh305@gmail.com\n• **Phone**: +91 7671928579\n• **LinkedIn**: https://www.linkedin.com/in/ganesh-palla-23301934a/\n• **GitHub**: https://github.com/pallaganesh305-a11y\n• **Location**: Bangalore, Karnataka, India\n• **Availability**: Open for Internship/Full-Time opportunities!",
      resume: "You can download Ganesh's resume immediately from the Hero section download button or by typing 'resume' in the terminal CLI! Alternatively, contact him at pallaganesh305@gmail.com.",
      goals: "Ganesh is aiming to join an AI-first engineering team where he can bring his software builder's mindset. He's focusing on scaling NLP models, developing automated system pipelines, and learning transformer-based deep architectures."
    };
    
    this.setupListeners();
  }
  
  setupListeners() {
    this.triggerBtn.addEventListener('click', () => this.toggleWindow());
    this.closeBtn.addEventListener('click', () => this.toggleWindow());
    
    this.sendBtn.addEventListener('click', () => this.handleSend());
    this.chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSend();
    });
    
    // Quick suggestion chips
    document.querySelectorAll('.chip-btn').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const query = e.target.getAttribute('data-question');
        this.chatInput.value = query;
        this.handleSend();
      });
    });
  }
  
  toggleWindow() {
    this.widget.classList.toggle('hidden');
    if (!this.widget.classList.contains('hidden')) {
      this.chatInput.focus();
    }
  }
  
  handleSend() {
    const text = this.chatInput.value.trim();
    if (!text) return;
    
    // Render user message
    this.renderMessage(text, 'user');
    this.chatInput.value = '';
    
    // Process response
    setTimeout(() => {
      this.processResponse(text);
    }, 500);
  }
  
  renderMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${sender}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerText = text;
    
    msgDiv.appendChild(bubble);
    this.messagesContainer.appendChild(msgDiv);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    
    return bubble;
  }
  
  processResponse(userText) {
    const cleanText = userText.toLowerCase();
    let responseText = "";
    
    if (cleanText.includes('ganesh') || cleanText.includes('who') || cleanText.includes('about')) {
      responseText = this.knowledgeBase.about;
    } else if (cleanText.includes('project') || cleanText.includes('portfolio') || cleanText.includes('copilot') || cleanText.includes('diet')) {
      responseText = this.knowledgeBase.projects;
    } else if (cleanText.includes('skill') || cleanText.includes('tech') || cleanText.includes('stack') || cleanText.includes('language')) {
      responseText = this.knowledgeBase.skills;
    } else if (cleanText.includes('education') || cleanText.includes('college') || cleanText.includes('school') || cleanText.includes('gpa')) {
      responseText = this.knowledgeBase.education;
    } else if (cleanText.includes('cert') || cleanText.includes('credential')) {
      responseText = this.knowledgeBase.certifications;
    } else if (cleanText.includes('contact') || cleanText.includes('mail') || cleanText.includes('phone') || cleanText.includes('hire')) {
      responseText = this.knowledgeBase.contact;
    } else if (cleanText.includes('resume') || cleanText.includes('download')) {
      responseText = this.knowledgeBase.resume;
    } else if (cleanText.includes('goal') || cleanText.includes('future') || cleanText.includes('vision')) {
      responseText = this.knowledgeBase.goals;
    } else {
      responseText = "I'm not sure about that. You can ask me about his 'projects', 'skills', 'education', 'certifications', 'resume', or 'contact details'.";
    }
    
    // Create bot bubble and stream output
    const botBubble = this.renderMessage('', 'bot');
    this.streamText(responseText, botBubble);
  }
  
  streamText(text, container) {
    let index = 0;
    container.innerHTML = "";
    
    // Disable inputs while streaming for polish
    this.sendBtn.disabled = true;
    
    const interval = setInterval(() => {
      if (index < text.length) {
        // Handle HTML or newline rendering
        if (text.substr(index, 1) === '\n') {
          container.innerHTML += '<br>';
        } else {
          container.innerHTML += text.charAt(index);
        }
        index++;
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
      } else {
        clearInterval(interval);
        this.sendBtn.disabled = false;
      }
    }, 15);
  }
}
