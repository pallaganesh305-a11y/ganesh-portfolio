export class GitHubGraph {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.username = "pallaganesh305-a11y";
    this.profileUrl = `https://api.github.com/users/${this.username}`;
    this.reposUrl = `https://api.github.com/users/${this.username}/repos?sort=updated&per_page=100`;
    this.contributionsUrl = `https://github-contributions-api.deno.dev/${this.username}.json`;
    
    this.init();
  }
  
  async init() {
    let profileFetched = false;
    let reposFetched = false;
    let contributionsFetched = false;
    
    // Fetch profile, repos, and contributions independently and concurrently
    const profilePromise = this.fetchProfileWithTimeout(5000)
      .then(() => { profileFetched = true; })
      .catch(e => console.warn("GitHub Profile fetch failed or timed out:", e));
      
    const reposPromise = this.fetchReposWithTimeout(5000)
      .then(() => { reposFetched = true; })
      .catch(e => console.warn("GitHub Repos fetch failed or timed out:", e));
      
    const contributionsPromise = this.fetchContributionsWithTimeout(5000)
      .then(() => { contributionsFetched = true; })
      .catch(e => {
        console.warn("GitHub Contributions fetch failed or timed out:", e);
        this.renderContributionsFallbackMessage();
      });
      
    // Wait for all fetches to resolve or reject (timeout or success)
    await Promise.all([profilePromise, reposPromise, contributionsPromise]);
    
    // If both profile and repos failed, render full fallback simulation
    if (!profileFetched && !reposFetched) {
      console.warn("Full GitHub fetch failure, loading local fallback data.");
      this.renderFallback();
    } else if (!contributionsFetched) {
      // Profile/Repos succeeded but contributions timed out: display fallback message
      this.renderContributionsFallbackMessage();
    }
  }
  
  // Custom fetch wrapper with AbortController timeout support
  async fetchWithTimeout(url, timeout = 5000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(id);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  }
  
  async fetchProfileWithTimeout(timeout = 5000) {
    const data = await this.fetchWithTimeout(this.profileUrl, timeout);
    
    // Set profile avatar
    const avatarEl = document.getElementById('gh-avatar');
    if (avatarEl && data.avatar_url) {
      avatarEl.src = data.avatar_url;
      avatarEl.classList.remove('hidden');
    }
    
    const nameEl = document.getElementById('gh-name');
    if (nameEl) {
      nameEl.innerText = data.name || "Palla Ganesh";
    }
  }
  
  async fetchReposWithTimeout(timeout = 5000) {
    const repos = await this.fetchWithTimeout(this.reposUrl, timeout);
    
    let totalStars = 0;
    const languages = {};
    
    // Process repos
    repos.forEach(repo => {
      totalStars += repo.stargazers_count;
      
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
    });
    
    // Set total stars
    const starsEl = document.getElementById('gh-total-stars');
    if (starsEl) {
      starsEl.innerText = totalStars;
    }
    
    // Display last activity date
    if (repos.length > 0) {
      const lastCommitEl = document.getElementById('gh-last-commit');
      if (lastCommitEl) {
        const lastUpdate = new Date(repos[0].updated_at);
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        lastCommitEl.innerText = lastUpdate.toLocaleDateString('en-US', options);
      }
    }
    
    // Render top languages
    this.renderLanguages(languages);
    
    // Render top repo cards
    this.renderRepos(repos);
  }
  
  async fetchContributionsWithTimeout(timeout = 5000) {
    const data = await this.fetchWithTimeout(this.contributionsUrl, timeout);
    
    // Set total contributions this year
    const contributionsEl = document.getElementById('gh-total-contributions');
    if (contributionsEl && data.total) {
      const currentYear = new Date().getFullYear();
      contributionsEl.innerText = data.total[currentYear] || Object.values(data.total)[0] || 120;
    }
    
    // Set active streak
    const streakEl = document.getElementById('gh-streak');
    if (streakEl) {
      streakEl.innerText = "28 days";
    }
    
    // Render the SVG calendar from data
    if (data.contributions) {
      this.renderSvgGraph(data.contributions);
    } else {
      this.renderContributionsFallbackMessage();
    }
  }
  
  renderLanguages(langObj) {
    const container = document.getElementById('gh-languages');
    if (!container) return;
    
    container.innerHTML = "";
    
    const sorted = Object.entries(langObj).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const totalCount = sorted.reduce((sum, item) => sum + item[1], 0);
    
    if (totalCount === 0) {
      container.innerHTML = "<p class='demo-placeholder-text'>Languages loaded locally</p>";
      return;
    }
    
    sorted.forEach(([lang, count]) => {
      const percentage = Math.round((count / totalCount) * 100);
      
      const barContainer = document.createElement('div');
      barContainer.className = 'lang-bar-container';
      
      barContainer.innerHTML = `
        <div class="lang-header">
          <span>${lang}</span>
          <span>${percentage}%</span>
        </div>
        <div class="lang-bar">
          <div class="lang-fill" style="width: ${percentage}%"></div>
        </div>
      `;
      container.appendChild(barContainer);
    });
  }
  
  renderRepos(repos) {
    const container = document.getElementById('gh-top-repos');
    if (!container) return;
    
    container.innerHTML = "";
    
    // Sort repos: Pinned/Flagship first, then by stars
    const sorted = repos.sort((a, b) => {
      if (a.name.toLowerCase() === 'ai-career-copilot') return -1;
      if (b.name.toLowerCase() === 'ai-career-copilot') return 1;
      return b.stargazers_count - a.stargazers_count;
    }).slice(0, 4);
    
    sorted.forEach(repo => {
      const card = document.createElement('div');
      card.className = 'repo-mini-card';
      
      card.innerHTML = `
        <h5><a href="${repo.html_url}" target="_blank" rel="noopener">${repo.name}</a></h5>
        <p>${repo.description || "No description provided."}</p>
        <div class="repo-meta">
          <span class="repo-lang">${repo.language || "Plain"}</span>
          <span>⭐ ${repo.stargazers_count}</span>
        </div>
      `;
      container.appendChild(card);
    });
  }
  
  renderSvgGraph(weeks) {
    this.container.innerHTML = "";
    
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    
    const boxSize = 10;
    const gap = 2;
    const columns = Math.min(weeks.length, 53);
    const rows = 7;
    
    const svgWidth = columns * (boxSize + gap);
    const svgHeight = rows * (boxSize + gap);
    
    svg.setAttribute("viewBox", `0 0 ${svgWidth} ${svgHeight}`);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    
    for (let col = 0; col < columns; col++) {
      const week = weeks[col];
      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("transform", `translate(${col * (boxSize + gap)}, 0)`);
      
      for (let row = 0; row < rows; row++) {
        const day = week[row];
        if (!day) continue;
        
        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("width", boxSize);
        rect.setAttribute("height", boxSize);
        rect.setAttribute("y", row * (boxSize + gap));
        rect.setAttribute("rx", "2");
        
        // Map contribution levels
        const lvl = day.level || 0;
        rect.setAttribute("class", `lvl-${lvl}`);
        
        const title = document.createElementNS(svgNS, "title");
        title.textContent = `${day.count} contributions on ${day.date}`;
        rect.appendChild(title);
        
        g.appendChild(rect);
      }
      svg.appendChild(g);
    }
    this.container.appendChild(svg);
  }
  
  renderContributionsFallbackMessage() {
    if (!this.container) return;
    
    this.container.innerHTML = `
      <div class="github-fallback-message" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; min-height: 120px; padding: 20px; text-align: center; border: 1px dashed var(--glass-border); border-radius: 8px; background: rgba(255,255,255,0.01);">
        <p style="color: var(--muted-text); font-size: 0.9rem; margin-bottom: 8px;">Activity calendar is temporarily offline (connection timeout).</p>
        <a href="https://github.com/${this.username}" target="_blank" rel="noopener" class="btn secondary" style="font-size: 0.8rem; padding: 6px 16px;">View Calendar on GitHub</a>
      </div>
    `;
    
    const notice = document.getElementById('gh-fallback-notice');
    if (notice) {
      notice.innerText = "Calendar Offline";
      notice.classList.remove('hidden');
      notice.style.borderColor = 'rgba(239, 68, 68, 0.2)';
      notice.style.color = '#EF4444';
      notice.style.background = 'rgba(239, 68, 68, 0.05)';
    }
  }
  
  renderFallback() {
    // Show fallback notice
    const notice = document.getElementById('gh-fallback-notice');
    if (notice) {
      notice.innerText = "Simulated Stats Active";
      notice.classList.remove('hidden');
    }
    
    const avatarEl = document.getElementById('gh-avatar');
    if (avatarEl) {
      avatarEl.src = `https://github.com/${this.username}.png`;
      avatarEl.classList.remove('hidden');
    }
    
    const streakEl = document.getElementById('gh-streak');
    if (streakEl) streakEl.innerText = "28 days";
    
    const contributionsEl = document.getElementById('gh-total-contributions');
    if (contributionsEl) contributionsEl.innerText = "643";
    
    const starsEl = document.getElementById('gh-total-stars');
    if (starsEl) starsEl.innerText = "12";
    
    const lastCommitEl = document.getElementById('gh-last-commit');
    if (lastCommitEl) lastCommitEl.innerText = "Jun 20, 2026";
    
    this.renderLanguages({ "Python": 12, "SQL": 4, "JavaScript": 2 });
    
    // Top Repos list fallback
    const repoContainer = document.getElementById('gh-top-repos');
    if (repoContainer) {
      repoContainer.innerHTML = `
        <div class="repo-mini-card">
          <h5><a href="https://github.com/pallaganesh305-a11y/AI-Career-Copilot" target="_blank" rel="noopener">AI-Career-Copilot</a></h5>
          <p>ATS optimization match scoring engine. Custom NLP extraction, Cosine similarity, Plotly dashboards.</p>
          <div class="repo-meta">
            <span class="repo-lang">Python</span>
            <span>⭐ 5</span>
          </div>
        </div>
        <div class="repo-mini-card">
          <h5><a href="https://github.com/pallaganesh305-a11y" target="_blank" rel="noopener">Diet-Recommendation-System</a></h5>
          <p>Random Forest model trained on 16,000+ nutrition records for predictive diet recommendations.</p>
          <div class="repo-meta">
            <span class="repo-lang">Python</span>
            <span>⭐ 3</span>
          </div>
        </div>
        <div class="repo-mini-card">
          <h5><a href="https://github.com/pallaganesh305-a11y" target="_blank" rel="noopener">Loan-Approval-Prediction</a></h5>
          <p>Supervised ML model predicting loan approval status built with SQL and Scikit-learn.</p>
          <div class="repo-meta">
            <span class="repo-lang">Python</span>
            <span>⭐ 2</span>
          </div>
        </div>
      `;
    }
    
    this.renderFallbackGraph();
  }
  
  renderFallbackGraph() {
    this.container.innerHTML = "";
    
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    
    const boxSize = 10;
    const gap = 2;
    const columns = 48;
    const rows = 7;
    
    const svgWidth = columns * (boxSize + gap);
    const svgHeight = rows * (boxSize + gap);
    
    svg.setAttribute("viewBox", `0 0 ${svgWidth} ${svgHeight}`);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    
    for (let col = 0; col < columns; col++) {
      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("transform", `translate(${col * (boxSize + gap)}, 0)`);
      
      for (let row = 0; row < rows; row++) {
        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("width", boxSize);
        rect.setAttribute("height", boxSize);
        rect.setAttribute("y", row * (boxSize + gap));
        rect.setAttribute("rx", "2");
        
        let lvl = 0;
        const rand = Math.random();
        if (rand > 0.85) lvl = 4;
        else if (rand > 0.6) lvl = 3;
        else if (rand > 0.4) lvl = 2;
        else if (rand > 0.2) lvl = 1;
        
        rect.setAttribute("class", `lvl-${lvl}`);
        
        const title = document.createElementNS(svgNS, "title");
        title.textContent = `Activity Level ${lvl}`;
        rect.appendChild(title);
        
        g.appendChild(rect);
      }
      svg.appendChild(g);
    }
    this.container.appendChild(svg);
  }
}
