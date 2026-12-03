/*
 * ISI WEBSITE — satu-satunya tempat semua teks, link, dan gambar.
 *
 * Cara mengganti placeholder:
 *   Setiap PH("...") adalah placeholder (tampil sebagai kotak garis putus-putus).
 *   Ganti PH("...") dengan nilai asli, contoh:
 *     photo: { src: PH("Your photo"), alt: "..." }
 *   menjadi
 *     photo: { src: "assets/img/hafidz.webp", alt: "..." }
 *   Gambar taruh di folder assets/img/. Teks cukup ditulis di antara tanda kutip.
 *   Daftar lengkap placeholder ada di README.md.
 */
(function () {
  var PH = window.PF.lib.PH;
  var cert = function (title, org, date, desc, tags) {
    return { kind: "cert", title: title, org: org, date: date, desc: desc, tags: tags || [], link: null,
             image: { src: PH("Certificate image"), alt: title + " certificate" } };
  };
  var role = function (title, org, date, desc, tags) {
    return { kind: "role", title: title, org: org, date: date, desc: desc, tags: tags || [], link: null, image: null };
  };

  window.PORTFOLIO = {
    person: {
      name: "Ahmad Hafidz Zein",
      shortName: "Hafidz",
      headline: "Accounting Student @ UNDIP · Aspiring Financial & Business Analyst",
      location: "Semarang, Indonesia",
      timeZone: "Asia/Jakarta",
      roles: ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"],
      photo: { src: PH("Your photo (no background)"), alt: "Portrait of Ahmad Hafidz Zein" },
      cv: PH("CV PDF"),
      links: {
        linkedin: "https://www.linkedin.com/in/hafidzzeinn",
        github: "https://github.com/hafidzzein",
        email: PH("Email address")
      }
    },

    fields: [
      {
        id: "finance", label: "Finance", page: "finance.html", doorColor: "#1f3a6b", plaque: "FINANCE",
        summary: "Market and company analysis grounded in Bloomberg training: macro indicators, valuation, fixed income, ESG and technical analysis.",
        highlights: [
          "4 Bloomberg certifications (BMC, Finance Fundamentals, Spreadsheet Analysis, ESG)",
          "Bloomberg Global Trading Challenge 2026",
          "Company research, bond & rates analysis on the Bloomberg Terminal",
          "Technical analysis: trends, chart patterns, indicators",
          "Financial data modelling in Excel"
        ],
        items: [
          cert("Bloomberg Market Concepts", "Bloomberg", "Sep 2026", "Macroeconomic indicators, global economic dynamics and the main asset classes.", ["Macro", "Markets"]),
          cert("Bloomberg Finance Fundamentals", "Bloomberg", "2026", "Core financial principles, valuation and market analysis.", ["Valuation"]),
          cert("Bloomberg Spreadsheet Analysis", "Bloomberg", "Aug 2026", "Pulling Bloomberg data into Excel and building financial data models.", ["Excel", "Modelling"]),
          cert("Environmental, Social & Governance (ESG)", "Bloomberg", "2026", "How sustainability factors and metrics shape investment decisions.", ["ESG"]),
          cert("Bloomberg Global Trading Challenge 2026", "Bloomberg", "2026", "Global student trading competition.", ["Trading"]),
          role("Bloomberg Training", "FEB Universitas Diponegoro", "May 2026", "Company research, ESG analysis, macro trends and technical indicators for investment decisions.", ["Bloomberg Terminal"]),
          role("Bloomberg Terminal Training", "FEB Universitas Diponegoro", "Mar 2026 – May 2026", "Global commodities and currency markets, Islamic finance instruments, real-time data retrieval.", ["Bloomberg Terminal"]),
          role("Bootcamp Participant · Technical Analysis Basic", "Bloomberg Lab, FEB UNDIP", "Nov 2025 – Mar 2026", "Trend identification, chart patterns and technical indicators for investment decisions.", ["Technical analysis"]),
          role("Bloomberg Lab Workshop", "FEB Universitas Diponegoro", "Sep 2025 – Mar 2026", "Sustainability & ESG, company analysis, bond & rates analysis and an introduction to Python.", ["ESG", "Fixed income", "Python"])
        ]
      },
      {
        id: "data", label: "Data", page: "data.html", doorColor: "#4a3d5c", plaque: "DATA",
        summary: "Turning raw data into decisions with SQL, Python, R and Excel VBA.",
        highlights: [
          "SQL / PostgreSQL analysis project (286 students, 50 variables)",
          "Python and R for data analysis",
          "Excel VBA automation",
          "DataCamp: Intermediate SQL, Joining Data in SQL"
        ],
        items: [
          {
            kind: "project", title: "Student Mental Health Analysis", org: "SQL · PostgreSQL · DataCamp Workspace",
            date: "Nov 2026 – Present",
            desc: "Survey data from 286 international students (50 variables) at a Japanese university, testing whether studying abroad affects mental health. Social connectedness showed the strongest link to depression (r = −0.54), followed by acculturative stress (r = 0.41). Length of stay alone did not clearly explain depression.",
            tags: ["SQL", "PostgreSQL", "CORR()", "GROUP BY"],
            link: "https://github.com/hafidzzein/sql-datacamp-project",
            image: { src: PH("Project screenshot"), alt: "Student Mental Health Analysis screenshot" }
          },
          cert("Microsoft Excel VBA Training Program", "Decision Support System Laboratory, UNDIP", "Nov 2026", "Excel automation with VBA.", ["Excel", "VBA"]),
          cert("Intermediate SQL", "DataCamp", "Sep 2026", "Filtering, aggregation and grouping in SQL.", ["SQL"]),
          cert("Joining Data in SQL", "DataCamp", "Sep 2026", "Joins, set operations and subqueries.", ["SQL"])
        ]
      },
      {
        id: "audit-ai", label: "Audit & AI", page: "audit-ai.html", doorColor: "#5a7a63", plaque: "AUDIT & AI",
        summary: "Accounting and auditing foundations, applied with AI tools for expense tracking and compliance.",
        highlights: [
          "ClearAudit: AI-powered expense & compliance tracker",
          "Accounting & auditing credentials (Wharton, UIUC)",
          "AI Strategy, LLMs and Generative AI for Business (DataCamp)",
          "Software development with Claude Code"
        ],
        items: [
          {
            kind: "project", title: "ClearAudit", org: "Personal project",
            date: PH("Project date"),
            desc: "An AI-powered expense and compliance tracker.",
            details: PH("ClearAudit details: problem, features, tech stack, results"),
            tags: ["AI", "Audit", "Compliance"],
            link: PH("ClearAudit link or repo"),
            image: { src: PH("ClearAudit screenshot"), alt: "ClearAudit screenshot" }
          },
          cert(PH("Wharton credential title"), "Wharton", PH("Date"), "Accounting / auditing credential.", ["Accounting"]),
          cert(PH("UIUC credential title"), "University of Illinois Urbana-Champaign", PH("Date"), "Accounting / auditing credential.", ["Auditing"]),
          cert("Artificial Intelligence (AI) Strategy", "DataCamp", "Nov 2026", "Planning and governing AI adoption in a business.", ["AI"]),
          cert("Large Language Models for Business", "DataCamp", "Nov 2026", "Where LLMs create value in business processes.", ["AI", "LLM"]),
          cert("Generative AI for Business", "DataCamp", "Nov 2026", "Using generative AI responsibly at work.", ["AI"]),
          cert("Introduction to AI for Work", "DataCamp", "Oct 2026", "Practical AI fundamentals for everyday work.", ["AI"]),
          cert("Software Development with Claude Code", "DataCamp", "May 2026", "Building software with an AI coding agent.", ["AI", "Software"])
        ]
      },
      {
        id: "leadership", label: "Leadership", page: "leadership.html", doorColor: "#a4532a", plaque: "LEADERSHIP",
        summary: "Organising people, paperwork and events: secretary roles and event committees at FEB UNDIP.",
        highlights: [
          "Secretary, EECC FEB UNDIP (Feb – Nov 2025)",
          "Secretary for EFEST & EFP and Anjangsana Fakultas",
          "Equipment staff and coordinator for university events",
          "Minutes, archives, reports and stakeholder communication"
        ],
        items: [
          role("Secretary", "EECC FEB UNDIP", "Feb 2025 – Nov 2025", "Administration, minute-taking, archives and activity reports; coordinated the management agenda and internal/external communication.", ["Organisation"]),
          role("Equipment Staff · Anjangsana Universitas", "EECC FEB UNDIP", "Sep 2025 – Nov 2025", "Equipment and logistics for the university visit programme.", ["Events"]),
          role("Secretary · English Festival (EFEST) & English For Public (EFP)", "EECC FEB UNDIP", "Aug 2025 – Sep 2025", "Event administration and documentation.", ["Events"]),
          role("Secretary · Anjangsana Fakultas", "EECC FEB UNDIP", "Apr 2025 – May 2025", "Event administration and documentation.", ["Events"]),
          role("Equipment Coordinator · Company Visit", "EECC FEB UNDIP", "Apr 2025", "Coordinated equipment and logistics for the company visit.", ["Events"])
        ]
      }
    ],

    /* year = tahun MULAI kegiatan. Urutan dalam satu tahun: terbaru dulu. */
    timeline: [
      { year: 2026, month: "Nov", title: "Student Mental Health Analysis (SQL project)", org: "DataCamp Workspace", fieldId: "data" },
      { year: 2026, month: "Nov", title: "AI Strategy, LLMs & Generative AI for Business", org: "DataCamp", fieldId: "audit-ai" },
      { year: 2026, month: "Nov", title: "Microsoft Excel VBA Training Program", org: "DSS Laboratory, UNDIP", fieldId: "data" },
      { year: 2026, month: "Sep", title: "Bloomberg Market Concepts · Intermediate & Joining Data in SQL", org: "Bloomberg · DataCamp", fieldId: "finance" },
      { year: 2026, month: "Aug", title: "Bloomberg Spreadsheet Analysis", org: "Bloomberg", fieldId: "finance" },
      { year: 2026, month: "May", title: "Bloomberg Training · Software Development with Claude Code", org: "FEB UNDIP · DataCamp", fieldId: "finance" },
      { year: 2026, month: "Mar", title: "Bloomberg Terminal Training", org: "FEB UNDIP", fieldId: "finance" },
      { year: 2026, month: null, title: "Bloomberg Global Trading Challenge 2026", org: "Bloomberg", fieldId: "finance" },
      { year: 2025, month: "Nov", title: "Technical Analysis Bootcamp", org: "Bloomberg Lab, FEB UNDIP", fieldId: "finance" },
      { year: 2025, month: "Sep", title: "Bloomberg Lab Workshop · Anjangsana Universitas", org: "FEB UNDIP · EECC", fieldId: "finance" },
      { year: 2025, month: "Aug", title: "Secretary, EFEST & EFP", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Apr", title: "Secretary, Anjangsana Fakultas · Company Visit", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Feb", title: "Secretary, EECC FEB UNDIP", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: PH("UNDIP entry year"), month: null, title: "Started Accounting at Universitas Diponegoro", org: "FEB UNDIP", fieldId: null }
    ]
  };
})();
