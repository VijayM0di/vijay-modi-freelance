export const site = {
  name: "Vijay Modi",
  role: "Senior Forward Deployed AI Engineer",
  headline: "AI that does the paperwork, and knows when to ask.",
  tagline:
    "I build AI that reads your invoices, purchase orders and receipts, matches them, and passes only the doubtful ones to your team. I also build camera analytics and voice agents.",
  /** Add a Cal.com or Calendly link to show a "Book a call" button */
  bookingUrl: "",
  email: "vijaymodi2002@gmail.com",
  phone: "+91 9033701984",
  whatsapp: "919033701984",
  github: "https://github.com/VijayM0di",
  location: "Ahmedabad, India · Available remotely, worldwide",
  education: "B.Tech in Computer Science and Engineering, Nirma University (2020–2024)",
};

export const services = [
  {
    title: "Business process platforms",
    blurb:
      "One place where work comes in, AI handles the routine and your people approve the unusual cases, with dashboards to show what is happening. Built with FastAPI, Next.js, PostgreSQL and Docker.",
  },
  {
    title: "Invoices and finance paperwork",
    blurb:
      "Matching invoices to purchase orders and goods receipts, signing up new vendors, vendor portals connected to your ERP system and exports your auditors can check.",
  },
  {
    title: "Chat and voice assistants",
    blurb:
      "Assistants that answer from your own documents, get tasks done in your other tools and speak with customers on calls. This covers RAG, AI agents and voice AI.",
  },
  {
    title: "Camera analytics",
    blurb:
      "Software that watches live camera feeds and raises an alert when something unsafe happens, with models trained for the job and tuned to run fast on GPUs.",
  },
];

export const offers = [
  {
    title: "Pilot",
    blurb:
      "I test one document process on a sample of your own files. You see what the AI reads correctly, and where a person is still needed, before you commit to a full build.",
  },
  {
    title: "Build",
    blurb:
      "I build the working system: document reading, your matching rules, a list of items for your team to review, links to your accounting or ERP software and setup on your own infrastructure.",
  },
  {
    title: "Support",
    blurb: "After launch I monitor it, fix reading mistakes and add new document types.",
  },
];

export type Project = {
  id: string;
  name: string;
  domain: string;
  summary: string;
  work: string[];
  result: string;
  tags: string[];
  /** Shown only when confirmed, e.g. "Solo build" or "Team project" */
  role?: string;
  /** Featured projects are shown as full case studies and need a problem statement */
  featured?: boolean;
  problem?: string;
  /** Path to a clip in /public, e.g. "/videos/vision.mp4" */
  video?: string;
};

