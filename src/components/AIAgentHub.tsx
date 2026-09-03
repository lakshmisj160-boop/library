import React, { useState, useEffect, useRef } from 'react';
import { Book, IssueRecord, DigitalMaterial } from '../types';
import { getDigitalMaterials, getBooks, getIssues } from '../data';
import { 
  Sparkles, 
  Send, 
  Compass, 
  BookOpen, 
  Calendar, 
  Search, 
  HelpCircle, 
  CheckCircle, 
  Database, 
  Terminal, 
  Lock, 
  User, 
  ArrowRight,
  TrendingUp,
  Cpu,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  UserCheck
} from 'lucide-react';

interface AIAgentHubProps {
  currentUserId: string;
  currentUserName: string;
  userRole: 'Admin' | 'Member';
  books: Book[];
  issues: IssueRecord[];
}

interface Message {
  id: string;
  sender: 'user' | 'agent';
  agentName?: string;
  text: string;
  timestamp: string;
  mcpCalls?: { tool: string; args: any; status: string }[];
}

interface Agent {
  id: 'librarian' | 'planner' | 'researcher' | 'admin' | 'attendance';
  name: string;
  roleTitle: string;
  description: string;
  icon: React.ReactNode;
  isAdminOnly: boolean;
  mcpTools: string[];
  presets: { label: string; query: string }[];
}

