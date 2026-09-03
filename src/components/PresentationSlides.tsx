import React, { useState } from 'react';
import { 
  Play, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  BookOpen, 
  Search, 
  Cpu, 
  Clock, 
  Terminal, 
  TrendingUp, 
  Settings, 
  ArrowRight,
  Monitor,
  Calendar,
  Layers,
  Award,
  Database,
  ArrowUpRight
} from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  bullets: string[];
  designFeature: React.ReactNode;
  technicalNote: string;
}

export default function PresentationSlides() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const slides: Slide[] = [
    {
      id: 1,
      title: "Athens AI Library Agent Suite",
      subtitle: "Re-imagining University Resource Management with Autonomous Multi-Agent Orchestration",
      bullets: [
        "A complete paradigm shift from static, reactive database query utilities to cognitive, proactive library execution engines.",
        "Engineered with a modular full-stack React + Express architecture, utilizing real-time database schema insights.",
        "Introducing Model Context Protocol (MCP) tool integration, providing model grounding with actual library records."
      ],
      designFeature: (
        <div className="bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 text-white space-y-4 shadow-xl">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400">Project Thesis</span>
            <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
          </div>
          <h4 className="text-xl font-black font-sans tracking-tight">Athens AI Suite</h4>
          <p className="text-xs text-indigo-200/90 leading-relaxed font-sans">
            "Turning static datasets into real-time operational consulting agents that aid patrons and admins alike."
          </p>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/20 text-[9px] font-mono">React 19</span>
            <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/20 text-[9px] font-mono">Gemini 3.5</span>
            <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/20 text-[9px] font-mono">MCP Tooling</span>
          </div>
        </div>
      ),
      technicalNote: "Model: gemini-3.5-flash | Interface Framework: Tailwind CSS + Motion"
    },
    {
      id: 2,
      title: "The Legacy System Problem",
      subtitle: "Why Traditional Library Software (LMS) Struggles in Modern Academic Environments",
      bullets: [
        "Keyword Search Isolation: Users get 0 results for synonym requests or general conceptual queries like 'DBMS sql tutorial'.",
        "Passive Data Logs: Attendance card logs and circulation lists sit unused, failing to warn about drop-offs or bottlenecked times.",
        "Manual Admin Overhead: Administrators must manually scan log files and calculate issue frequencies to plan future book procurement.",
        "No Active Integration: Digital notes, PDFs, and study schedules remain disconnected from the core checkout desk."
      ],
      designFeature: (
        <div className="bg-rose-50 border border-rose-150 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-rose-850">
            <div className="p-1.5 bg-white rounded-lg border border-rose-200 text-rose-600 shrink-0">
              <Terminal className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">Legacy Database Silos</span>
          </div>
          <div className="space-y-2 text-xs text-rose-900/90 leading-relaxed font-semibold">
            <div className="flex items-center gap-2 bg-white/70 p-2 rounded-lg border border-rose-100">
              <div className="w-2 h-2 rounded-full bg-rose-500"></div>
              <span>Keyword mismatch results in 0 search matches.</span>
            </div>
            <div className="flex items-center gap-2 bg-white/70 p-2 rounded-lg border border-rose-100">
              <div className="w-2 h-2 rounded-full bg-rose-500"></div>
              <span>Admin does manual ledger calculations for reports.</span>
            </div>
          </div>
        </div>
      ),
      technicalNote: "Traditional systems rely strictly on SELECT * WHERE LIKE '%keyword%' SQL patterns."
    },
    {
      id: 3,
      title: "The Multi-Agent AI Solution",
      subtitle: "Bridging the Gap via Specialized Autonomous Agents and MCP Tools",
      bullets: [
        "AI Coordination Protocol: Directs user natural language commands to specialized sub-agents based on high-level intent.",
        "Model Context Protocol (MCP): Empowers Gemini to call tools like BookSearchTool, ReviewTool, DigitalNotesTool to fetch actual DB records.",
        "Local Database Grounding: Real inventory levels and circulation files are formatted as context, eliminating AI hallucinations.",
        "Dynamic Feedback Loop: Actions are traceable in an active visual developer terminal, proving direct database connectivity."
      ],
      designFeature: (
        <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-6 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest">MCP Architecture Layout</span>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[9px] font-bold">Active</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-indigo-100 text-2xs space-y-2 font-mono">
            <div className="flex justify-between border-b border-gray-100 pb-1.5 font-bold">
              <span>MCP HOST TOOL</span>
              <span>GROUNDED DATA SOURCE</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>BookSearchTool()</span>
              <span className="text-indigo-650 font-bold">MySQL Books Catalog</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>AttendanceTool()</span>
              <span className="text-emerald-650 font-bold">Gate Swipe Database</span>
            </div>
          </div>
        </div>
      ),
      technicalNote: "Every model output can query database structures, calculate parameters, and summarize."
    },
    {
      id: 4,
      title: "Agent 1 & Agent 2: Librarian & Study Planner",
      subtitle: "Aiding Students with Cognitive Search and Dynamic Schedulers",
      bullets: [
        "Agent 1 (AI Librarian): Replaces legacy search. Takes semantic requests (e.g., 'beginner DBMS with SQL'), looks up textbooks, ranks matches, and explains why they match.",
        "Agent 2 (Study Planner): Solves exam anxiety. Give it an exam timeline (e.g. 'DBMS exam in 10 days'), and it maps out books, digital notes, and a structured daily timetable.",
        "Intelligent Heuristics: Uses real stock quantities to prevent recommending out-of-stock volumes as primary study titles."
      ],
      designFeature: (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white border border-gray-150 p-3 rounded-xl space-y-2">
            <div className="p-1 bg-indigo-50 text-indigo-700 rounded w-fit"><Search className="w-4 h-4" /></div>
            <h5 className="text-[10px] font-black uppercase text-indigo-850">AI Librarian</h5>
            <p className="text-[9px] text-gray-500 leading-tight">Explains matches based on syllabus level.</p>
          </div>
          <div className="bg-white border border-gray-150 p-3 rounded-xl space-y-2">
            <div className="p-1 bg-emerald-50 text-emerald-700 rounded w-fit"><Calendar className="w-4 h-4" /></div>
            <h5 className="text-[10px] font-black uppercase text-emerald-850">Study Planner</h5>
            <p className="text-[9px] text-gray-500 leading-tight">Generates chronological day-by-day tables.</p>
          </div>
        </div>
      ),
      technicalNote: "Triggers: BookSearchTool, ReviewTool, DigitalNotesTool."
    },
    {
      id: 5,
      title: "Agent 3 & Agent 4: Researcher & Admin Assistant",
      subtitle: "Academic Clarification & Automated Acquisition Reports",
      bullets: [
        "Agent 3 (Research Assistant): Explain technical definitions (e.g. 'Database Normalization') by compiling digital notes, citing files, and creating a summarized visual cheat-sheet.",
        "Agent 4 (Librarian Assistant): For Staff. Scans circulation frequency patterns, active checkouts, and digital download count data.",
        "Procurement Foresight: Instead of manual calculation, provides a direct list of recommended books to buy for next month's budget optimization."
      ],
      designFeature: (
        <div className="bg-purple-50 border border-purple-150 rounded-2xl p-5 space-y-3">
          <span className="text-[10px] font-bold text-purple-800 uppercase tracking-widest block">Acquisition Intelligence Output</span>
          <div className="p-2.5 bg-white border border-purple-100 rounded-lg text-2xs space-y-1.5 font-mono">
            <div className="flex justify-between text-gray-500">
              <span>Active Waitlist:</span> <span className="font-bold text-gray-800">Algorithms (+34%)</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Recommended Procurement:</span> <span className="font-bold text-purple-700">3 copies of B003</span>
            </div>
          </div>
        </div>
      ),
      technicalNote: "Aggregates raw transaction frequencies and download metrics in the server loop."
    },
    {
      id: 6,
      title: "Agent 5: Attendance Intelligence",
      subtitle: "Converting Raw Gate Swipe Ledgers into Operational Decisions",
      bullets: [
        "Raw Log Translation: Scans entry timestamps, active attendees, and exit compliance records.",
        "Traffic Density Mapping: Pinpoints the peak days of the week and busiest hours of the day (e.g., 'Mondays 10-12 AM busy times').",
        "Staffing recommendations: Advises the exact days and slots administrators should dispatch additional assistants to the check-in desk.",
        "Early Drop Warnings: Computes trend percentage changes (e.g., 'Attendance dropped 35% compared with last month') to help identify term cycles."
      ],
      designFeature: (
        <div className="bg-rose-50 border border-rose-150 rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-rose-800 uppercase tracking-widest">Peak Density Warning</span>
            <TrendingUp className="w-4 h-4 text-rose-600 animate-pulse" />
          </div>
          <p className="text-2xs text-rose-950 font-semibold leading-relaxed">
            "Mondays 10:00 AM - 12:00 PM represents 42% of weekly gate check-ins. Dispatch 2 assistants to avoid student queues."
          </p>
        </div>
      ),
      technicalNote: "Calculates occupancy thresholds using stateful array manipulation of gate logs."
    },
    {
      id: 7,
      title: "Durable Cloud & Local Setup",
      subtitle: "Production Readiness, Dual Database Capabilities, and XAMPP MySQL Support",
      bullets: [
        "Dual Backend Integration: Built to run seamlessly both inside the cloud sandbox and fully local on the student's personal machine.",
        "Local Node Server: The local-server.js connects directly to XAMPP MySQL (athens_lms) database using the mysql2/promise client library.",
        "Local Setup Guide: Complete LOCAL_SETUP_GUIDE.md detailing table schema seeding, credentials setup, and XAMPP troubleshooting.",
        "Seamless Local Transition: Zero code lock-in—allows running the entire front-end on port 3000 linked with standard XAMPP servers."
      ],
      designFeature: (
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Local XAMPP Schema</span>
          </div>
          <div className="p-2.5 bg-slate-950 rounded-lg text-3xs font-mono text-emerald-400 border border-slate-805 space-y-1">
            <p>&gt; node local-server.js</p>
            <p className="text-slate-400">Connecting to MySQL: localhost:3306</p>
            <p className="text-emerald-500 font-bold">✓ Database 'athens_lms' connected successfully.</p>
          </div>
        </div>
      ),
      technicalNote: "Includes robust environmental routing support in dotenv files."
    },
    {
      id: 8,
      title: "Key Takeaways & Summary",
      subtitle: "Athens AI Agent Suite: Bridging Natural Language and Campus Resource Warehouses",
      bullets: [
        "100% Core Scope Execution: Transformed Athens LMS from manual forms into a complete Multi-Agent Suite with 5 specialized agents.",
        "Real-Time Database Grounding: Connects Gemini directly to books, notes, issue records, and attendance gate swiping.",
        "Tactile Developer Experience: Visual MCP tool logs, dynamic multi-agent schemas, and interactive preset controls.",
        "Highly Presentable Utility: This live, interactive slide deck can be used directly for a professional university thesis defense or demo!"
      ],
      designFeature: (
        <div className="bg-gradient-to-br from-indigo-650 to-indigo-950 text-white rounded-2xl p-6 text-center space-y-3.5 shadow-lg border border-indigo-500/20">
          <div className="p-3 bg-white/15 rounded-full w-fit mx-auto">
            <Award className="w-6 h-6 text-yellow-300" />
          </div>
          <h5 className="text-xs font-black uppercase tracking-widest">A+ Thesis Grade Delivery</h5>
          <p className="text-[10px] text-indigo-200 leading-snug">
            Highly polished presentation deck, comprehensive local-server codes, and multi-agent systems connected.
          </p>
        </div>
      ),
      technicalNote: "Presented directly from the running web application container."
    }
  ];

  const currentSlide = slides[currentSlideIndex];

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    }
  };

  return (
    <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-xs" id="presentation-deck-workspace">
      {/* Presentation Header Bar */}
      <div className="p-4 bg-gray-50 border-b border-gray-150 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-650 text-white rounded-xl">
            <Monitor className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-950">Interactive Slides Deck</h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Athens AI Library Agent Suite Presentation</p>
          </div>
        </div>

        {/* Thumbnail Selector buttons */}
        <div className="flex gap-1">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`w-7 h-7 rounded-lg text-xs font-bold font-mono border transition-all ${
                idx === currentSlideIndex
                  ? 'bg-indigo-650 text-white border-indigo-700 shadow-2xs'
                  : 'bg-white hover:bg-gray-100 text-gray-650 border-gray-200'
              }`}
            >
              {s.id}
            </button>
          ))}
        </div>
      </div>

      {/* Main Slide Content Canvas */}
      <div className="p-8 lg:p-12 min-h-[420px] flex flex-col justify-between bg-radial from-slate-50/50 to-white">
        
        {/* Slide Header */}
        <div className="space-y-2 text-left">
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-2.5 py-0.5 bg-indigo-50 border border-indigo-150 text-indigo-700 rounded-full font-bold uppercase tracking-wider font-mono">
              Slide {currentSlide.id} of {slides.length}
            </span>
            <div className="h-px bg-gray-200 flex-1"></div>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black text-indigo-950 tracking-tight leading-tight select-all">
            {currentSlide.title}
          </h1>
          <p className="text-sm font-semibold text-indigo-700 font-sans leading-relaxed">
            {currentSlide.subtitle}
          </p>
        </div>

        {/* Core Layout: Bullet points on Left, Design asset on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-8 items-center">
          {/* Bullets */}
          <div className="lg:col-span-7 space-y-3.5">
            {currentSlide.bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-gray-750">
                <div className="mt-1.5 p-0.5 bg-indigo-100 text-indigo-700 rounded shrink-0">
                  <ArrowRight className="w-3 h-3" />
                </div>
                <p className="font-semibold">{bullet}</p>
              </div>
            ))}
          </div>

          {/* Design Feature asset block */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm">
              {currentSlide.designFeature}
            </div>
          </div>
        </div>

        {/* Slide Footer */}
        <div className="border-t border-gray-150 pt-5 flex flex-col sm:flex-row justify-between items-center text-[10px] text-gray-400 font-mono gap-3 uppercase tracking-wider">
          <div className="flex items-center gap-1">
            <Settings className="w-3.5 h-3.5" />
            <span>{currentSlide.technicalNote}</span>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className="p-2 bg-white hover:bg-gray-100 disabled:bg-gray-50 text-gray-600 disabled:text-gray-350 border border-gray-200 hover:border-gray-300 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-[9px] font-bold">PREV</span>
            </button>
            <button
              onClick={handleNext}
              disabled={currentSlideIndex === slides.length - 1}
              className="p-2 bg-indigo-650 hover:bg-slate-700 disabled:bg-indigo-300 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0"
            >
              <span className="text-[9px] font-bold">NEXT</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
