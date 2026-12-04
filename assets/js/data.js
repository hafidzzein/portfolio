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
  /* link = halaman verifikasi kredensial; tampil sebagai "Verify" di kartu.
     img = nama file gambar di assets/img/certs/. Keduanya boleh dikosongkan. */
  var cert = function (title, org, date, desc, tags, link, img) {
    return { kind: "cert", title: title, org: org, date: date, desc: desc, tags: tags || [], link: link || null,
             image: img ? { src: "assets/img/certs/" + img, alt: title + " certificate" } : null };
  };
  var role = function (title, org, date, desc, tags) {
    return { kind: "role", title: title, org: org, date: date, desc: desc, tags: tags || [], link: null, image: null };
  };

  var DC = "https://www.datacamp.com/completed/statement-of-accomplishment/course/";
  var BB = "https://portal.bloombergforeducation.com/certificates/";
  var CR = "https://www.coursera.org/account/accomplishments/verify/";

  window.PORTFOLIO = {
    person: {
      name: "Ahmad Hafidz Zein",
      shortName: "Zein",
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
          cert("Bloomberg Market Concepts", "Bloomberg", "Sep 2026", "Macroeconomic indicators, global economic dynamics and the main asset classes.", ["Macro", "Markets"], BB + "7K5mju3XaqJsU9jqVf8KZgEL"),
          cert("Bloomberg Spreadsheet Analysis", "Bloomberg", "Aug 2026", "Pulling Bloomberg data into Excel and building financial data models.", ["Excel", "Modelling"], BB + "bvNQH166E8Ao6zs9Hu42YLAp"),
          cert("Bloomberg Global Trading Challenge 2026", "Bloomberg", "2026", "Global student trading competition.", ["Trading"]),
          cert("Environmental, Social & Governance (ESG)", "Bloomberg", "Nov 2025", "How sustainability factors and metrics shape investment decisions.", ["ESG"], BB + "VnfFzwf9sEhmvGCwf3g4ML4e"),
          cert("Bloomberg Finance Fundamentals", "Bloomberg", "Sep 2025", "Core financial principles, valuation and market analysis.", ["Valuation"], BB + "vjT5WKA9YKr3rrbWWyVUT17j"),
          cert("Introduction to Corporate Finance", "University of Pennsylvania · Coursera", "Aug 2025", "Core ideas of corporate finance, from the time value of money to investment decisions.", ["Corporate finance"], CR + "PWK0810ROYK3", "coursera-corporate-finance.jpg"),
          cert("Foundations of Business Strategy", "University of Virginia · Coursera", "Aug 2025", "Frameworks for analysing an industry, a company and its competitive position.", ["Strategy"], CR + "O7GGGR9UNUTZ", "coursera-business-strategy.jpg"),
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
          "DataCamp tracks in SQL, Python for finance and R"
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
          cert("Intermediate SQL", "DataCamp", "Sep 2026", "Filtering, aggregation and grouping in SQL.", ["SQL"], DC + "2328a1ef360749b0dbf7964e088eff20e18b97c3", "datacamp-intermediate-sql.png"),
          cert("Joining Data in SQL", "DataCamp", "Sep 2026", "Joins, set operations and subqueries.", ["SQL"], DC + "f7caf5ba6b2cc995c4f747b6dbcd20cf184d41ec", "datacamp-joining-data-in-sql.png"),
          cert("Machine Learning for Finance in Python", "DataCamp", "May 2026", "Applying machine learning models to financial data.", ["Python", "Machine learning"], DC + "07a0c9feab39c38cd8d0fc4c7280171578b7f4ae", "datacamp-ml-for-finance-python.png"),
          cert("Analyzing Financial Statements in Python", "DataCamp", "May 2026", "Reading and comparing financial statements with Python.", ["Python", "Financial statements"], DC + "18aaa137e75926665b7f4870d00991268ee890ad", "datacamp-analyzing-financial-statements-python.png"),
          cert("Introduction to Importing Data in Python", "DataCamp", "Oct 2025", "Loading data from files and databases into Python.", ["Python"], DC + "dd3199ea614177b9e2b22352d7082283b67b22cd", "datacamp-importing-data-python.png"),
          cert("Excel Skills for Business: Essentials", "Macquarie University · Coursera", "Jul 2025", "Core Excel skills for working with business data.", ["Excel"], CR + "9RJC299OZUKI", "coursera-excel-essentials.jpg"),
          cert("Introduction to SQL", "DataCamp", "Jun 2025", "Querying relational databases.", ["SQL"], DC + "5be6594075cd0523237b7fb35bdff792f8d1ca69", "datacamp-intro-sql.png"),
          cert("Intermediate Python for Finance", "DataCamp", "May 2025", "Python techniques for financial data.", ["Python", "Finance"], DC + "21904457a31a396071b20de119ddf038b3247a1f", "datacamp-intermediate-python-finance.png"),
          cert("Introduction to R", "DataCamp", "May 2025", "R basics for data analysis.", ["R"], DC + "3b153ef6fe40a60fc3fbbcc296cb14d3116736ed", "datacamp-intro-r.png"),
          cert("Introduction to Python for Finance", "DataCamp", "Apr 2025", "Python basics applied to financial data.", ["Python", "Finance"], DC + "8ef87a6ce926ad203a4709d2673e05dcd4364a3d", "datacamp-intro-python-finance.png"),
          cert("Intermediate Python", "DataCamp", "Apr 2025", "Visualisation, dictionaries, pandas and loops.", ["Python"], DC + "c19b6cfcb141f60f29935789e74d60b68c0eab7d", "datacamp-intermediate-python.png"),
          cert("Introduction to Python", "DataCamp", "Apr 2025", "Python fundamentals for data work.", ["Python"], DC + "052ec9233232ab1bf97aa7d1a7738b92538824cc", "datacamp-intro-python.png")
        ]
      },
      {
        id: "audit-ai", label: "Audit & AI", page: "audit-ai.html", doorColor: "#5a7a63", plaque: "AUDIT & AI",
        summary: "Accounting and auditing foundations, applied with AI tools for expense tracking and compliance.",
        highlights: [
          "ClearAudit: AI-powered expense & compliance tracker",
          "Accounting, auditing & forensic credentials (Wharton, UIUC, WVU)",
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
          cert("Introduction to Accounting Data Analytics and Visualization", "University of Illinois Urbana-Champaign · Coursera", "Sep 2025", "Using data analytics and visualisation in accounting.", ["Accounting", "Analytics"], CR + "24Z8164E40JI", "coursera-accounting-data-analytics.jpg"),
          cert("Accounting Analysis I: The Role of Accounting as an Information System", "University of Illinois Urbana-Champaign · Coursera", "Aug 2025", "How accounting records and reports business activity.", ["Accounting"], CR + "NUA8XBNDS7W3", "coursera-accounting-analysis-1.jpg"),
          cert("Forensic Accounting and Fraud Examination", "West Virginia University · Coursera", "Aug 2025", "How fraud happens and how it is examined.", ["Forensic", "Fraud"], CR + "06OF8VSSKZTH", "coursera-forensic-accounting.jpg"),
          cert("Auditing II: The Practice of Auditing", "University of Illinois Urbana-Champaign · Coursera", "Jul 2025", "How an audit is carried out in practice.", ["Auditing"], CR + "KUT702I2D2JI", "coursera-auditing-2.jpg"),
          cert("Auditing I: Conceptual Foundations of Auditing", "University of Illinois Urbana-Champaign · Coursera", "Jul 2025", "The concepts and standards behind auditing.", ["Auditing"], CR + "MDCX7AYYM8DC", "coursera-auditing-1.jpg"),
          cert("Introduction to Financial Accounting", "The Wharton School · Coursera", "Jul 2025", "Financial statements, accrual accounting and cash flows.", ["Accounting"], CR + "EOB0P9RS8HCZ", "coursera-financial-accounting.jpg"),
          cert("Taxation Basics for the General Public (E-Learning)", "Kementerian Keuangan RI", "May 2025", "Basic Indonesian taxation.", ["Tax"], "https://klc2.kemenkeu.go.id/certificate/debf0491-2bd1-48e6-b0b3-29a96c33108d"),
          cert("Artificial Intelligence (AI) Strategy", "DataCamp", "Nov 2026", "Planning and governing AI adoption in a business.", ["AI"], DC + "096b6b3096d20153d4f3028f72eb533733d5bb18", "datacamp-ai-strategy.png"),
          cert("Large Language Models for Business", "DataCamp", "Nov 2026", "Where LLMs create value in business processes.", ["AI", "LLM"], DC + "67bffe6638f41007965f9e0eb318d7fbc9871752", "datacamp-llm-for-business.png"),
          cert("Generative AI for Business", "DataCamp", "Nov 2026", "Using generative AI responsibly at work.", ["AI"], DC + "333babcc416056a1b543cc1c2c1c4ee0bb6eb3d8", "datacamp-generative-ai-for-business.png"),
          cert("Introduction to AI for Work", "DataCamp", "Oct 2026", "Practical AI fundamentals for everyday work.", ["AI"], DC + "4ab9fba552dfd33bf4cebafb4cbc9529fd873439", "datacamp-intro-ai-for-work.png"),
          cert("Software Development with Claude Code", "DataCamp", "May 2026", "Building software with an AI coding agent.", ["AI", "Software"], DC + "ac2bf64ce218244c63de0814d5ab791f39076cf0", "datacamp-claude-code.png"),
          cert("Cleaning Data with Generative AI", "DataCamp", "May 2026", "Using generative AI to find and fix data quality problems.", ["AI", "Data quality"], DC + "8eede9d7491fdaf2a4a7cdbf4fbb1c5c885850fb", "datacamp-cleaning-data-genai.png")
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
      { year: 2026, month: "May", title: "Machine Learning & Financial Statements in Python", org: "DataCamp", fieldId: "data" },
      { year: 2026, month: "Mar", title: "Bloomberg Terminal Training", org: "FEB UNDIP", fieldId: "finance" },
      { year: 2026, month: null, title: "Bloomberg Global Trading Challenge 2026", org: "Bloomberg", fieldId: "finance" },
      { year: 2025, month: "Nov", title: "Technical Analysis Bootcamp · Bloomberg ESG", org: "Bloomberg Lab, FEB UNDIP · Bloomberg", fieldId: "finance" },
      { year: 2025, month: "Sep", title: "Bloomberg Lab Workshop · Anjangsana Universitas", org: "FEB UNDIP · EECC", fieldId: "finance" },
      { year: 2025, month: "Sep", title: "Bloomberg Finance Fundamentals · Accounting Data Analytics", org: "Bloomberg · UIUC", fieldId: "finance" },
      { year: 2025, month: "Aug", title: "Corporate Finance · Accounting Analysis · Forensic Accounting", org: "UPenn · UIUC · West Virginia University", fieldId: "audit-ai" },
      { year: 2025, month: "Aug", title: "Secretary, EFEST & EFP", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Jul", title: "Financial Accounting · Auditing I & II", org: "Wharton · UIUC", fieldId: "audit-ai" },
      { year: 2025, month: "Apr", title: "Python, R & SQL foundations", org: "DataCamp", fieldId: "data" },
      { year: 2025, month: "Apr", title: "Secretary, Anjangsana Fakultas · Company Visit", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Feb", title: "Secretary, EECC FEB UNDIP", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2024, month: "Jul", title: "Started Accounting at Universitas Diponegoro", org: "FEB UNDIP", fieldId: null }
    ]
  };
})();