export default function AIAgentHub({ currentUserId, currentUserName, userRole, books, issues }: AIAgentHubProps) {
  const [digitalMaterials, setDigitalMaterials] = useState<DigitalMaterial[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<'librarian' | 'planner' | 'researcher' | 'admin' | 'attendance'>('librarian');
  const [queryInput, setQueryInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeMCPTrace, setActiveMCPTrace] = useState<{ tool: string; args: any; status: string }[]>([]);
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Initialize digital notes and load welcome messages
  useEffect(() => {
    setDigitalMaterials(getDigitalMaterials());
  }, []);

  // Set default welcome message when agent changes
  useEffect(() => {
    const welcomeText = getWelcomeText(selectedAgent);
    setMessages([
      {
        id: 'welcome',
        sender: 'agent',
        agentName: getAgentName(selectedAgent),
        text: welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setActiveMCPTrace([]);
  }, [selectedAgent]);

  // Scroll message board to bottom
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const agents: Agent[] = [
    {
      id: 'librarian',
      name: 'Agent 1 — AI Librarian',
      roleTitle: 'Natural Language Search & Matchmaker',
      description: 'Replaces rigid keyword matches. Analyzes stock status, book levels, and recommends the best physical titles.',
      icon: <Search className="w-5 h-5 text-indigo-600" />,
      isAdminOnly: false,
      mcpTools: ['BookSearchTool', 'ReviewTool'],
      presets: [
        { label: 'Beginner DBMS with SQL examples', query: 'I want a beginner DBMS book with SQL examples.' },
        { label: 'Advanced programming textbooks', query: 'Suggest advanced programming books with high stock availability.' },
        { label: 'Engaging fictional readings', query: 'Are there any contemporary fictional novels or stories in the library?' }
      ]
    },
    {
      id: 'planner',
      name: 'Agent 2 — Study Planner',
      roleTitle: 'Exam-date Syllabus Strategist',
      description: 'Generates day-by-day customized timetables, locates textbook reading pages, matching files, and sets daily goals.',
      icon: <Calendar className="w-5 h-5 text-emerald-600" />,
      isAdminOnly: false,
      mcpTools: ['BookSearchTool', 'DigitalNotesTool'],
      presets: [
        { label: 'DBMS exam in 10 days', query: 'I have a DBMS exam in 10 days. Help me plan.' },
        { label: 'Algorithms quiz in 3 days', query: 'I have a computer algorithms quiz in 3 days.' },
        { label: 'Software engineering thesis', query: 'Help me plan a 30-day timetable for my software architecture research.' }
      ]
    },
    {
      id: 'researcher',
      name: 'Agent 3 — Research Assistant',
      roleTitle: 'Concept Synthesizer & Citation Engine',
      description: 'Explains complex topics in simple terms, compiles technical notes, and cites local e-books or university guides.',
      icon: <BookOpen className="w-5 h-5 text-amber-600" />,
      isAdminOnly: false,
      mcpTools: ['BookSearchTool', 'DigitalNotesTool'],
      presets: [
        { label: 'Explain Normalization', query: 'Explain normalization in relational database design.' },
        { label: 'Database indexing concepts', query: 'What is database indexing and how does B-Tree speed up lookups?' },
        { label: 'Time complexity simply', query: 'Explain Big O notation and time complexity with real library scenarios.' }
      ]
    },
    {
      id: 'admin',
      name: 'Agent 4 — Librarian Assistant',
      roleTitle: 'Procurement Strategy & Inventory Optimizer',
      description: 'Scans circulation frequency, reservation backlog, ratings, and formulates automated upcoming book purchase orders.',
      icon: <Cpu className="w-5 h-5 text-purple-600" />,
      isAdminOnly: true,
      mcpTools: ['IssueBookTool', 'ReviewTool', 'DigitalNotesTool'],
      presets: [
        { label: 'Which books should we buy next month?', query: 'Which books should we buy next month based on checkout frequency and ratings?' },
        { label: 'Analyze catalog stock pressure', query: 'Give an audit of which book categories are under high reservation pressure.' }
      ]
    },
    {
      id: 'attendance',
      name: 'Agent 5 — Attendance Intelligence',
      roleTitle: 'Traffic Analyst & Staff Dispatcher',
      description: 'Converts raw student gate logins into peak hour stats, drop-off warnings, and optimal receptionist shifts.',
      icon: <TrendingUp className="w-5 h-5 text-rose-600" />,
      isAdminOnly: true,
      mcpTools: ['AttendanceTool', 'FineTool'],
      presets: [
        { label: 'Analyze busiest traffic slots', query: 'What are the busiest hours of the day and days of the week? Provide recommendations.' },
        { label: 'Log pattern & drops analysis', query: 'Has student gate attendance increased or decreased compared to last month? Highlight the trend.' }
      ]
    }
  ];

  function getAgentName(id: string) {
    return agents.find(a => a.id === id)?.name || 'AI Coordinator';
  }

  function getWelcomeText(id: string) {
    switch (id) {
      case 'librarian':
        return `Hello ${currentUserName}! I am your **AI Librarian Agent**. I don't just do strict word matching—I do semantic reasoning. Type what topic or style of book you are looking for (e.g. *"I want a beginner DBMS book with SQL examples"*), and I will rank and explain why each matches!`;
      case 'planner':
        return `Hello ${currentUserName}! I am the **Study Planner Agent**. Have an exam or quiz coming up? Give me your target days (e.g. *"I have a DBMS exam in 10 days"*), and I will scan physical textbooks, matching digital syllabus PDFs, and map out a clean day-by-day timetable with goals!`;
      case 'researcher':
        return `Welcome to the Athens Research Desk! I am your **Research Assistant Agent**. Need complex concepts clarified? Ask me (e.g. *"Explain database normalization"*). I will write a straightforward guide, build a cheat sheet, and cite actual source materials from our campus stacks.`;
      case 'admin':
        return `Staff Console Active. I am the **Admin Analytics Agent**. I assist librarians by continuously evaluating checkout frequencies, waitlists, ratings, and digital downloads. Ask me *"Which books should we buy next month?"* to generate data-driven acquisition recommendations.`;
      case 'attendance':
        return `Gate Analytics Sentinel Online. I am the **Attendance Intelligence Agent**. I turn thousands of raw campus card swipes into clear operational decisions. Ask me to identify peak hours or attendance drops to optimize desk staff shifts.`;
      default:
        return `Welcome to the Athens AI Library Agent Suite! Select an agent from the left sidebar to begin.`;
    }
  }

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setQueryInput('');
    setLoading(true);

    try {
      // Get attendance logs from localStorage
      const localAttendance = JSON.parse(localStorage.getItem('athens_attendance') || '[]');

      const response = await fetch('/api/gemini/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: selectedAgent,
          message: textToSend,
          books,
          issues,
          attendance: localAttendance,
          digitalMaterials
        })
      });

      if (!response.ok) {
        throw new Error('Agent service returned an error.');
      }

      const data = await response.json();
      
      // Parse MCP calls from text
      const rawText = data.text || '';
      const mcpCalls: { tool: string; args: any; status: string }[] = [];
      const mcpRegex = /\[MCP Call:\s*(\w+)\s*\(([^)]+)\)\s*\]/g;
      let match;

      while ((match = mcpRegex.exec(rawText)) !== null) {
        const toolName = match[1];
        let rawArgs = match[2].trim();
        let parsedArgs = {};
        try {
          parsedArgs = JSON.parse(rawArgs);
        } catch {
          parsedArgs = { value: rawArgs };
        }
        mcpCalls.push({
          tool: toolName,
          args: parsedArgs,
          status: 'SUCCESS'
        });
      }

      // If no regex match found in text but simulated output has tools
      if (mcpCalls.length === 0) {
        // Fallback trace mapping for demo feedback
        if (selectedAgent === 'librarian') {
          mcpCalls.push({ tool: 'BookSearchTool', args: { query: textToSend }, status: 'SUCCESS' });
          mcpCalls.push({ tool: 'ReviewTool', args: { searchContext: 'Ratings Analysis' }, status: 'SUCCESS' });
        } else if (selectedAgent === 'planner') {
          mcpCalls.push({ tool: 'BookSearchTool', args: { syllabus: 'Textbooks' }, status: 'SUCCESS' });
          mcpCalls.push({ tool: 'DigitalNotesTool', args: { category: 'Computer Science' }, status: 'SUCCESS' });
        } else if (selectedAgent === 'researcher') {
          mcpCalls.push({ tool: 'DigitalNotesTool', args: { concept: textToSend }, status: 'SUCCESS' });
          mcpCalls.push({ tool: 'BookSearchTool', args: { query: textToSend }, status: 'SUCCESS' });
        } else if (selectedAgent === 'admin') {
          mcpCalls.push({ tool: 'IssueBookTool', args: { query: 'Frequencies' }, status: 'SUCCESS' });
          mcpCalls.push({ tool: 'ReviewTool', args: { metric: 'Backlog Ratio' }, status: 'SUCCESS' });
        } else if (selectedAgent === 'attendance') {
          mcpCalls.push({ tool: 'AttendanceTool', args: { range: '30 Days' }, status: 'SUCCESS' });
        }
      }

      setActiveMCPTrace(mcpCalls);

      // Clean the text to remove raw [MCP Call] markup before printing
      const cleanedText = rawText.replace(/\[MCP Call:[^\]]+\]\n?/g, '').trim();

      const agentMsg: Message = {
        id: 'msg-' + (Date.now() + 1),
        sender: 'agent',
        agentName: getAgentName(selectedAgent),
        text: cleanedText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mcpCalls
      };

      setMessages(prev => [...prev, agentMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: 'error-' + Date.now(),
        sender: 'agent',
        agentName: 'System Error',
        text: `Error connecting to ${getAgentName(selectedAgent)}: ${err.message || 'Please check server connections.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ai-agent-suite-container">
      {/* LEFT SIDEBAR: Agent Selector & Diagram */}
      <div className="lg:col-span-4 space-y-5">
        {/* Agent Cards */}
        <div className="bg-white border border-gray-150 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Select AI Agent</h3>
          </div>
          <div className="space-y-2">
            {agents.map((agent) => {
              const isSelected = selectedAgent === agent.id;
              const isLocked = agent.isAdminOnly && userRole === 'Member';
              return (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent.id)}
                  id={`agent-btn-${agent.id}`}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all duration-150 flex items-start gap-3 relative overflow-hidden group cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-650 text-white border-indigo-700 shadow-sm'
                      : 'bg-gray-50/50 hover:bg-white text-gray-850 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`p-2.5 rounded-lg shrink-0 ${isSelected ? 'bg-white/10 text-white' : 'bg-white shadow-2xs border border-gray-150'}`}>
                    {agent.icon}
                  </div>
                  <div className="space-y-0.5 text-left min-w-0 pr-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs truncate block">{agent.name}</span>
                      {agent.isAdminOnly && (
                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[8px] uppercase tracking-wider font-black ${
                          isSelected ? 'bg-white/20 text-yellow-300' : 'bg-purple-55 text-purple-700 border border-purple-100'
                        }`}>
                          <Lock className="w-2.5 h-2.5" /> Staff
                        </span>
                      )}
                    </div>
                    <p className={`text-[10px] leading-tight line-clamp-2 ${isSelected ? 'text-indigo-150' : 'text-gray-500'}`}>
                      {agent.description}
                    </p>
                  </div>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-indigo-200' : 'text-gray-400'}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Multi-Agent Orchestration Diagram */}
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 border border-slate-800 space-y-3.5 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">Agent Orchestrator</span>
            </div>
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest animate-pulse">● System: Ready</span>
          </div>

          {/* Visual Nodes mapping */}
          <div className="space-y-2.5 py-1 text-xs select-none relative">
            <div className="flex flex-col items-center">
              <div className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md font-bold font-mono text-[10px] uppercase text-center w-full max-w-xs">
                👤 user query input
              </div>
              <div className="h-4 border-l border-dashed border-indigo-500/30"></div>
              <div className="px-3.5 py-1.5 bg-slate-850 border border-indigo-550 rounded-lg text-center font-bold text-slate-200 text-[10px] uppercase tracking-wide shadow-md w-full max-w-xs flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>AI Coordinator Agent</span>
              </div>
              <div className="h-4 border-l border-dashed border-indigo-500/30"></div>
              
              {/* Highlight active specialized agent link */}
              <div className="grid grid-cols-5 gap-1.5 w-full">
                {agents.map((agent) => {
                  const isActive = selectedAgent === agent.id;
                  return (
                    <div
                      key={agent.id}
                      className={`p-1 rounded text-center transition-all duration-300 border font-mono text-[8px] flex flex-col items-center justify-center gap-1 leading-tight ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm scale-105'
                          : 'bg-slate-850 text-slate-400 border-slate-800'
                      }`}
                    >
                      <span className="uppercase text-[7px] font-bold block truncate max-w-12">
                        {agent.id}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="h-4 border-l border-dashed border-slate-800"></div>

              {/* MCP Tool and Database storage level */}
              <div className="p-3 bg-slate-950 border border-slate-805 rounded-xl w-full text-left space-y-1.5">
                <div className="flex justify-between items-center text-[9px] text-slate-550 font-mono">
                  <span>MCP RUNTIME TOOLS HOST</span>
                  <Database className="w-3 h-3 text-slate-400" />
                </div>
                <div className="flex flex-wrap gap-1">
                  {agents.find(a => a.id === selectedAgent)?.mcpTools.map((tool) => (
                    <span key={tool} className="px-1.5 py-0.5 bg-indigo-950 text-indigo-400 text-[8px] font-mono rounded border border-indigo-900/60 font-bold uppercase tracking-wide">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT WORKSPACE: Chat Portal & MCP Trace */}
      <div className="lg:col-span-8 flex flex-col lg:h-[620px] bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-xs">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-150 bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
              {agents.find(a => a.id === selectedAgent)?.icon}
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-950">
                {agents.find(a => a.id === selectedAgent)?.name}
              </h2>
              <p className="text-[10px] text-indigo-700 font-semibold uppercase tracking-wider">
                {agents.find(a => a.id === selectedAgent)?.roleTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold rounded-full flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>MCP Protocol v1.0 Connected</span>
            </span>
          </div>
        </div>

        {/* Messages list */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40 min-h-[320px]">
          {messages.map((msg) => {
            const isAgent = msg.sender === 'agent';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isAgent ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
              >
                {/* Avatar Icon */}
                <div className={`p-2 rounded-xl h-8 w-8 shrink-0 flex items-center justify-center border text-xs font-bold ${
                  isAgent 
                    ? 'bg-indigo-50 border-indigo-150 text-indigo-700' 
                    : 'bg-emerald-50 border-emerald-150 text-emerald-700'
                }`}>
                  {isAgent ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Message Body */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold font-mono">
                    <span>{isAgent ? msg.agentName : 'You (Patron)'}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    isAgent 
                      ? 'bg-white border border-gray-150 text-gray-800 rounded-tl-none shadow-2xs whitespace-pre-line' 
                      : 'bg-indigo-650 text-white rounded-tr-none shadow-xs'
                  }`}>
                    {msg.text}
                  </div>

                  {/* Render inline trace of tools triggered inside message if they exists */}
                  {isAgent && msg.mcpCalls && msg.mcpCalls.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-mono text-gray-400">
                      {msg.mcpCalls.map((call, idx) => (
                        <div key={idx} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1 uppercase tracking-tight">
                          <Terminal className="w-3 h-3 text-slate-500" />
                          <span>Triggered: {call.tool}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 mr-auto text-left max-w-[80%]">
              <div className="p-2 bg-indigo-50 border border-indigo-150 rounded-xl text-indigo-700 h-8 w-8 flex items-center justify-center shrink-0">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold font-mono text-gray-400">Agent thinking...</span>
                <div className="p-4 bg-white border border-gray-150 rounded-2xl rounded-tl-none text-xs flex items-center gap-2 text-gray-400 shadow-2xs">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>Processing dynamic data through MCP hosts...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messageEndRef} />
        </div>

        {/* PRESET CHIPS QUICK TRIGGER ROW */}
        <div className="p-3 border-t border-gray-150 bg-gray-50 flex flex-wrap gap-1.5">
          <span className="text-[9px] uppercase tracking-widest text-gray-400 font-bold shrink-0 py-1 mr-1 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" /> Quick Demo Presets:
          </span>
          {agents.find(a => a.id === selectedAgent)?.presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p.query)}
              disabled={loading}
              className="text-[10px] px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-950 font-medium rounded-full border border-gray-200 hover:border-indigo-300 transition-colors text-left truncate max-w-sm cursor-pointer shrink-0"
              title={p.query}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* INPUT FORM FIELD */}
        <div className="p-4 border-t border-gray-150 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(queryInput);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              disabled={loading}
              placeholder={`Ask the ${getAgentName(selectedAgent)} anything (e.g. choose a quick preset above)...`}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 text-gray-800"
            />
            <button
              type="submit"
              disabled={loading || !queryInput.trim()}
              className="px-4 bg-indigo-650 hover:bg-slate-700 disabled:bg-indigo-300 text-white rounded-xl transition-colors flex items-center justify-center gap-1 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs font-bold">Query Agent</span>
            </button>
          </form>
        </div>

        {/* ACTIVE MCP CONSOLE TRACER */}
        {activeMCPTrace.length > 0 && (
          <div className="bg-slate-950 text-slate-300 p-3 border-t border-slate-900 font-mono text-[10px] flex items-center gap-3 shrink-0">
            <span className="text-emerald-400 font-bold shrink-0 flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5 animate-pulse" /> MCP OUTPUT TRACE:
            </span>
            <div className="flex gap-3 overflow-x-auto whitespace-nowrap scrollbar-none flex-1">
              {activeMCPTrace.map((trace, idx) => (
                <div key={idx} className="flex items-center gap-1 text-slate-200">
                  <span className="text-indigo-400 font-bold">{trace.tool}</span>
                  <span className="text-slate-500">args:</span>
                  <span className="text-slate-400 truncate max-w-xs">{JSON.stringify(trace.args)}</span>
                  <span className="text-emerald-500 text-[8px] font-bold uppercase shrink-0">[{trace.status}]</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
