import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { useState, useEffect } from 'react'

import './App.css'

function App() {
 const [launched, setLaunched] = useState(
  !localStorage.getItem("syntrix-welcomed")
)
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [reply, setReply] = useState("")
  const [loading, setLoading] = useState(false)
 const [chatHistory, setChatHistory] = useState<
 { agent: string; question: string; answer: string; time: string }[]
>(() => {
  const saved = localStorage.getItem("syntrix-chat-history")
  return saved ? JSON.parse(saved) : []
})

useEffect(() => {
  localStorage.setItem(
    "syntrix-chat-history",
    JSON.stringify(chatHistory)
  )
}, [chatHistory])
useEffect(() => {
  const loadHistory = async () => {
    try {
      const response = await fetch("https://syntrix-ai-cguo.onrender.com/api/history");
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

  const agents = [
    { icon: '⌘', name: 'Research Agent', detail: 'Discovers and gathers intelligent insights', status: 'READY' },
    { icon: '◈', name: 'Analysis Agent', detail: 'Processes information and finds patterns', status: 'READY' },
    { icon: '✳', name: 'Creative Agent', detail: 'Transforms ideas into meaningful solutions', status: 'READY' },
    { icon: '⟡', name: 'Execution Agent', detail: 'Coordinates and completes assigned tasks', status: 'READY' },
  ]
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
 const response = await fetch("https://syntrix-ai-cguo.onrender.com/api/ask", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: message,
      agent: selectedAgent,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || "Something went wrong.");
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

        <button className="nav-button" onClick={() => setLaunched(true)}>
          Launch Workspace ↗
        </button>
      </nav>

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
              <span className="card-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="bottom-cta">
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

  <div className="chat-panel">
    <h3>
      {selectedAgent || "Choose an AI agent"}
    </h3>

    <textarea
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      placeholder="Ask your AI agent anything..."
    />

    <button
      className="primary-button"
      onClick={handleAsk}
      disabled={loading}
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