import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { useState, useEffect } from 'react'

import './App.css'

function App() {
const [launched, setLaunched] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [reply, setReply] = useState("")
  const [loading, setLoading] = useState(false)
  const [usage, setUsage] = useState({
  plan: "free",
  free_tasks_used: 0,
  free_tasks_remaining: 3,
  free_task_limit: 3
});
  const [token, setToken] = useState<string | null>(
  () => localStorage.getItem("syntrix-token")
);
  

const [authMode, setAuthMode] = useState<"login" | "register">("login");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [authLoading, setAuthLoading] = useState(false);
const [authError, setAuthError] = useState("");
const [chatHistory, setChatHistory] = useState<
  { agent: string; question: string; answer: string; time: string }[]
>(() => {
  const saved = localStorage.getItem("syntrix-chat-history");
  return saved ? JSON.parse(saved) : [];
});

const [historySearch, setHistorySearch] = useState("");
const filteredHistory = chatHistory.filter((chat) =>
  chat.question.toLowerCase().includes(historySearch.toLowerCase()) ||
  chat.agent.toLowerCase().includes(historySearch.toLowerCase())
);

useEffect(() => {
  localStorage.setItem(
    "syntrix-chat-history",
    JSON.stringify(chatHistory)
  )
}, [chatHistory])
useEffect(() => {
  const loadHistory = async () => {
    try {
      const token = localStorage.getItem("syntrix-token");

const response = await fetch("http://127.0.0.1:8000/api/history", {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
      const data = await response.json();

      if (data.success) {
        setChatHistory(
          data.history.map((chat: any) => ({
            agent: chat.agent,
            question: chat.question,
            answer: chat.answer,
            time: new Date(chat.created_at).toLocaleTimeString()
          }))
        );
      }
    } catch (error) {
      console.error("Unable to load chat history:", error);
    }
  };

  loadHistory();
}, []);
useEffect(() => {
  if (!token) return;

  const loadUsage = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/usage",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load usage");
      }

      const data = await response.json();

      if (data.success) {
        setUsage({
          plan: data.plan,
          free_tasks_used: data.free_tasks_used,
          free_tasks_remaining: data.free_tasks_remaining,
          free_task_limit: data.free_task_limit,
        });
      }
    } catch (error) {
      console.error("Usage loading error:", error);
    }
  };

  loadUsage();
}, [token]);
useEffect(() => {
  const loadUsage = async () => {
    const savedToken = localStorage.getItem("syntrix-token");

    if (!savedToken) return;

    try {
      const response = await fetch("http://127.0.0.1:8000/api/usage", {
        headers: {
          Authorization: `Bearer ${savedToken}`,
        },
      });

      if (!response.ok) return;

      const data = await response.json();
      setUsage(data);
    } catch (error) {
      console.error("Unable to load usage:", error);
    }
  };

  loadUsage();
}, [token]);
const handleAuth = async () => {
  setAuthLoading(true);
  setAuthError("");

  try {
    const endpoint =
      authMode === "login" ? "/api/login" : "/api/register";

    const response = await fetch(
      `http://127.0.0.1:8000${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Authentication failed.");
    }

    if (authMode === "register") {
      setAuthMode("login");
      setAuthError("Account created! Please log in.");
      return;
    }

    localStorage.setItem("syntrix-token", data.token);
    setToken(data.token);
    setAuthError("");
  } catch (error) {
    setAuthError(
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setAuthLoading(false);
  }
};
 const agents = [
  {
    icon: '⌘',
    name: 'Research Agent',
    detail: 'Discovers and gathers intelligent insights',
    status: 'READY',
    suggestions: [
      'Research the latest Generative AI trends in 2027.',
      'Find the top AI engineering skills companies want.',
      'Compare leading AI models and their capabilities.',
      'Research how AI is transforming Indian industries.'
    ]
  },
  {
    icon: '◈',
    name: 'Analysis Agent',
    detail: 'Processes information and finds patterns',
    status: 'READY',
    suggestions: [
      'Analyse the impact of AI on the Indian job market.',
      'Compare two datasets and identify key patterns.',
      'Evaluate the strengths and weaknesses of an AI model.',
      'Create a SWOT analysis for an AI startup.'
    ]
  },
  {
    icon: '✳',
    name: 'Creative Agent',
    detail: 'Transforms ideas into meaningful solutions',
    status: 'READY',
    suggestions: [
      'Generate a unique AI startup idea.',
      'Design an innovative AI-powered application.',
      'Create a product roadmap for a new AI platform.',
      'Suggest creative features for SYNTRIX AI.'
    ]
  },
  {
    icon: '⟡',
    name: 'Execution Agent',
    detail: 'Coordinates and completes assigned tasks',
    status: 'READY',
    suggestions: [
      'Create a step-by-step plan to build an AI application.',
      'Generate Python code for a machine learning project.',
      'Create a project development checklist.',
      'Break a complex task into actionable steps.'
    ]
  }
];
  const handleAsk = async () => {
  if (!selectedAgent) {
    alert("Please select an AI agent first.");
    return;
  }

  if (!message.trim()) {
    alert("Please enter your message.");
    return;
  }

  setLoading(true);
  setReply("");
try {
const token = localStorage.getItem("syntrix-token");

if (!token) {

  alert("Please log in first. Token not found.");
  return;
}

const response = await fetch("http://127.0.0.1:8000/api/ask", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
  },
  body: JSON.stringify({
    message: message,
    agent: selectedAgent,
  }),
});

  const data = await response.json();

 if (!response.ok || !data.success) {
  if (response.status === 402) {
    throw new Error(
      "🎉 You've used all 3 free AI tasks! Upgrade to SYNTRIX PRO to continue chatting."
    );
  }

  throw new Error(data.detail || data.error || "Something went wrong.");
}
  setReply(data.response);

  setChatHistory((prev) => [
    ...prev,
    {
      agent: selectedAgent ?? "Unknown",
      question: message,
      answer: data.response,
      time: new Date().toLocaleTimeString(),
    },
  ]);
  } catch (error) {
    setReply(
      error instanceof Error
        ? error.message
        : "Unable to connect to the AI server."
    );
  } finally {
    setLoading(false);
  }
};
if (!token) {
  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="auth-brand">
          <span className="auth-logo">S</span>
          <span>SYNTRIX AI</span>
        </div>

        <div className="auth-hero">
          <span className="auth-tag">YOUR INTELLIGENCE ECOSYSTEM</span>
          <h1>
            Think Beyond.
            <br />
            <span>Create More.</span>
            <br />
            Execute Smarter.
          </h1>
          <p>
            Your intelligent AI ecosystem. Four specialized agents.
            One powerful platform.
          </p>

          <div className="auth-agent-list">
            <div>🔍 Research Agent</div>
            <div>📊 Analysis Agent</div>
            <div>🎨 Creative Agent</div>
            <div>⚡ Execution Agent</div>
          </div>
        </div>

        <div className="auth-footer">
          SYNTRIX AI · Intelligence meets execution.
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <span className="auth-tag">WELCOME TO SYNTRIX</span>
          <h2>
            {authMode === "login" ? "Welcome Back" : "Create Account"}
          </h2>

          <p className="auth-description">
            {authMode === "login"
              ? "Sign in to continue your AI journey."
              : "Create your account and explore intelligent AI."}
          </p>

          <label>Email Address</label>
          <input
            className="auth-input"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <div className="auth-password">
            <input
              className="auth-input"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          {authError && <p className="auth-error">{authError}</p>}

          <button
            className="auth-submit"
            onClick={handleAuth}
            disabled={authLoading}
          >
            {authLoading
              ? "Please wait..."
              : authMode === "login"
                ? "Sign In →"
                : "Create Account →"}
          </button>

          <div className="auth-switch">
            {authMode === "login"
              ? "New to SYNTRIX AI?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
            >
              {authMode === "login" ? "Create Account" : "Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
  return (
    <main className="app-shell">
      <nav className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">S</span>
          <span>SYNTRIX<span className="brand-ai"> AI</span></span>
        </a>

        <div className="nav-links">
          <a href="#ecosystem">Ecosystem</a>
          <a href="#agents">AI Agents</a>
          <a href="#about">About</a>
        </div>

       <div className="nav-actions">

  <button
    className="logout-button"
    onClick={() => {
      localStorage.removeItem("syntrix-token");
      setToken(null);
      setLaunched(false);
      setSelectedAgent(null);
      setMessage("");
      setReply("");
    }}
  >
    Logout ↗
  </button>

  <button
    className="nav-button"
    onClick={() => setLaunched(true)}
  >
    Launch Workspace ↗
  </button>

</div>
      </nav>
      <div className="dashboard-welcome">
  <div>
    <span className="eyebrow">SYNTRIX INTELLIGENCE CENTRE</span>
    <h1>Welcome to your command centre.</h1>
    <p>One ecosystem. Four intelligent agents. Endless possibilities.</p>
  </div>

  <div className="dashboard-status">
    <span className="live-dot" />
    SYSTEM ONLINE
  </div>
</div>

      <section className="hero" id="about">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="live-dot" />
            AUTONOMOUS INTELLIGENCE ECOSYSTEM
          </div>

          <h1>
            Intelligence that
            <br />
            <span>works together.</span>
          </h1>

          <p className="hero-description">
            Meet a new generation of intelligent systems.
            One ecosystem where AI agents think, collaborate
            and execute complex tasks together.
          </p>

          <div className="hero-actions">
            <button className="primary-button" onClick={() => setLaunched(true)}>
              Explore SYNTRIX <span>↗</span>
            </button>
            <a className="secondary-button" href="#ecosystem">
              Discover ecosystem ↓
            </a>
          </div>

          <div className="hero-stats">
            <div><strong>01</strong><span>Unified intelligence</span></div>
            <div><strong>04</strong><span>Specialized agents</span></div>
            <div><strong>∞</strong><span>Possibilities</span></div>
          </div>
        </div>

        <div className="visual-area">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />

          <div className="core-glow" />
          <div className="core">
            <span className="core-symbol">S</span>
            <span className="core-label">SYNTRIX CORE</span>
          </div>

          <div className="floating-node node-top">✳ <small>REASONING</small></div>
          <div className="floating-node node-left">◈ <small>ANALYSIS</small></div>
          <div className="floating-node node-right">⌘ <small>RESEARCH</small></div>
          <div className="floating-node node-bottom">⟡ <small>EXECUTION</small></div>

          <div className="visual-caption">INTELLIGENCE / SYSTEM 001</div>
        </div>
      </section>
      <section className="dashboard-overview">
  <div className="dashboard-section-heading">
    <div>
      <span className="eyebrow">YOUR AI ECOSYSTEM</span>
      <h2>Four minds. One mission.</h2>
      <p>Choose an intelligent agent to get started.</p>
    </div>
    <span className="agent-count">04 ACTIVE AGENTS</span>
  </div>

  <div className="dashboard-agent-grid">
    {agents.map((agent) => (
      <button
        className={`dashboard-agent-card ${
          selectedAgent === agent.name ? "selected" : ""
        }`}
        key={agent.name}
        onClick={() => {
          setSelectedAgent(agent.name);
          setMessage("");
          setReply("");
          document.getElementById("workspace")?.scrollIntoView({
            behavior: "smooth"
          });
        }}
      >
        <span className="dashboard-agent-icon">{agent.icon}</span>
        <span className="dashboard-agent-status">● READY</span>
        <h3>{agent.name}</h3>
        <p>{agent.detail}</p>
        <span className="dashboard-agent-link">Open Agent ↗</span>
      </button>
    ))}
  </div>
</section>
<section className="subscription-overview">
  <div className="subscription-info">
    <span className="eyebrow">YOUR SUBSCRIPTION</span>
    <h2>Manage your AI experience.</h2>
    <p>Start with free access and upgrade when you're ready.</p>
  </div>

  <div className="subscription-card">
    <div className="subscription-card-top">
      <div>
        <span className="subscription-label">CURRENT PLAN</span>
        <h3>{usage.plan === "free" ? "Free Plan" : `${usage.plan} Plan`}</h3>
      </div>
      <span className="subscription-badge">ACTIVE</span>
    </div>

    <div className="subscription-divider" />

    <div className="subscription-detail">
  <span>Free tasks remaining</span>
  <strong>
    {usage.free_tasks_remaining ?? 3} of {usage.free_task_limit ?? 3} tasks
  </strong>
</div>

<p className="subscription-note">
  You have used {usage.free_tasks_used ?? 0} free tasks.
</p>
  </div>
</section>
      <section className="ecosystem-section" id="ecosystem">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE INTELLIGENCE NETWORK</div>
            <h2>One core. Multiple minds.</h2>
          </div>
          <p>
            Specialized AI agents working as one
            coordinated intelligence system.
          </p>
        </div>

        <div className="agent-grid" id="agents">
          {agents.map((agent, index) => (
          <article
  className={`agent-card ${selectedAgent === agent.name ? "selected" : ""}`}
  key={agent.name}
  onClick={() => {
  setSelectedAgent(agent.name);
  setReply("");
  setMessage("");
}}
>
              <div className="agent-card-top">
                <span className="agent-icon">{agent.icon}</span>
                <span className="agent-status">{agent.status}</span>
              </div>
              <div className="agent-number">AGENT / 0{index + 1}</div>
              <h3>{agent.name}</h3>
              <p>{agent.detail}</p>
              {agent.suggestions?.map((suggestion) => (
  <button
    key={suggestion}
    className="agent-suggestion"
    onClick={(e) => {
      e.stopPropagation();
      setSelectedAgent(agent.name);
      setMessage(suggestion);
      setReply("");
    }}
  >
    {suggestion}
  </button>
))}
              <span className="card-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

   <section className="bottom-cta">
  <aside className="history-sidebar">
    <h3>✦ SYNTRIX AI</h3>

    <button
      className="new-chat-button"
      onClick={() => {
        setSelectedAgent(null);
        setMessage("");
        setReply("");
      }}
    >
      + New Conversation
    </button>
<input
  type="text"
  className="history-search"
  placeholder="Search conversations..."
  value={historySearch}
  onChange={(e) => setHistorySearch(e.target.value)}
/>
    <h4>RECENT HISTORY</h4>

   
    {filteredHistory.length === 0 ? (
  <p>No conversations yet.</p>
) : (
  filteredHistory.map((chat, index) => (
    <div className="history-row" key={index}>
      <button
        className="history-item"
        onClick={() => {
          setSelectedAgent(chat.agent);
          setMessage(chat.question);
          setReply(chat.answer);
        }}
      >
        <span>{chat.agent}</span>
        <small>{chat.question}</small>
      </button>

      <button
        className="delete-history"
        onClick={() => {
          setChatHistory((prev) =>
            prev.filter((item) => item !== chat)
          );
        }}
      >
        🗑
      </button>
    </div>
  ))
)}
  </aside>
        <section className="workspace-section" id="workspace">
  <div className="eyebrow">SYNTRIX INTELLIGENCE TERMINAL</div>

  <h2>Your AI workspace.</h2>

  <p>Select an agent and start a conversation.</p>

  <div className="workspace-agents">
  
    {agents.map((agent) => (
      <button
        key={agent.name}
        className={`workspace-agent ${
          selectedAgent === agent.name ? "selected" : ""
        }`}
        onClick={() => {
          setSelectedAgent(agent.name);
          setReply("");
        }}
      >
        <span>{agent.icon}</span>
        <strong>{agent.name}</strong>
        <small>{agent.detail}</small>
      </button>
    ))}
  </div>
{selectedAgent && (
  <div className="agent-suggestions">
    <h3>✦ Suggested missions for {selectedAgent}</h3>

    {agents
      .find((agent) => agent.name === selectedAgent)
      ?.suggestions.map((question) => (
        <button
          key={question}
          className="suggestion-chip"
          onClick={() => setMessage(question)}
        >
          {question} ↗
        </button>
      ))}
  </div>
)}
  <div className="chat-panel">
    <h3>
      {selectedAgent || "Choose an AI agent"}
    </h3>

    <textarea
    disabled={usage.plan === "free" && usage.free_tasks_remaining === 0}
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      placeholder="Ask your AI agent anything..."
    />

    <button
      className="primary-button"
      onClick={handleAsk}
     disabled={loading || (usage.plan === "free" && usage.free_tasks_remaining === 0)}
    >
      {loading ? "Thinking..." : "Send Message ↗"}
    </button>

    {reply && (
      <div className="ai-response">
        <h3>SYNTRIX AI Response</h3>
        <div className="ai-response">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {reply}
  </ReactMarkdown>
</div>
      </div>
    )}
    {usage.free_tasks_remaining === 0 && (
  <div className="upgrade-prompt">
    <h3>🎉 You've used all 3 free AI tasks!</h3>
    <p>Upgrade to SYNTRIX PRO to continue chatting with your AI agents.</p>
    <button
      className="primary-button"
      onClick={() => document.querySelector(".subscription-overview")?.scrollIntoView({ behavior: "smooth" })}
    >
      Explore Premium Plans →
    </button>
  </div>
)}
  </div>
</section>
        <div>
          <div className="eyebrow">THE FUTURE IS COLLABORATIVE</div>
          <h2>Think beyond the ordinary.</h2>
        </div>
        <button className="primary-button" onClick={() => setLaunched(true)}>
          Enter the ecosystem ↗
        </button>
      </section>

      <footer>
        <a className="brand footer-brand" href="#">SYNTRIX<span className="brand-ai"> AI</span></a>
        <span>BUILT FOR THE NEXT ERA OF INTELLIGENCE.</span>
        <span>© 2026 SYNTRIX AI</span>
      </footer>

     


{launched && (
  <div
    className="modal-backdrop"
    onClick={() => setLaunched(false)}
  >
    <div
      className="launch-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        className="close-button"
        onClick={() => setLaunched(false)}
      >
        ×
      </button>

      <div className="modal-orb">S</div>

      <div className="eyebrow">SYNTRIX CORE</div>

      <h2>Welcome to the ecosystem.</h2>

      <p>
        Your workspace interface is ready for its next
        development stage. AI agent integration is coming next.
      </p>

      <button
        className="primary-button"
        onClick={() => {
          setLaunched(false);
          document.getElementById("workspace")?.scrollIntoView({
            behavior: "smooth"
          });
        }}
      >
        Continue exploring
      </button>
    </div>
  </div>
)}



    

      
      </main>
);
}

export default App;