import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Send,
  FileText,
  Mail,
  User,
  Type,
  CheckCircle,
  AlertCircle,
  Loader2,
  Clock,
  LogOut,
  Eye,
  EyeOff,
  History as HistoryIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Background3D from "./components/Background3D";
import Loading3D from "./components/Loading3D";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [activeTab, setActiveTab] = useState("apply");
  const [history, setHistory] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('jobmail_token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('jobmail_user')));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [form, setForm] = useState({
    to: "",
    subject: "Application For Full Stack Developer | 3+ Years Production Experience",
    text: `Hi Hiring Team,


I'm a Full Stack Engineer with 3+ years of production experience in React, Angular, Node.js, TypeScript and MongoDB. I'm currently building SRXPress at Appcurators, a logistics platform handling ~7,000 orders daily, with role-based dashboards, Razorpay payments and carrier integrations. Before that, I built a healthcare platform at Equality Healthcare for clients like 1MG, Bajaj Health and Visit Health, including IVR call masking and WhatsApp automation.

My resume is attached. I'm open to on-site, hybrid or remote work anywhere in India.

I'd be glad to discuss how I can contribute to your team.


Warm regards,
Harshil Sinha
harshilsinha17@gmail.com | +91-7004857014
LinkedIn: linkedin.com/in/harshil-sinha`,
  });
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [resume, setResume] = useState(null);
  const [hasPersistentResume, setHasPersistentResume] = useState(false);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      checkResumeStatus();
      fetchHistory();
    }
  }, [activeTab, token]);

  const handleLoginChange = (e) => {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", msg: "" });
    try {
      const res = await axios.post(`${API_URL}/login`, {
        username: loginForm.username.toLowerCase(),
        password: loginForm.password,
      });
      if (res.data.success) {
        const { token: newToken, user: userData } = res.data;
        setToken(newToken);
        setUser(userData);
        localStorage.setItem("jobmail_token", newToken);
        localStorage.setItem("jobmail_user", JSON.stringify(userData));
        setStatus({ type: "", msg: "" });
      }
    } catch (error) {
      setStatus({
        type: "error",
        msg: error.response?.data?.message || "Login failed. Check credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("jobmail_token");
    localStorage.removeItem("jobmail_user");
  };

  const checkResumeStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/resume-status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHasPersistentResume(response.data.exists);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
      }
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
      }
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
  };

  const sendEmail = async (e) => {
    e.preventDefault();
    if (!form.to || !form.subject || !form.text) {
      setStatus({ type: "error", msg: "Please fill all required fields." });
      return;
    }
    setLoading(true);
    setStatus({ type: "", msg: "" });
    try {
      const formData = new FormData();
      formData.append("to", form.to);
      formData.append("subject", form.subject);
      formData.append("text", form.text);
      if (resume) formData.append("resume", resume);

      const response = await axios.post(`${API_URL}/send-email`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`
        },
      });

      if (response.data.success) {
        setStatus({ type: "success", msg: response.data.message });
        setForm((prev) => ({ ...prev, to: "" }));
        setResume(null);
        checkResumeStatus();
        fetchHistory();
        setTimeout(() => setStatus({ type: "", msg: "" }), 10000);
      } else {
        setStatus({ type: "error", msg: response.data.message || "Failed to send." });
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) handleLogout();
      setStatus({ type: "error", msg: error.response?.data?.message || "Server error." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <Background3D />
      {loading && <Loading3D />}
      
      {token && (
        <header className="main-header">
          <div className="header-left">
            <span className="logo">JobMail</span>
            {user && <span className="user-email">{user.username}</span>}
          </div>
          <nav className="header-nav desktop-only">
            <button onClick={() => setActiveTab('apply')} className={activeTab === 'apply' ? 'active' : ''}>
              <Send size={16}/> Send Mail
            </button>
            <button onClick={() => setActiveTab('history')} className={activeTab === 'history' ? 'active' : ''}>
              <Clock size={16}/> History ({history.length})
            </button>
            <button onClick={handleLogout} className="logout-btn">
              <LogOut size={16}/> Logout
            </button>
          </nav>
          <div className="mobile-only">
             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="menu-toggle">
                <div className={`bar ${isMenuOpen ? 'open' : ''}`}></div>
                <div className={`bar ${isMenuOpen ? 'open' : ''}`}></div>
                <div className={`bar ${isMenuOpen ? 'open' : ''}`}></div>
             </button>
          </div>
          {isMenuOpen && (
            <div className="mobile-menu">
               <button onClick={() => { setActiveTab('apply'); setIsMenuOpen(false); }}><Send size={14}/> Send Mail</button>
               <button onClick={() => { setActiveTab('history'); setIsMenuOpen(false); }}><Clock size={14}/> History ({history.length})</button>
               <button onClick={handleLogout}><LogOut size={14}/> Logout</button>
            </div>
          )}
        </header>
      )}

      <motion.div
        className="card"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {!token ? (
          <div className="login-view">
            <header className="login-header">
              <h1>Login</h1>
              <p className="subtitle">Secure access to JobMail.</p>
            </header>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="username">Email Address</label>
                <input
                  id="username" name="username" type="email" placeholder="name@example.com"
                  autoComplete="username" value={loginForm.username} onChange={handleLoginChange} required
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="password-input-wrapper">
                  <input
                    id="password" name="password" type={showPassword ? "text" : "password"}
                    placeholder="••••••••" autoComplete="current-password"
                    value={loginForm.password} onChange={handleLoginChange} required
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button className="btn-send" type="submit" disabled={loading}>
                {loading ? <Loader2 className="loader" /> : "Login"}
              </button>
              {status.msg && status.type === 'error' && (
                <div className="status-msg error" style={{ marginTop: '1rem' }}>
                    <AlertCircle size={16} /> {status.msg}
                </div>
              )}
            </form>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "apply" ? (
              <motion.div key="apply" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <form onSubmit={sendEmail}>
                  <div className="form-group">
                    <label htmlFor="to"><Mail size={14} /> HR Email Addresses</label>
                    <textarea id="to" name="to" value={form.to} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="subject"><Type size={14} /> Subject Line</label>
                    <input id="subject" name="subject" value={form.subject} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="text"><User size={14} /> Message Content</label>
                    <textarea id="text" name="text" value={form.text} onChange={handleChange} style={{ minHeight: "200px" }} required />
                  </div>
                  <div className="form-group">
                    <label><FileText size={14} /> Resume (PDF)</label>
                    <label className="file-upload">
                      <input type="file" accept=".pdf" onChange={handleFileChange} />
                      <div className="file-info">
                        {resume ? resume.name : hasPersistentResume ? "Resume saved (Click to update)" : "Click to upload resume"}
                      </div>
                    </label>
                  </div>
                  <button className="btn-send" type="submit" disabled={loading}>
                    {loading ? <Loader2 className="loader" /> : <><Send size={18} /> Send Application</>}
                  </button>
                  {status.msg && (
                    <div className={`status-msg ${status.type} animate-fade-in`}>
                      {status.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                      <span>{status.msg}</span>
                    </div>
                  )}
                </form>
              </motion.div>
            ) : (
              <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="history-header">
                  <h3>Recent Applications</h3>
                  <button onClick={fetchHistory} className="refresh-btn">Refresh</button>
                </div>
                <div className="history-list">
                  {history.length === 0 ? <p>No history yet.</p> : history.map((item) => (
                    <div key={item._id} className="history-item">
                      <div className="history-info">
                        <span className="history-to">{item.to}</span>
                        <span className="history-subject">{item.subject}</span>
                      </div>
                      <div className={`history-status ${item.status}`}>{item.status}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </motion.div>
    </div>
  );
}

export default App;
