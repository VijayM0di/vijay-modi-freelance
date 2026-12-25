// How each project works, step by step. Every step restates something in content.ts.

export type Step = { title: string; detail: string };

/** Projects whose steps describe the work done, not how a product runs */
export const approaches = new Set(["test-prep", "agent-lab"]);

export const flows: Record<string, Step[]> = {
  "accounts-payable": [
    { title: "Vendor signs up", detail: "Their KYC documents are read, the form is filled in and an admin approves." },
    { title: "Invoices arrive", detail: "Through the vendor portal or a secure API." },
    { title: "AI reads them", detail: "Invoices, orders, receipts, contracts and quality reports become data." },
    { title: "Matching", detail: "Each invoice is checked against the order and goods receipt, with deduction rules." },
    { title: "Review and pay", detail: "People look only at mismatches, then payments go out in batches." },
  ],
  reconciliation: [
    { title: "Collect the data", detail: "Records exported from the old and new ERP systems." },
    { title: "Match", detail: "Several matching methods and rules cover both sets." },
    { title: "Sort", detail: "Each item is marked matched, mismatched or needs follow-up." },
    { title: "Resolve", detail: "Staff clear the mismatches, helped by AI insights, and export the results." },
  ],
  "command-center-starter": [
    { title: "Start from the template", detail: "FastAPI, Next.js, PostgreSQL and Docker Compose, already connected." },
    { title: "Secure it", detail: "Login, user roles and a history of actions from day one." },
    { title: "Add AI", detail: "Modules for AI rules, insights and manager views." },
    { title: "Adapt it", detail: "For example, into a helpdesk with a mailbox, live chat and knowledge base." },
  ],
  "knowledge-assistant": [
    { title: "Ask a question", detail: "It works out what you mean and rewords the question." },
    { title: "Look it up", detail: "It searches your documents, or reads a web page you share." },
    { title: "Answer", detail: "The medical search picks the best passages and cites the page." },
    { title: "Act", detail: "It can send an email through MCP, or run other tools through n8n." },
  ],
  "vision-safety": [
    { title: "Camera feeds", detail: "Live video streams (RTSP) from industrial sites." },
    { title: "Detect", detail: "Custom-trained YOLO models find what matters in each frame." },
    { title: "Track", detail: "Deep SORT gives each person and vehicle an ID and follows it." },
    { title: "Apply rules", detail: "Speeding, U-turns, missing protective gear and more." },
    { title: "Alert", detail: "The alert is raised while the problem is still happening." },
  ],
  "demand-forecasting": [
    { title: "Receipts", detail: "Photos and handwritten bills from pharmacies." },
    { title: "Read", detail: "Each one becomes rows in a database." },
    { title: "Prepare", detail: "The sales data is cleaned and shaped for forecasting." },
    { title: "Compare models", detail: "Prophet, LightGBM, SARIMAX, TabPFN and PyTorch, side by side." },
    { title: "Forecast", detail: "Models are tuned and reports produced automatically." },
  ],
  "conversational-analytics": [
    { title: "Ask in English", detail: "Type a question about your business data." },
    { title: "Find context", detail: "It looks up the right tables and what your business terms mean." },
    { title: "Write SQL", detail: "An AI model writes a database query that fits your data." },
    { title: "Show", detail: "The answer comes back as charts and reports." },
  ],
  "voice-agents": [
    { title: "Caller speaks", detail: "The agent holds a natural conversation." },
    { title: "Find the answer", detail: "It searches the knowledge base in 0.3 to 0.6 seconds." },
    { title: "Act", detail: "It calls other systems and updates the CRM during the call." },
    { title: "Record", detail: "Call details are saved, so fewer leads are missed." },
  ],
  "conversation-safety": [
    { title: "Message", detail: "Someone sends a chat message." },
    { title: "Check for abuse", detail: "A BERT language model looks for several kinds of abuse." },
    { title: "Watch the chat", detail: "Rules and machine learning notice rising anger or signs of crisis." },
    { title: "Check the age", detail: "Content is filtered to suit the reader's age." },
    { title: "Flag and help", detail: "Problems are graded by severity, with help resources." },
  ],
  "multi-agent": [
    { title: "Request", detail: "A user asks for something." },
    { title: "Supervisor", detail: "One agent decides which specialist should handle it." },
    { title: "Specialist", detail: "The healthcare, travel, maths or text agent does the work." },
    { title: "Remember", detail: "The conversation is saved for the next message." },
  ],
  "test-prep": [
    { title: "Review", detail: "Read through the API, web app, AI service and marketing site." },
    { title: "Prioritise", detail: "Put the problems in order of priority." },
    { title: "Fix", detail: "Fixed the security and payment bugs." },
    { title: "Test", detail: "Checked the fixes with end-to-end tests." },
  ],
  "personal-assistant": [
    { title: "Scan", detail: "It looks through engineering projects." },
    { title: "Track", detail: "It keeps tasks and priorities, through custom MCP servers." },
    { title: "Remember", detail: "It records what it learns for next time." },
    { title: "Improve", detail: "A scheduled routine refines how it works." },
  ],
  "agent-lab": [
    { title: "One task", detail: "Give every tool the same data question." },
    { title: "Try frameworks", detail: "AutoGen, CrewAI, Google ADK, smolagents and LangGraph." },
    { title: "Compare models", detail: "See which models write good SQL." },
    { title: "Write it down", detail: "Record where each fell short and what to use instead." },
  ],
};