export const projects: Project[] = [
  {
    id: "accounts-payable",
    name: "Accounts Payable Autopilot",
    domain: "Finance automation · Document AI",
    featured: true,
    problem:
      "Checking every invoice against its purchase order and goods receipt by hand is slow and easy to get wrong, and vendors have no simple way to send invoices in or check their status.",
    summary:
      "Takes a vendor from sign-up to an invoice that is ready to pay. AI does the checking, and people step in only when something does not match.",
    work: [
      "AI that reads invoices, purchase orders, goods receipts, contracts and quality reports",
      "Two-way and three-way matching with deduction rules, a screen for sorting out mismatches, access by role, service deadlines, payment batches and an AI helper",
      "A vendor portal and secure API with one-time-password login, invoice upload, status tracking and ERP lookups",
      "Step-by-step vendor sign-up that reads identity (KYC) documents, fills in the form, flags anything that does not match and waits for an admin to approve",
    ],
    result: "Hand matching is replaced by one flow: upload, automatic checks, review of mismatches, then payment.",
    tags: ["Document AI", "FastAPI", "Next.js", "Gemini", "SAP", "Docker"],
  },
  {
    id: "reconciliation",
    name: "Finance Reconciliation Engine",
    domain: "Finance operations · ERP data",
    featured: true,
    problem:
      "A finance team matched customer invoices, goods receipts and supplier invoices by hand, with records split between an old system and a new one.",
    summary:
      "Matches the buyer's records against the supplier's invoices automatically, even when the data comes partly from the old ERP system and partly from the new one.",
    work: [
      "Several matching methods and a set of rules covering data from before and after the system change",
      "A workspace where staff work through queues of mismatches and export the results",
      "Access controlled by role, and AI-written insights on the results",
    ],
    result: "Instead of joining spreadsheets, the team gets three clear lists: matched, mismatched and needs follow-up.",
    tags: ["SAP", "FastAPI", "Next.js", "PostgreSQL", "Keycloak"],
  },
  {
    id: "command-center-starter",
    name: "AI Command Center Starter",
    domain: "Automation platform template",
    summary:
      "A ready-made starting point for business apps that use AI. Login, user roles, a history of who did what, AI rules and a manager's screen are there from day one.",
    work: [
      "A FastAPI, Next.js and PostgreSQL template with role permissions, an audit log, database migrations and a Docker Compose setup",
      "Building blocks for AI rules, insights and manager views",
      "Turned the template into a helpdesk with a mailbox, live chat, a knowledge base and voice",
    ],
    result: "New projects start from a working app instead of a blank page.",
    tags: ["FastAPI", "Next.js", "Keycloak", "Docker"],
  },
  {
    id: "knowledge-assistant",
    name: "Healthcare Knowledge and Sales Assistant",
    domain: "Conversational AI · Healthcare",
    summary:
      "A chat assistant for pharma and healthcare sales teams. It answers product questions from your own documents or a web page you share, and can act for you, for example by sending an email.",
    work: [
      "Answers from your documents: it works out what you are asking, rewords the question and searches by meaning",
      "Answers from the web: share a link, it reads the page and you can ask about it",
      "Sends email through MCP and runs other tools through n8n workflows",
      "A medical search API tuned for clinical language, which ranks the best passages and cites the page they came from",
      "Voice navigation, audio analysis and an app for handling prescriptions, hosted on Azure",
    ],
    result: "About 70% less manual work in the healthcare tasks it covered, and about 30% higher staff efficiency.",
    tags: ["RAG", "LangGraph", "MCP", "n8n", "ChromaDB", "Azure"],
  },
  {
    id: "vision-safety",
    name: "Industrial Vision Safety Platform",
    domain: "Computer vision · Live video",
    featured: true,
    problem: "Industrial sites needed to spot unsafe moments faster and more accurately.",
    summary:
      "Watches live camera feeds at industrial sites and raises an alert when a safety or traffic rule is broken.",
    work: [
      "Safety: missing protective gear, people under hanging loads or close to moving vehicles or water edges, and entry into restricted areas",
      "Traffic: wrong turns, U-turns, speeding, no-entry and parking violations, accidents and vehicle counts",
      "People: counting and tracking, face recognition and spotting snatch theft",
      "A custom-trained YOLO model for each job, with Deep SORT to follow each person or vehicle",
      "Moved the processing from CPU to GPU, with Cython, so tracking keeps up with live camera streams",
    ],
    result:
      "Video processing went from about 5 to 25 frames a second, incidents were answered about 40% faster and monitoring accuracy improved by about 35%.",
    tags: ["YOLO", "Deep SORT", "Cython", "GPU", "RTSP"],
  },
  {
    id: "demand-forecasting",
    name: "Pharma Demand Forecasting Engine",
    domain: "Data engineering · Forecasting",
    summary:
      "Turns pharmacy receipts, even handwritten ones, into clean sales data, then predicts what will be needed next.",
    work: [
      "Reads receipt photos and handwritten bills into a SQL database",
      "Cleans and prepares the sales data for forecasting",
      "Compares Prophet, LightGBM, SARIMAX, TabPFN and a custom PyTorch model side by side",
      "Tunes the models and produces reports automatically",
    ],
    result: "Forecasts became about 20% more accurate, and manual analysis time fell by about 60%.",
    tags: ["OCR", "ETL", "SQL", "PyTorch", "Time series"],
  },
  {
    id: "conversational-analytics",
    name: "Conversational Analytics Platform",
    domain: "Business intelligence · GenAI",
    summary: "Ask a question about your business data in plain English and get the answer as SQL, charts and reports.",
    work: [
      "Built on an open-source engine for asking questions of business data (GenBI)",
      "Looks up the table structure and business terms first, so the SQL it writes fits the data",
      "Works with hosted or local AI models, including OpenAI, Gemini, Anthropic, Bedrock and Ollama",
      "A chat screen for questions, charts and reports",
    ],
    result: "About 60% less manual reporting work.",
    tags: ["GenBI", "Text-to-SQL", "RAG"],
  },
  {
    id: "voice-agents",
    name: "Real-Time Voice Agent Platform",
    domain: "Voice AI",
    summary:
      "AI voice agents that talk with callers, answer from your knowledge base and get tasks done during the call.",
    work: [
      "Built on an open-source voice agent framework",
      "Fast answer lookup with Qdrant on self-hosted servers",
      "n8n workflows that call other systems, update the CRM and record details from the call",
    ],
    result: "Answers are looked up in 0.3 to 0.6 seconds, and the agents work day and night, so fewer leads are missed.",
    tags: ["Voice AI", "RAG", "Qdrant", "n8n"],
    role: "Team project · I mentored one developer",
  },
  {
    id: "conversation-safety",
    name: "Conversation Safety Shield",
    domain: "Online safety · Language AI",
    summary:
      "Checks chat messages as they are sent and flags abuse, rising anger, signs that someone may be in crisis and content unsuitable for their age.",
    work: [
      "Detects several kinds of abuse using a BERT language model",
      "Notices when a conversation is heating up, using rules and machine learning together",
      "Grades signs of crisis by severity and shows where to get help",
      "Filters content by age, with a Flask web screen and Docker deployment",
    ],
    result: "Four safety checks running together in one place.",
    tags: ["BERT", "NLP", "Flask", "Docker"],
  },
  {
    id: "multi-agent",
    name: "Multi-Agent Assistant Toolkit",
    domain: "Agent orchestration",
    summary:
      "One AI agent takes each request, hands it to the right specialist agent and remembers the conversation.",
    work: [
      "A supervisor built in LangGraph that routes requests and saves the conversation",
      "Healthcare and travel assistants that look up records and policies",
      "Small specialist agents for maths and text tasks",
    ],
    result: "New agents can be added without rewriting the ones already there.",
    tags: ["LangGraph", "Gemini", "AI agents"],
  },
  {
    id: "test-prep",
    name: "Adaptive Test Preparation Platform",
    domain: "Education technology",
    summary:
      "A learning platform for school students, with tests that adjust to each student, progress by topic, study plans and six kinds of user accounts.",
    work: [
      "Worked on the API, web app, AI service and marketing website",
      "Reviewed the codebase and wrote a list of fixes in order of priority",
      "Fixed security and payment bugs and checked them with end-to-end tests",
    ],
    result: "The most urgent security and checkout problems were fixed and tested.",
    tags: ["Next.js", "TypeScript", "MongoDB", "FastAPI", "Playwright"],
  },
  {
    id: "personal-assistant",
    name: "Personal AI Engineering Assistant",
    domain: "Developer automation",
    summary:
      "My own assistant for everyday engineering work. It scans projects, keeps track of tasks and priorities, and remembers what it learns.",
    work: [
      "A plugin for Claude Code, an AI coding tool, with long-term memory",
      "Custom MCP servers that connect it to documents, notes, metrics, tasks and project scans",
      "A scheduled routine that improves how it works",
    ],
    result: "Daily engineering routines run from one assistant that remembers context between them.",
    tags: ["MCP", "Claude Code", "Automation"],
    role: "Solo build",
  },
  {
    id: "agent-lab",
    name: "Agent Framework and Model Lab",
    domain: "Applied research",
    summary:
      "Hands-on testing of AI agent tools and models, to find which are ready for real database and support work.",
    work: [
      "Tested AutoGen, CrewAI, Google ADK, smolagents and LangGraph on answering questions from data, and noted where each fell short",
      "Compared models at turning plain questions into SQL",
      "Built chatbots with PyTorch, Flask and AI models running locally through Ollama",
      "Ran open-source models on GPUs in cloud notebooks",
    ],
    result: "A written record of which tools to use, which to avoid and why.",
    tags: ["AI agents", "Text-to-SQL", "Ollama", "PyTorch"],
  },
];

