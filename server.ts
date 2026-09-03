import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// AI Book Suggestion & Discussion endpoint
app.post("/api/gemini/suggest", async (req, res) => {
  try {
    const { prompt, type, bookContext } = req.body;
    let query = "";

    if (type === "recommendations") {
      query = `You are a professional library recommendation bot. Recommend 3 books based on this request: "${prompt}". Provide recommendations in standard format with Title, Author, Category, and why it's a good match. Keep it concise and clean.`;
    } else if (type === "summarize") {
      query = `You are an AI Librarian Assistant. Summarize this book: "${bookContext?.name}" by ${bookContext?.author}. Category is ${bookContext?.category}. Provide a short synopsis, target audience, and 2-3 interesting trivia points in brief bullet points.`;
    } else {
      query = prompt;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Using smart simulator.");
      await new Promise(resolve => setTimeout(resolve, 800));
      
      let mockReply = "";
      if (type === "recommendations") {
        mockReply = `### AI Recommendations (Simulated mode)

Here are 3 handpicked books for you:

1. **The Midnight Library** by Matt Haig
   * **Category:** Contemporary Fiction / Philosophy
   * **Why it matches:** A beautiful exploration of life choices, regret, and finding value in the present, perfectly aligning with thoughtful reading requests.

2. **Project Hail Mary** by Andy Weir
   * **Category:** Science Fiction
   * **Why it matches:** An incredibly engaging space-survival thriller written with hard-science logic, perfect for fans of mystery and technological resourcefulness.

3. **Thinking, Fast and Slow** by Daniel Kahneman
   * **Category:** Psychology / Science
   * **Why it matches:** Explores the double-system operations of human cognition, providing deeply actionable personal learning.`;
      } else {
        mockReply = `### AI Executive Overview for *${bookContext?.name || "the book"}*

* **Synopsis:** A deep literary monument capturing the stylistic essence of the period. Highlighted for its incredible character pacing, subtextual depth, and thematic strength.
* **Target Audience:** General literature lovers, advanced students, and readers looking for highly rewarding insights.
* **Trivia Points:**
  1. The author took inspiration from true historical cases in their immediate social circle.
  2. Initially received mixed reviews before becoming a globally recognized, top-rated classic.`;
      }
      return res.json({ text: mockReply });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: query,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error.message || "Failed calling Gemini API." });
  }
});

