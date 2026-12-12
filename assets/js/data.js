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
     img = nama file gambar di assets/img/certs/. Keduanya boleh dikosongkan.
     code = kode fungsi di papan terminal (hanya sertifikat Finance). */
  var cert = function (title, org, date, desc, tags, link, img, code) {
    return { kind: "cert", title: title, org: org, date: date, desc: desc, tags: tags || [], link: link || null,
             image: img ? { src: "assets/img/certs/" + img, alt: title + " certificate" } : null, code: code || null };
  };
  /* start, end = bulan mulai dan selesai ("YYYY-MM") untuk kalender di map; date tetap teks yang tampil.
     tab = nama pendek di tab map (boleh dikosongkan, nanti dipakai judulnya). */
  var role = function (title, org, date, desc, tags, start, end, tab) {
    return { kind: "role", title: title, org: org, date: date, desc: desc, tags: tags || [], link: null, image: null,
             start: start, end: end, tab: tab || null };
  };

  var DC = "https://www.datacamp.com/completed/statement-of-accomplishment/course/";
  var BB = "https://portal.bloombergforeducation.com/certificates/";
  var CR = "https://www.coursera.org/account/accomplishments/verify/";

  /* tools: pita logo dan kartu "Tools" di beranda. Pemakaiannya dihitung otomatis: item yang punya tag = tag,
     atau penerbit yang memuat = org. Tool yang tidak dipakai item mana pun tidak ditampilkan.
     icon = logo di assets/img/tools/ (Simple Icons, CC0); tanpa logo, mark = huruf pengganti. */
  var TI = "assets/img/tools/";
  var tools = [
    { name: "Python", tag: "Python", icon: TI + "python.svg" },
    { name: "SQL", tag: "SQL", mark: "SQL", color: "#e7cf7c" },
    { name: "PostgreSQL", tag: "PostgreSQL", icon: TI + "postgresql.svg" },
    { name: "R", tag: "R", icon: TI + "r.svg" },
    { name: "Excel", tag: "Excel", mark: "XL", color: "#33a867" },
    { name: "Excel VBA", tag: "VBA", mark: "VBA", color: "#5fbf8a" },
    { name: "Bloomberg Terminal", tag: "Bloomberg Terminal", mark: "BB", color: "#ff9d3c" },
    { name: "Claude Code", tag: "Claude Code", icon: TI + "claude.svg" },
    { name: "DataCamp", org: "DataCamp", icon: TI + "datacamp.svg" },
    { name: "Coursera", org: "Coursera", icon: TI + "coursera.svg" }
  ];

  window.PORTFOLIO = {
    tools: tools,
    person: {
      name: "Ahmad Hafidz Zein",
      shortName: "Zein",
      handle: "@hafidzzeinn",
      about: {
        title: "Turning numbers into",
        titleEm: "clear decisions",
        text: "I'm Zein, an accounting student at Universitas Diponegoro in Semarang. I work across five areas: market and company analysis with Bloomberg training, data work in SQL, Python, R and Excel VBA, accounting and auditing, practical AI for business, and organising events as a secretary at EECC FEB UNDIP."
      },
      headline: "Accounting Student @ UNDIP · Aspiring Financial & Business Analyst",
      lead: "Accounting Student @ UNDIP",
      location: "Semarang, Indonesia",
      timeZone: "Asia/Jakarta",
      roles: ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"],
      photo: { src: "assets/img/profile.jpg", alt: "Portrait of Ahmad Hafidz Zein" },
      cv: PH("CV PDF"),
      links: {
        linkedin: "https://www.linkedin.com/in/hafidzzeinn",
        github: "https://github.com/hafidzzein",
        instagram: "https://www.instagram.com/hafidzzein_/",
        email: null /* sengaja disembunyikan; isi alamat untuk menampilkannya */
      }
    },

    fields: [
      {
        id: "finance", label: "Finance", page: "finance.html", doorColor: "#3e5b87", plaque: "FINANCE",
        display: { certs: "terminal", roles: "ticker" },
        summary: "Market and company analysis grounded in Bloomberg training: macro indicators, valuation, fixed income, ESG and technical analysis.",
        highlights: [
          "4 Bloomberg certifications (BMC, Finance Fundamentals, Spreadsheet Analysis, ESG)",
          "Company research, bond & rates analysis on the Bloomberg Terminal",
          "Technical analysis: trends, chart patterns, indicators",
          "Financial data modelling in Excel",
          "Corporate finance and business strategy (UPenn, University of Virginia)"
        ],
        items: [
          cert("Bloomberg Market Concepts", "Bloomberg", "Sep 2026", "Macroeconomic indicators, global economic dynamics and the main asset classes.", ["Macro", "Markets"], BB + "7K5mju3XaqJsU9jqVf8KZgEL", "bloomberg-market-concepts.webp", "BMC"),
          cert("Bloomberg Spreadsheet Analysis", "Bloomberg", "Aug 2026", "Pulling Bloomberg data into Excel and building financial data models.", ["Excel", "Modelling"], BB + "bvNQH166E8Ao6zs9Hu42YLAp", "bloomberg-spreadsheet-analysis.webp", "BSA"),
          cert("Environmental, Social & Governance (ESG)", "Bloomberg", "Nov 2025", "How sustainability factors and metrics shape investment decisions.", ["ESG"], BB + "VnfFzwf9sEhmvGCwf3g4ML4e", "bloomberg-esg.webp", "ESG"),
          cert("Bloomberg Finance Fundamentals", "Bloomberg", "Sep 2025", "Core financial principles, valuation and market analysis.", ["Valuation"], BB + "vjT5WKA9YKr3rrbWWyVUT17j", "bloomberg-finance-fundamentals.webp", "BFF"),
          cert("Introduction to Corporate Finance", "University of Pennsylvania · Coursera", "Aug 2025", "Core ideas of corporate finance, from the time value of money to investment decisions.", ["Corporate finance"], CR + "PWK0810ROYK3", "coursera-corporate-finance.webp", "CORP"),
          cert("Foundations of Business Strategy", "University of Virginia · Coursera", "Aug 2025", "Frameworks for analysing an industry, a company and its competitive position.", ["Strategy"], CR + "O7GGGR9UNUTZ", "coursera-business-strategy.webp", "STRT"),
          role("Bloomberg Training", "FEB Universitas Diponegoro", "May 2026", "Company research, ESG analysis, macro trends and technical indicators for investment decisions.", ["Bloomberg Terminal"], "2026-05", "2026-05"),
          role("Bloomberg Terminal Training", "FEB Universitas Diponegoro", "Mar 2026 – May 2026", "Global commodities and currency markets, Islamic finance instruments, real-time data retrieval.", ["Bloomberg Terminal"], "2026-03", "2026-05"),
          role("Bootcamp Participant · Technical Analysis Basic", "Bloomberg Lab, FEB UNDIP", "Nov 2025 – Mar 2026", "Trend identification, chart patterns and technical indicators for investment decisions.", ["Technical analysis"], "2025-11", "2026-03"),
          role("Bloomberg Lab Workshop", "FEB Universitas Diponegoro", "Sep 2025 – Mar 2026", "Sustainability & ESG, company analysis, bond & rates analysis and an introduction to Python.", ["ESG", "Fixed income", "Python"], "2025-09", "2026-03")
        ]
      },
      {
        id: "data", label: "Data", page: "data.html", doorColor: "#654f7f", plaque: "DATA",
        display: { certs: "grid", roles: "grid" },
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
            desc: "Survey data from 286 students (50 variables) at a Japanese university; the 201 international students were analysed to test whether studying abroad affects mental health. Social connectedness showed the strongest link to depression (r = −0.54), followed by acculturative stress (r = 0.41). Length of stay alone did not clearly explain depression.",
            tags: ["SQL", "PostgreSQL", "CORR()", "GROUP BY"],
            link: "https://github.com/hafidzzein/student-mental-health-sql",
            /* SQL Lab: query dan angka harus sama persis dengan README repo proyek.
               rows = [label, keterangan, nilai]. */
            lab: [
              {
                question: "Does length of stay matter?",
                sql: [
                  "SELECT stay,",
                  "       COUNT(*)              AS count_int,",
                  "       ROUND(AVG(todep), 2)  AS average_phq,",
                  "       ROUND(AVG(tosc), 2)   AS average_scs,",
                  "       ROUND(AVG(toas), 2)   AS average_as",
                  "FROM students",
                  "WHERE inter_dom = 'Inter'",
                  "GROUP BY stay",
                  "ORDER BY stay DESC;"
                ].join("\n"),
                title: "Acculturative stress by years of stay",
                note: "International students staying 1–4 years (194 of 201). Groups of 5+ years have 1–3 students each, so they are left out.",
                scale: "0-100",
                rows: [["1 year", "n = 95", 72.80], ["2 years", "n = 39", 77.67], ["3 years", "n = 46", 78.00], ["4 years", "n = 14", 87.71]],
                takeaway: "Cultural stress is higher in each longer-stay group (72.80 → 87.71 over years 1–4). Depression rises from 7.48 to 9.09 by year 3, then is 8.57 in year 4. Length of stay alone doesn't clearly explain depression."
              },
              {
                question: "International vs domestic",
                sql: [
                  "SELECT inter_dom,",
                  "       COUNT(*)              AS jumlah,",
                  "       ROUND(AVG(todep), 2)  AS average_phq,",
                  "       ROUND(AVG(tosc), 2)   AS average_scs,",
                  "       ROUND(AVG(toas), 2)   AS average_as",
                  "FROM students",
                  "WHERE inter_dom IN ('Inter', 'Dom')",
                  "GROUP BY inter_dom;"
                ].join("\n"),
                title: "Acculturative stress: international vs domestic",
                note: "201 international and 67 domestic students.",
                scale: "0-100",
                rows: [["International", "n = 201", 75.56], ["Domestic", "n = 67", 62.84]],
                takeaway: "International students carry much more cultural stress (75.56 vs 62.84), but their average depression is about the same (8.04 vs 8.61)."
              },
              {
                question: "Does Japanese help?",
                sql: [
                  "SELECT japanese_cate,",
                  "       COUNT(*)              AS jumlah,",
                  "       ROUND(AVG(todep), 2)  AS average_phq,",
                  "       ROUND(AVG(toas), 2)   AS average_as",
                  "FROM students",
                  "WHERE inter_dom = 'Inter'",
                  "GROUP BY japanese_cate",
                  "ORDER BY average_as DESC;"
                ].join("\n"),
                title: "Acculturative stress by Japanese proficiency",
                note: "International students, n = 201.",
                scale: "0-100",
                rows: [["Low", "n = 91", 76.65], ["Average", "n = 85", 75.45], ["High", "n = 25", 72.00]],
                takeaway: "Better Japanese goes with lower cultural stress, but depression shows no clear pattern across levels."
              },
              {
                question: "What links to depression?",
                sql: [
                  "SELECT ROUND(CORR(todep, tosc)::numeric, 2) AS depresi_vs_sosial,",
                  "       ROUND(CORR(todep, toas)::numeric, 2) AS depresi_vs_stres",
                  "FROM students",
                  "WHERE inter_dom = 'Inter';"
                ].join("\n"),
                title: "Correlation with depression score",
                note: "International students, n = 201. Scale from −1 to +1.",
                scale: "-1..1",
                rows: [["Social connectedness", "SCS", -0.54], ["Acculturative stress", "ASISS", 0.41]],
                takeaway: "Social connectedness has the strongest link (r = −0.54): more connected students tend to report less depression. Correlation, not causation."
              }
            ]
          },
          cert("Microsoft Excel VBA Training Program", "Decision Support System Laboratory, UNDIP", "Nov 2026", "Excel automation with VBA.", ["Excel", "VBA"], null, "dss-excel-vba.webp"),
          cert("Intermediate SQL", "DataCamp", "Sep 2026", "Filtering, aggregation and grouping in SQL.", ["SQL"], DC + "2328a1ef360749b0dbf7964e088eff20e18b97c3", "datacamp-intermediate-sql.webp"),
          cert("Joining Data in SQL", "DataCamp", "Sep 2026", "Joins, set operations and subqueries.", ["SQL"], DC + "f7caf5ba6b2cc995c4f747b6dbcd20cf184d41ec", "datacamp-joining-data-in-sql.webp"),
          cert("Machine Learning for Finance in Python", "DataCamp", "May 2026", "Applying machine learning models to financial data.", ["Python", "Machine learning"], DC + "07a0c9feab39c38cd8d0fc4c7280171578b7f4ae", "datacamp-ml-for-finance-python.webp"),
          cert("Analyzing Financial Statements in Python", "DataCamp", "May 2026", "Reading and comparing financial statements with Python.", ["Python", "Financial statements"], DC + "18aaa137e75926665b7f4870d00991268ee890ad", "datacamp-analyzing-financial-statements-python.webp"),
          cert("Introduction to Importing Data in Python", "DataCamp", "Oct 2025", "Loading data from files and databases into Python.", ["Python"], DC + "dd3199ea614177b9e2b22352d7082283b67b22cd", "datacamp-importing-data-python.webp"),
          cert("Excel Skills for Business: Essentials", "Macquarie University · Coursera", "Jul 2025", "Core Excel skills for working with business data.", ["Excel"], CR + "9RJC299OZUKI", "coursera-excel-essentials.webp"),
          cert("Introduction to SQL", "DataCamp", "Jun 2025", "Querying relational databases.", ["SQL"], DC + "5be6594075cd0523237b7fb35bdff792f8d1ca69", "datacamp-intro-sql.webp"),
          cert("Intermediate Python for Finance", "DataCamp", "May 2025", "Python techniques for financial data.", ["Python", "Finance"], DC + "21904457a31a396071b20de119ddf038b3247a1f", "datacamp-intermediate-python-finance.webp"),
          cert("Introduction to R", "DataCamp", "May 2025", "R basics for data analysis.", ["R"], DC + "3b153ef6fe40a60fc3fbbcc296cb14d3116736ed", "datacamp-intro-r.webp"),
          cert("Introduction to Python for Finance", "DataCamp", "Apr 2025", "Python basics applied to financial data.", ["Python", "Finance"], DC + "8ef87a6ce926ad203a4709d2673e05dcd4364a3d", "datacamp-intro-python-finance.webp"),
          cert("Intermediate Python", "DataCamp", "Apr 2025", "Visualisation, dictionaries, pandas and loops.", ["Python"], DC + "c19b6cfcb141f60f29935789e74d60b68c0eab7d", "datacamp-intermediate-python.webp"),
          cert("Introduction to Python", "DataCamp", "Apr 2025", "Python fundamentals for data work.", ["Python"], DC + "052ec9233232ab1bf97aa7d1a7738b92538824cc", "datacamp-intro-python.webp")
        ]
      },
      {
        id: "audit", label: "Audit", page: "audit.html", doorColor: "#316847", plaque: "AUDIT",
        display: { certs: "workpapers", roles: "grid" },
        summary: "Accounting and auditing foundations: how an audit is planned and carried out, how fraud is examined, and how accounting data is read.",
        highlights: [
          "Auditing I & II: concepts and practice (UIUC)",
          "Forensic accounting and fraud examination (WVU)",
          "Financial accounting (Wharton) and accounting analysis (UIUC)",
          "Accounting data analytics and visualisation (UIUC)"
        ],
        items: [
          cert("Introduction to Accounting Data Analytics and Visualization", "University of Illinois Urbana-Champaign · Coursera", "Sep 2025", "Using data analytics and visualisation in accounting.", ["Accounting", "Analytics"], CR + "24Z8164E40JI", "coursera-accounting-data-analytics.webp"),
          cert("Accounting Analysis I: The Role of Accounting as an Information System", "University of Illinois Urbana-Champaign · Coursera", "Aug 2025", "How accounting records and reports business activity.", ["Accounting"], CR + "NUA8XBNDS7W3", "coursera-accounting-analysis-1.webp"),
          cert("Forensic Accounting and Fraud Examination", "West Virginia University · Coursera", "Aug 2025", "How fraud happens and how it is examined.", ["Forensic", "Fraud"], CR + "06OF8VSSKZTH", "coursera-forensic-accounting.webp"),
          cert("Auditing II: The Practice of Auditing", "University of Illinois Urbana-Champaign · Coursera", "Jul 2025", "How an audit is carried out in practice.", ["Auditing"], CR + "KUT702I2D2JI", "coursera-auditing-2.webp"),
          cert("Auditing I: Conceptual Foundations of Auditing", "University of Illinois Urbana-Champaign · Coursera", "Jul 2025", "The concepts and standards behind auditing.", ["Auditing"], CR + "MDCX7AYYM8DC", "coursera-auditing-1.webp"),
          cert("Introduction to Financial Accounting", "The Wharton School · Coursera", "Jul 2025", "Financial statements, accrual accounting and cash flows.", ["Accounting"], CR + "EOB0P9RS8HCZ", "coursera-financial-accounting.webp"),
          cert("Taxation Basics for the General Public (E-Learning)", "Kementerian Keuangan RI", "May 2025", "Basic Indonesian taxation.", ["Tax"])
        ]
      },
      {
        id: "ai", label: "AI", page: "ai.html", doorColor: "#0f6f7a", plaque: "AI",
        display: { certs: "chat", roles: "grid" },
        summary: "Practical AI for business work: planning AI adoption, using language models and generative AI, and building software with an AI coding agent.",
        highlights: [
          "AI Strategy, LLMs and Generative AI for Business (DataCamp)",
          "Software development with Claude Code",
          "Cleaning data with generative AI",
          "AI fundamentals for everyday work"
        ],
        items: [
          cert("Artificial Intelligence (AI) Strategy", "DataCamp", "Nov 2026", "Planning and governing AI adoption in a business.", ["AI"], DC + "096b6b3096d20153d4f3028f72eb533733d5bb18", "datacamp-ai-strategy.webp"),
          cert("Large Language Models for Business", "DataCamp", "Nov 2026", "Where LLMs create value in business processes.", ["AI", "LLM"], DC + "67bffe6638f41007965f9e0eb318d7fbc9871752", "datacamp-llm-for-business.webp"),
          cert("Generative AI for Business", "DataCamp", "Nov 2026", "Using generative AI responsibly at work.", ["AI"], DC + "333babcc416056a1b543cc1c2c1c4ee0bb6eb3d8", "datacamp-generative-ai-for-business.webp"),
          cert("Introduction to AI for Work", "DataCamp", "Oct 2026", "Practical AI fundamentals for everyday work.", ["AI"], DC + "4ab9fba552dfd33bf4cebafb4cbc9529fd873439", "datacamp-intro-ai-for-work.webp"),
          cert("Software Development with Claude Code", "DataCamp", "May 2026", "Building software with an AI coding agent.", ["AI", "Software", "Claude Code"], DC + "ac2bf64ce218244c63de0814d5ab791f39076cf0", "datacamp-claude-code.webp"),
          cert("Cleaning Data with Generative AI", "DataCamp", "May 2026", "Using generative AI to find and fix data quality problems.", ["AI", "Data quality"], DC + "8eede9d7491fdaf2a4a7cdbf4fbb1c5c885850fb", "datacamp-cleaning-data-genai.webp")
        ]
      },
      {
        id: "leadership", label: "Leadership", page: "leadership.html", doorColor: "#804b33", plaque: "LEADERSHIP",
        display: { certs: "grid", roles: "folders" },
        summary: "Organising people, paperwork and events: secretary roles and event committees at FEB UNDIP.",
        highlights: [
          "Secretary, EECC FEB UNDIP (Feb – Nov 2025)",
          "Secretary for EFEST & EFP and Anjangsana Fakultas",
          "Equipment staff and coordinator for university events",
          "Minutes, archives, reports and stakeholder communication"
        ],
        items: [
          role("Secretary", "EECC FEB UNDIP", "Feb 2025 – Nov 2025", "Administration, minute-taking, archives and activity reports; coordinated the management agenda and internal/external communication.", ["Organisation"], "2025-02", "2025-11", "Secretary"),
          role("Equipment Staff · Anjangsana Universitas", "EECC FEB UNDIP", "Sep 2025 – Nov 2025", "Equipment and logistics for the university visit programme.", ["Events"], "2025-09", "2025-11", "Anjangsana Universitas"),
          role("Secretary · English Festival (EFEST) & English For Public (EFP)", "EECC FEB UNDIP", "Aug 2025 – Sep 2025", "Event administration and documentation.", ["Events"], "2025-08", "2025-09", "EFEST & EFP"),
          role("Secretary · Anjangsana Fakultas", "EECC FEB UNDIP", "Apr 2025 – May 2025", "Event administration and documentation.", ["Events"], "2025-04", "2025-05", "Anjangsana Fakultas"),
          role("Equipment Coordinator · Company Visit", "EECC FEB UNDIP", "Apr 2025", "Coordinated equipment and logistics for the company visit.", ["Events"], "2025-04", "2025-04", "Company Visit")
        ]
      }
    ],

    /* year = tahun MULAI kegiatan. Urutan dalam satu tahun: terbaru dulu. */
    timeline: [
      { year: 2026, month: "Nov", title: "Student Mental Health Analysis (SQL project)", org: "DataCamp Workspace", fieldId: "data" },
      { year: 2026, month: "Nov", title: "AI Strategy, LLMs & Generative AI for Business", org: "DataCamp", fieldId: "ai" },
      { year: 2026, month: "Nov", title: "Microsoft Excel VBA Training Program", org: "DSS Laboratory, UNDIP", fieldId: "data" },
      { year: 2026, month: "Oct", title: "Introduction to AI for Work", org: "DataCamp", fieldId: "ai" },
      { year: 2026, month: "Sep", title: "Bloomberg Market Concepts", org: "Bloomberg", fieldId: "finance" },
      { year: 2026, month: "Sep", title: "Intermediate SQL & Joining Data in SQL", org: "DataCamp", fieldId: "data" },
      { year: 2026, month: "Aug", title: "Bloomberg Spreadsheet Analysis", org: "Bloomberg", fieldId: "finance" },
      { year: 2026, month: "May", title: "Bloomberg Training", org: "FEB UNDIP", fieldId: "finance" },
      { year: 2026, month: "May", title: "Software Development with Claude Code · Cleaning Data with GenAI", org: "DataCamp", fieldId: "ai" },
      { year: 2026, month: "May", title: "Machine Learning & Financial Statements in Python", org: "DataCamp", fieldId: "data" },
      { year: 2026, month: "Mar", title: "Bloomberg Terminal Training", org: "FEB UNDIP", fieldId: "finance" },
      { year: 2025, month: "Nov", title: "Technical Analysis Bootcamp · Bloomberg ESG", org: "Bloomberg Lab, FEB UNDIP · Bloomberg", fieldId: "finance" },
      { year: 2025, month: "Oct", title: "Introduction to Importing Data in Python", org: "DataCamp", fieldId: "data" },
      { year: 2025, month: "Sep", title: "Bloomberg Lab Workshop", org: "FEB UNDIP", fieldId: "finance" },
      { year: 2025, month: "Sep", title: "Anjangsana Universitas", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Sep", title: "Bloomberg Finance Fundamentals", org: "Bloomberg", fieldId: "finance" },
      { year: 2025, month: "Sep", title: "Accounting Data Analytics", org: "UIUC", fieldId: "audit" },
      { year: 2025, month: "Aug", title: "Corporate Finance · Business Strategy", org: "UPenn · University of Virginia", fieldId: "finance" },
      { year: 2025, month: "Aug", title: "Accounting Analysis · Forensic Accounting", org: "UIUC · West Virginia University", fieldId: "audit" },
      { year: 2025, month: "Aug", title: "Secretary, EFEST & EFP", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Jul", title: "Financial Accounting · Auditing I & II", org: "Wharton · UIUC", fieldId: "audit" },
      { year: 2025, month: "Jul", title: "Excel Skills for Business: Essentials", org: "Macquarie University", fieldId: "data" },
      { year: 2025, month: "May", title: "Taxation Basics", org: "Kementerian Keuangan RI", fieldId: "audit" },
      { year: 2025, month: "Apr", title: "Python, R & SQL foundations", org: "DataCamp", fieldId: "data" },
      { year: 2025, month: "Apr", title: "Anjangsana Fakultas secretary · Company Visit equipment coordinator", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2025, month: "Feb", title: "Secretary, EECC FEB UNDIP", org: "EECC FEB UNDIP", fieldId: "leadership" },
      { year: 2024, month: "Jul", title: "Started Accounting at Universitas Diponegoro", org: "FEB UNDIP", fieldId: null }
    ],

    /* Foto di bagian "Events & milestones" (beranda). Urutan = urutan di lightbox; ganjil tampil di kiri, genap di kanan.
       w/h = ukuran file asli (mencegah layout melompat); pos = bagian foto yang tetap terlihat saat dipotong; fieldId = ruangan terkait.
       Keterangan hanya menyebut apa yang terlihat di foto atau sudah tercatat di timeline. */
    gallery: [
      { src: "assets/img/gallery/bloomberg-terminal.webp", w: 1600, h: 1200, pos: "30% 60%", fieldId: "finance",
        when: "Bloomberg Lab", title: "Inside the Bloomberg Lab",
        text: "A watchlist and a financial analysis screen on the Terminal, with a Bloomberg Market Concepts module open on the second display.",
        alt: "Two Bloomberg monitors on a lab desk: a Terminal watchlist and financial analysis on the left, a Bloomberg Market Concepts lesson on the right." },
      { src: "assets/img/gallery/bloomberg-bootcamp-2026.webp", w: 1500, h: 1000, pos: "50% 45%", fieldId: "finance",
        when: "2026", title: "Bloomberg University Bootcamp",
        text: "A bootcamp at the Bloomberg Lab with speakers from Bloomberg Singapore.",
        alt: "Group photo of the Bloomberg University Bootcamp 2026 in a computer lab, in front of a slide reading Bloomberg University Bootcamp 2026." },
      { src: "assets/img/gallery/bloomberg-training-2026.webp", w: 1280, h: 983, pos: "50% 55%", fieldId: "finance",
        when: "Mar 2026", title: "Bloomberg Training 2026",
        text: "Exploring global commodities, currencies and Islamic finance with the Bloomberg Terminal, at the Bloomberg Financial Market Laboratory, FEB UNDIP.",
        alt: "Group photo after Bloomberg Training 2026 in the Bloomberg Financial Market Laboratory, with the training slide on a screen." },
      { src: "assets/img/gallery/anjangsana-fakultas-team.webp", w: 1600, h: 900, pos: "45% 40%", fieldId: "leadership",
        when: "2025", title: "Anjangsana Fakultas team",
        text: "The EECC FEB UNDIP crew at Anjangsana Fakultas 2025, held together with Species FISIP.",
        alt: "Four members of the EECC team in matching black and lilac jackets in front of the Anjangsana Fakultas 2025 screen." },
      { src: "assets/img/gallery/anjangsana-fakultas-collage.webp", w: 1070, h: 737, pos: "50% 50%", fieldId: "leadership",
        when: "Apr – May 2025", title: "Anjangsana Fakultas",
        text: "EECC FEB × Species FISIP: sharing, discussion and games, and learning each other's work programmes. I served as secretary.",
        alt: "Collage of four photos from Anjangsana Fakultas, EECC FEB and Species FISIP: group photos, a games session and the event screen." },
      { src: "assets/img/gallery/anjangsana-universitas-collage.webp", w: 1074, h: 712, pos: "50% 50%", fieldId: "leadership",
        when: "Sep – Nov 2025", title: "Anjangsana Universitas",
        text: "EECC UNDIP × SAFEL UNY: sharing, discussion and games, and learning each other's work programmes. I worked on equipment and logistics.",
        alt: "Collage of four photos from Anjangsana Universitas 2025, EECC UNDIP and SAFEL UNY: a large group photo, two hosts on stage, a discussion circle and a group posing outdoors." }
    ]
  };
})();