export const journey = [
  {
    when: "Apr 2026 – Present",
    where: "Enterprise AI company",
    what: "Senior Forward Deployed AI Engineer. Automating accounts payable and reconciliation, and building reusable AI platforms.",
  },
  {
    when: "Feb 2026 – Present",
    where: "AI delivery contract",
    what: "Building AI pipelines from start to finish, solving client problems as they come up and shipping features.",
  },
  {
    when: "Nov 2025 – Jan 2026",
    where: "Voice AI company",
    what: "A voice agent platform with fast answer lookup and automated workflows.",
  },
  {
    when: "Jun 2024 – Oct 2025",
    where: "AI solutions company",
    what: "Led a team of 14 across healthcare, safety, forecasting, analytics and agent projects.",
  },
  {
    when: "2023 – 2024",
    where: "Research and analytics internships",
    what: "Tools for space research, data analysis for businesses and vehicle detection studies for government.",
  },
];

export const proofs = [
  { label: "Less manual work", value: "~70%", note: "In healthcare tasks" },
  { label: "Faster video processing", value: "5→25 FPS", note: "Frames a second, safety cameras" },
  { label: "More accurate forecasts", value: "~20%", note: "Pharmacy demand" },
  { label: "To find an answer", value: "0.3–0.6s", note: "During voice calls" },
];