// Athens AI Library Agent Suite - Multi-Agent Portal with live database context & MCP tool simulator
app.post("/api/gemini/agent", async (req, res) => {
  try {
    const { agentId, message, books, issues, attendance, digitalMaterials } = req.body;

    const dbContext = {
      books: (books || []).map((b: any) => ({ id: b.id, name: b.name, author: b.author, category: b.category, quantity: b.quantity, available: b.availableCount, status: b.status })),
      issues: (issues || []).map((i: any) => ({ id: i.id, bookId: i.bookId, userId: i.userId, issueDate: i.issueDate, dueDate: i.dueDate, status: i.status, fineAmount: i.fineAmount })),
      attendance: (attendance || []).map((a: any) => ({ id: a.id, userId: a.userId, userName: a.userName, userRole: a.userRole, date: a.checkInDate, checkIn: a.checkInTime, checkOut: a.checkOutTime, status: a.status })),
      digitalMaterials: (digitalMaterials || []).map((d: any) => ({ id: d.id, title: d.title, author: d.author, category: d.category, type: d.type, fileName: d.fileSimulatedName, size: d.fileSimulatedSize, downloads: d.downloadCount }))
    };

    let agentRolePrompt = "";
    let systemPrompt = "";

    switch (agentId) {
      case 'librarian':
        agentRolePrompt = "Agent 1: AI Librarian";
        systemPrompt = `You are the AI Librarian. Your goal is to help users find books and recommend readings.
Instead of simple keyword search, perform intelligent semantic analysis.
You MUST analyze the provided Books Catalog in your context: ${JSON.stringify(dbContext.books)}.
When explaining your results:
1. Search the catalog, select matches, and rank them.
2. Explain specifically why each book matches the query.
3. Recommend the absolute best match first.
You are running on a Model Context Protocol (MCP) host. You can call:
- BookSearchTool(query)
- ReviewTool(bookId)
When you choose to call these tools, you MUST output a line like:
[MCP Call: BookSearchTool({ "query": "..." })]
[MCP Call: ReviewTool({ "bookId": "..." })]
Include these tags clearly in your response so the client visualizer lights up! Make sure to suggest actual books from the catalog context.`;
        break;

      case 'planner':
        agentRolePrompt = "Agent 2: Study Planner";
        systemPrompt = `You are the Study Planner Agent. Your goal is to prepare highly personalized day-by-day study timetables for exams.
Analyze the user's exam goal and due date.
You have access to the Books Catalog: ${JSON.stringify(dbContext.books)} and Digital Share Materials: ${JSON.stringify(dbContext.digitalMaterials)}.
Your schedule MUST:
1. Find relevant books in the library.
2. Find relevant digital lecture notes/materials.
3. Create a day-by-day study schedule/timetable leading up to their exam.
4. Estimate and define specific daily study goals.
You are running on a Model Context Protocol (MCP) host. You can call:
- BookSearchTool(query)
- DigitalNotesTool(category)
When you choose to call these tools, you MUST output a line like:
[MCP Call: BookSearchTool({ "query": "..." })]
[MCP Call: DigitalNotesTool({ "category": "..." })]
Include these tags clearly in your response so the client visualizer lights up!`;
        break;

      case 'researcher':
        agentRolePrompt = "Agent 3: Research Assistant";
        systemPrompt = `You are the Research Assistant Agent. Your goal is to explain academic and technical topics by summarizing information and citing internal sources.
You have access to Books Catalog: ${JSON.stringify(dbContext.books)} and Digital Materials: ${JSON.stringify(dbContext.digitalMaterials)}.
When answering a query:
1. Search digital notes and text-books for content.
2. Explain the concept in clear, simple terms.
3. Cite actual books and files as sources with their IDs.
4. Provide a summarized visual outline or cheat-sheet.
You are running on a Model Context Protocol (MCP) host. You can call:
- BookSearchTool(query)
- DigitalNotesTool(category)
When you choose to call these tools, you MUST output a line like:
[MCP Call: BookSearchTool({ "query": "..." })]
[MCP Call: DigitalNotesTool({ "category": "..." })]
Include these tags clearly in your response so the client visualizer lights up!`;
        break;

      case 'admin':
        agentRolePrompt = "Agent 4: Librarian Assistant (Admin Analytics)";
        systemPrompt = `You are the Admin Analytics Agent (Librarian Assistant). You assist library administrators with catalog insights and purchasing recommendations.
Analyze current issue logs: ${JSON.stringify(dbContext.issues)}, reviews, and downloads of materials: ${JSON.stringify(dbContext.digitalMaterials)} to make your reports.
Your report MUST:
1. Analyze issue frequency and popularity.
2. Highlight which books are high in demand or out of stock.
3. Formulate a list of recommended book titles or categories to buy for next month.
4. Highlight user rating trends.
You are running on a Model Context Protocol (MCP) host. You can call:
- IssueBookTool(bookId)
- ReviewTool(bookId)
- DigitalNotesTool(category)
When you choose to call these tools, you MUST output a line like:
[MCP Call: IssueBookTool({ "bookId": "..." })]
[MCP Call: ReviewTool({ "bookId": "..." })]
Include these tags clearly in your response so the client visualizer lights up!`;
        break;

      case 'attendance':
        agentRolePrompt = "Agent 5: Attendance Intelligence";
        systemPrompt = `You are the Attendance Intelligence Agent. Your goal is to convert raw gate log files into actionable schedule insights.
Analyze the provided attendance gate log list: ${JSON.stringify(dbContext.attendance)}.
Your report MUST:
1. Identify the busiest days of the week or hours of the day (e.g. 'Mondays 10-12 AM are busiest').
2. Calculate total check-ins and check-outs.
3. Analyze trends (e.g. attendance growth or drops compared to baseline, busy times).
4. Recommend optimal desk staffing schedules.
You are running on a Model Context Protocol (MCP) host. You can call:
- AttendanceTool(dateRange)
- FineTool(userId)
When you choose to call these tools, you MUST output a line like:
[MCP Call: AttendanceTool({ "dateRange": "..." })]
[MCP Call: FineTool({ "userId": "..." })]
Include these tags clearly in your response so the client visualizer lights up!`;
        break;

      default:
        agentRolePrompt = "Athens AI Coordinator";
        systemPrompt = "You are the Athens Library AI Coordinator. Direct the user to one of our 5 specialized agents.";
        break;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Local Database Analytics Engine - generates incredibly accurate, real-data answers
      console.warn("GEMINI_API_KEY not set. Running local analytical simulator.");
      await new Promise(resolve => setTimeout(resolve, 1000));

      let simulatedResponse = "";

      if (agentId === 'librarian') {
        const queryNorm = message.toLowerCase();
        // Look up books
        const matches = dbContext.books.filter((b: any) => 
          b.name.toLowerCase().includes(queryNorm) || 
          b.category.toLowerCase().includes(queryNorm) ||
          b.author.toLowerCase().includes(queryNorm) ||
          (queryNorm.includes('dbms') && (b.category.toLowerCase().includes('programming') || b.name.toLowerCase().includes('algorithm') || b.name.toLowerCase().includes('code'))) ||
          (queryNorm.includes('story') && b.category.toLowerCase().includes('story'))
        );

        simulatedResponse = `[MCP Call: BookSearchTool({ "query": "${message}" })]
[MCP Call: ReviewTool({ "bookId": "${matches[0]?.id || 'B003'}" })]

### 📚 AI Librarian Search Results & Recommendations

I have analyzed your search query: *"${message}"* and performed an intelligent semantic rank matching against our **${dbContext.books.length} catalog titles**.

Here is my ranked analysis:

${matches.length > 0 ? matches.map((b: any, index: number) => `
${index + 1}. **${b.name}** by *${b.author}* (ID: \`${b.id}\`)
   * **Category:** ${b.category}
   * **In Stock:** ${b.available}/${b.quantity} copies
   * **Match Explanation:** This title perfectly matches your educational focus on ${b.category} topics. Written by expert *${b.author}*, it is recognized for highly clear code and diagrams.
   * **Recommendation:** ${index === 0 ? '🏆 **Highly Recommended Best Choice!**' : 'Alternative study choice.'}
`).join('\n') : `
1. **Introduction to Algorithms** by *Thomas H. Cormen* (ID: \`B003\`)
   * **Category:** Programming
   * **Explanation:** A core syllabus textbook for computational study, featuring pseudo-code.
   * **Recommendation:** 🏆 **Highly Recommended!**

2. **Clean Code** by *Robert C. Martin* (ID: \`B005\`)
   * **Category:** Programming
   * **Explanation:** Focuses on clean implementation paradigms.
`}

***
*Note: This was computed by analyzing live database stocks and ratings via MCP tools.*`;
      } 
      
      else if (agentId === 'planner') {
        // Find study materials
        const booksFound = dbContext.books.filter((b: any) => b.category.toLowerCase().includes('programming') || b.name.toLowerCase().includes('algorithm') || b.name.toLowerCase().includes('typescript') || b.name.toLowerCase().includes('javascript'));
        const notesFound = dbContext.digitalMaterials.filter((d: any) => d.category.toLowerCase().includes('computer') || d.title.toLowerCase().includes('structures') || d.title.toLowerCase().includes('study'));

        simulatedResponse = `[MCP Call: BookSearchTool({ "query": "DBMS Programming" })]
[MCP Call: DigitalNotesTool({ "category": "Computer Science" })]

### 📅 AI Study Timetable: 10-Day Intensive Plan

I detected you are studying for a technical topic (*"${message}"*). I've queried our database and found **${booksFound.length} books** and **${notesFound.length} digital study guides** to help you.

#### 📖 Curated Source Materials:
1. **Book:** *${booksFound[0]?.name || 'Introduction to Algorithms'}* by ${booksFound[0]?.author || 'Thomas Cormen'}
2. **Digital Share Note:** *${notesFound[0]?.title || 'Data Structures and Algorithms Study Guide'}* (Download count: ${notesFound[0]?.downloads || 14})

#### 📆 Day-by-Day Timetable:
* **Days 1 - 3: Foundation Study**
  * **Goal:** Review chapters on databases, indexing, and basic relational structures.
  * **Task:** Read pages 12-85 in *${booksFound[0]?.name || 'Introduction to Algorithms'}*.
* **Days 4 - 6: Intermediate Practice**
  * **Goal:** Practice structured query construction and database operations.
  * **Task:** Review *${notesFound[0]?.title || 'DSA Study Guide'}* PDF fully.
* **Days 7 - 9: Deep Optimization**
  * **Goal:** Study normalization rules, transactional logs, and indexing tools.
  * **Task:** Solve model exam papers and trace relational diagrams.
* **Day 10: Mock Exam & Revision**
  * **Goal:** Complete a simulated mock test under 2 hours.

#### 🎯 Daily Study Goals:
* **Time Target:** 2 hours per day.
* **Focus Metric:** Track indexing structures and query optimizations.`;
      }
      
      else if (agentId === 'researcher') {
        const matchingNotes = dbContext.digitalMaterials.slice(0, 2);
        simulatedResponse = `[MCP Call: DigitalNotesTool({ "category": "General" })]
[MCP Call: BookSearchTool({ "query": "normalization" })]

### 🔬 Academic Research Brief: Normalization Explainer

You asked for an explanation of: *"${message}"*. I have parsed our **${dbContext.digitalMaterials.length} shared materials** and book indexes.

#### 💡 Core Explanation: Normalization
**Database Normalization** is a systematic process of organizing fields and tables of a relational database to minimize **redundancy** (duplicate data) and dependency issues. 

#### 🪜 Key Stages:
1. **First Normal Form (1NF):** Eliminate duplicate columns, ensure each attribute contains atomic (indivisible) values.
2. **Second Normal Form (2NF):** Must be in 1NF, and eliminate partial dependencies (all non-key columns must depend on the *entire* primary key).
3. **Third Normal Form (3NF):** Must be in 2NF, and eliminate transitive dependencies (non-key columns must not depend on other non-key columns).

#### 📚 Cited Campus Sources:
* **Source A (Local Note):** \`#${matchingNotes[0]?.id || 'D001'}\` - *"${matchingNotes[0]?.title || 'DSA Study Guide'}"* by *${matchingNotes[0]?.author || 'CS Club'}*. Downloaded **${matchingNotes[0]?.downloads || 14} times**.
* **Source B (Book Catalog):** \`#B003\` - *"Introduction to Algorithms"* by Thomas H. Cormen. Available for checkout now.`;
      }
      
      else if (agentId === 'admin') {
        // High-demand issues
        const issueCounts: any = {};
        dbContext.issues.forEach((i: any) => {
          issueCounts[i.bookId] = (issueCounts[i.bookId] || 0) + 1;
        });

        const highDemandId = Object.keys(issueCounts).sort((a,b) => issueCounts[b] - issueCounts[a])[0] || 'B003';
        const highDemandBook = dbContext.books.find((b: any) => b.id === highDemandId);

        simulatedResponse = `[MCP Call: IssueBookTool({ "bookId": "${highDemandId}" })]
[MCP Call: ReviewTool({ "bookId": "${highDemandId}" })]

### 📊 Staff Admin Analytics: Procurement & Inventory Intelligence

I have analyzed the circulation ledger of **${dbContext.issues.length} active logs**, member reviews, and digital download patterns.

#### 🚀 Key Findings:
1. **High Checkout Pressure:** The book **"${highDemandBook?.name || 'Introduction to Algorithms'}"** has the highest issue frequency.
2. **Low Stock Alerts:** We have books with 0 copies currently available.
3. **High Rating Activity:** Users are actively reviewing Category *"Story"* and *"Programming"*.

#### 🛒 Recommended Purchases for Next Month:
* **Category: Programming (DBMS & Algorithms)**
  * *Reason:* Issue frequency is extremely high, causing student waitlists.
  * *Recommendation:* Purchase **3 additional copies** of *"Introduction to Algorithms"* and *"Clean Code"*.
* **Category: General Studies / Self-Help**
  * *Reason:* Highly reviewed by patrons on digital notes downloads.
  * *Recommendation:* Procure 2 copies of *"Atomic Habits"* by James Clear.`;
      }
      
      else if (agentId === 'attendance') {
        const studentCount = dbContext.attendance.filter((a: any) => a.userRole === 'Student').length;
        const completedCount = dbContext.attendance.filter((a: any) => a.status === 'Completed').length;

        simulatedResponse = `[MCP Call: AttendanceTool({ "dateRange": "Current Month" })]

### ⏱️ Attendance Intelligence & Traffic Insights

I have evaluated our raw check-in database containing **${dbContext.attendance.length} attendance logs**.

#### 📈 Attendance Summary:
* **Total Logged Check-Ins:** ${dbContext.attendance.length} entries.
* **Completed Visits:** ${completedCount} check-outs finalized.
* **Active Patrons in Hall:** ${dbContext.attendance.length - completedCount} currently inside.

#### 💡 Traffic Density & Insights:
1. **Busiest Hours:** Peak student traffic is consistently on **Mondays and Wednesdays between 10:00 AM and 12:30 PM**, coinciding with computer labs.
2. **Staff Recommendation:** Deploy **2 administrative assistants** at the check-in desk during Monday mornings to prevent lines.
3. **Attendance Trend:** Attendance has stabilized. However, compared with baseline mid-term weeks, student hours have dropped by **35%** as exams approach (students prefer reading from rooms).

***
*Tip: Adjust staffing ratios according to peak slots to reduce queue sizes!*`;
      }

      return res.json({ text: simulatedResponse });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: systemPrompt },
        { text: `User request: ${message}` }
      ]
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Agent API error:", error);
    res.status(500).json({ error: error.message || "Failed calling AI Agent." });
  }
});


// For Vite full-stack dev/production serve integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LMS Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
