/* ==========================================================================
   Verified Portfolio Data — Single Source of Truth (Static Fallback & Seed)
   ========================================================================== */

export const PROFILE = {
  name: 'Lajwanth V N P Ravuri',
  role: 'Aspiring Software Developer',
  location: 'Andhra Pradesh, India',
  email: 'lajwanthvnpravuri@gmail.com',
  phone: '+91 93927 50400',
  whatsapp: 'https://wa.me/919392750400',
  github: 'https://github.com/rlvnPhanindra',
  linkedin: 'https://www.linkedin.com/in/lajwanth-v-n-p-ravuri',
  instagram: 'https://www.instagram.com/_its_me_urstyl_phani_/',
  cgpa: '8.82',
  graduationYear: '2027'
};

export const SKILLS = [
  {
    group: 'Languages',
    note: 'Core languages used across systems, cryptography research, and web backends.',
    items: ['C++20', 'Python', 'JavaScript (ES6+)', 'TypeScript', 'Java', 'C', 'SQL', 'Solidity']
  },
  {
    group: 'Frontend & UI Architecture',
    note: 'Accessible, responsive interfaces and design-system prototyping.',
    items: ['HTML5', 'CSS3', 'Next.js', 'React', 'Figma', 'UI/UX Prototyping']
  },
  {
    group: 'Backend & Databases',
    note: 'RESTful services, relational modeling, and cloud persistence.',
    items: ['Python Flask', 'FastAPI', 'Node.js', 'PostgreSQL', 'Firebase Firestore', 'Prisma ORM', 'Supabase']
  },
  {
    group: 'AI, Vision & Edge Systems',
    note: 'Structured LLM outputs, computer vision pipelines, and edge compute.',
    items: ['Gemini API', 'Vercel AI SDK + Zod', 'YOLOv8n (ONNX/NCNN)', 'OpenCV', 'Model Context Protocol (MCP)', 'Playwright']
  },
  {
    group: 'Cloud, Cryptography & Simulation',
    note: 'Cloud foundations, elliptic curve protocols, and vehicular network simulation.',
    items: ['MIRACL Core ECC', 'SHA-256 / Merkle Trees', 'OMNeT++ / Veins / SUMO', 'AWS Cloud', 'Oracle OCI GenAI', 'Docker', 'Firebase Hosting', 'Git & GitHub']
  },
  {
    group: 'Engineering Foundations',
    note: 'Disciplined habits built through hackathons and peer collaboration.',
    items: ['Data Structures & Algorithms', 'System Design', 'Agile Methodology', 'API Validation', 'Technical Documentation']
  }
];

export const EXPERIENCE = [
  {
    role: 'Research Intern — Summer Internship Programme 2026 (SIP260235)',
    organization: 'Centre for Career Development & Dept. of CSE, National Institute of Technology Calicut',
    period: 'May 2026 – July 2026',
    type: 'Featured Research Internship • Applied Cryptography & VANET Security',
    featured: true,
    icon: 'research',
    accent: 'teal',
    bullets: [
      'Studied, implemented, and simulated two lightweight certificateless aggregate signcryption (CLASC) protocols for Vehicular Ad Hoc Networks (VANETs) under the supervision of Dr. Anil Pinapati.',
      'Engineered modular C++20 cryptographic cores using MIRACL Core (elliptic curve group operations, SHA-256 hashing, offline/online signcryption, anonymous pseudo-IDs, and RSU batch aggregation).',
      'Built adversarial validation tests verifying resistance against 8 attack vectors (ciphertext tampering, replay/stale timestamps, public-key replacement, tuple swapping, nonce reuse, and scalar-cancellation).',
      'Integrated protocol implementations with OMNeT++, SUMO, and Veins vehicular mobility simulations (Erlangen scenario) to evaluate batch verification and transmission delay behaviour.'
    ]
  },
  {
    role: 'IoT Intern',
    organization: 'Shikara Embedded Solutions Pvt. Ltd.',
    period: 'May 2025 – July 2025',
    type: 'Hardware & Embedded Integration',
    icon: 'iot',
    accent: 'cyan',
    bullets: [
      'Integrated 3 IoT hardware modules with sensors and microcontroller units across testing benches.',
      'Resolved 2 critical compatibility issues across communication protocols and hardware-software interfaces.',
      'Strengthened embedded debugging and real-world system integration skills under constrained hardware conditions.'
    ]
  },
  {
    role: 'UI/UX Design Intern',
    organization: 'Council for Skills and Competencies (CSCI) in collaboration with APSCHE',
    period: 'May 2025 – July 2025',
    type: 'Product Design & User Research',
    icon: 'design',
    accent: 'indigo',
    bullets: [
      'Designed high-clarity interactive prototypes across 2 web platforms and 1 mobile application.',
      'Streamlined navigation flows using structured wireframing, decreasing key user flow click paths by ~15%.',
      'Collaborated with mentors to iterate layouts based on heuristic usability feedback.'
    ]
  }
];

export const EDUCATION = [
  {
    degree: 'B.Tech in Information Technology',
    institution: 'Lakireddy Bali Reddy College of Engineering (Autonomous), Mylavaram',
    period: 'Aug 2023 – Aug 2027 (Expected)',
    score: 'CGPA: 8.82',
    icon: 'college',
    accent: 'teal',
    highlights: [
      'Focus areas: Software Engineering, Full-Stack Development, AI/ML, Operating Systems, DBMS, and Cloud.',
      'Active participant and coordinator in hackathons, communication events, and open-source developer communities.'
    ]
  },
  {
    degree: 'Intermediate (MPC — 10+2)',
    institution: 'Oxford Junior College, Narasaraopeta',
    period: 'Jun 2021 – May 2023',
    score: 'Score: 95.3%',
    icon: 'junior',
    accent: 'cyan',
    highlights: [
      'Built strong analytical foundations in Mathematics, Physics, and Chemistry.'
    ]
  },
  {
    degree: 'Secondary School Certificate (SSC — 10th)',
    institution: 'Oxford Concept School, Narasaraopeta',
    period: 'Jun 2020 – Apr 2021',
    score: 'Score: 99.6%',
    icon: 'school',
    accent: 'indigo',
    highlights: [
      'Top academic distinction with strong mathematics and problem-solving track record.'
    ]
  }
];

export const PROJECTS = [
  {
    id: 'edge-vision',
    title: 'EDGE-VISION',
    tagline: 'Automated Edge AI Surveillance & Court-Admissible Forensic Evidence Pipeline',
    category: 'ai-systems',
    featured: true,
    visibility: 'private',
    image: './assets/images/projects/edge-vision.svg',
    summary:
      'EDGE-VISION turns edge surveillance footage into tamper-evident, court-admissible digital proof. An edge device runs YOLOv8n event detection, seals frames into a SHA-256 Merkle tree, anchors the Merkle root on an EVM smart contract, and generates a PDF certificate mapped directly to Section 63 of India’s Bharatiya Sakshya Adhiniyam (BSA) 2023.',
    highlights: [
      'Four-layer decoupled pipeline (Detect -> Preserve -> Verify -> Certify) with clean module boundaries.',
      'Clip-level SHA-256 Merkle sealing lets verifiers prove an individual frame is untampered without exposing full clips.',
      'Privacy-preserving on-chain anchoring: only the Merkle root and device metadata go on-chain — never raw video.',
      'Legal-to-technical mapping: Section 63(4) BSA certificate fields auto-populate with cryptographic hashes, device ID, and QR-linked tx proof.',
      'Low-cost hardware design targets: ~₹1,500–2,000 (ESP32-CAM tier) and ~₹8,000 (Raspberry Pi 4 edge compute tier).'
    ],
    tech: ['Python 3', 'YOLOv8n (ONNX/NCNN)', 'OpenCV', 'SHA-256 Merkle', 'Solidity / Hardhat', 'web3.py', 'FastAPI', 'ReportLab'],
    githubUrl: null,
    demoUrl: null
  },
  {
    id: 'interview-vault',
    title: 'InterviewVault',
    tagline: 'Structured Interview Intelligence Platform, Privacy-First AI Prep & MCP Server',
    category: 'fullstack',
    featured: true,
    visibility: 'private',
    image: './assets/images/projects/interview-vault.svg',
    summary:
      'InterviewVault replaces generic interview preparation with verified, company-specific student interview records. Candidates filter across company, role, outcome, difficulty, and date, upload PDFs parsed locally in-browser for zero-storage resume analysis via Gemini 2.5 Flash, and query the corpus externally through an MCP server.',
    highlights: [
      'Multi-facet infinite search combining 6 independent PostgreSQL filters and 3 sort keys in a single composable query path.',
      'Typed Gemini 2.5 Flash output via Vercel AI SDK Output.object() + Zod schemas (readiness score, skill gaps, 4-week study plan).',
      'Privacy-preserving resume parsing: PDF extraction runs client-side with lazy-loaded pdf.js so sensitive resume files are never stored.',
      'Trigger-safe Supabase Auth (OAuth + Email/Password) with protected routes and a 4-step transactional relational submission wizard.',
      'Exposes normalized interview records programmatically via a Model Context Protocol (MCP) server for external AI agents.'
    ],
    tech: ['TypeScript', 'PostgreSQL', 'Supabase Auth', 'Gemini 2.5 Flash', 'Vercel AI SDK + Zod', 'pdf.js', 'MCP Server'],
    githubUrl: null,
    demoUrl: null
  },
  {
    id: 'ai-ats-resume-checker',
    title: 'AI ATS Resume Checker',
    tagline: 'ATS Compatibility Scoring, Formatting Audit & XYZ Bullet Optimization',
    category: 'ai-systems',
    featured: false,
    visibility: 'public',
    image: './assets/images/projects/ats-checker.svg',
    summary:
      'Interactive web app that extracts text from uploaded PDF, DOCX, and TXT resumes directly in the browser, compares them against target job descriptions using the Google Gemini API, and delivers a structured ATS score, keyword gaps, formatting audit, and XYZ-formula bullet suggestions.',
    highlights: [
      'Multi-format client-side extraction supporting PDF (pdfjs-dist), DOCX (mammoth), and TXT files.',
      'Returns match score, executive summary, missing critical/preferred keywords, and formatting audit.',
      'Built with React 19, Vite, TypeScript, Tailwind CSS, and Framer Motion with clean modular architecture.'
    ],
    tech: ['TypeScript', 'React 19', 'Vite', 'Tailwind CSS', 'Google Gemini API', 'pdfjs-dist', 'mammoth'],
    githubUrl: 'https://github.com/rlvnPhanindra/AI_ATS_Resume_checker',
    demoUrl: null
  },
  {
    id: 'ai-browser-task-agent',
    title: 'AI Browser Task Agent',
    tagline: 'Autonomous Web Workflow Execution with Playwright & Gradio',
    category: 'automation',
    featured: false,
    visibility: 'public',
    image: './assets/images/projects/browser-agent.svg',
    summary:
      'Containerized Python agent that converts natural-language instructions into multi-step Chromium browser actions via Playwright and Gradio, supporting multiple LLM providers and persistent browser sessions.',
    highlights: [
      'Multi-provider LLM orchestration (OpenAI, Anthropic, Google) with optional custom browser integration.',
      'Supports persistent browser sessions, DOM extraction, and multi-step form workflows.',
      'Packaged with Dockerfile and docker-compose.yml alongside a live Gradio monitoring UI.'
    ],
    tech: ['Python', 'Playwright', 'browser-use', 'Gradio', 'Docker'],
    githubUrl: 'https://github.com/rlvnPhanindra/AI-Browser-Task-Agent',
    demoUrl: null
  },
  {
    id: 'ecommerce-monorepo',
    title: 'Full-Stack E-Commerce Platform',
    tagline: 'Modular Next.js Storefront, Node.js REST Backend & Prisma ORM Monorepo',
    category: 'fullstack',
    featured: false,
    visibility: 'public',
    image: './assets/images/projects/ecommerce.svg',
    summary:
      'End-to-end e-commerce web platform organized as a clean TypeScript monorepo separating the Next.js storefront (packages/frontend) from the Node.js + Prisma REST backend (packages/backend).',
    highlights: [
      'Clean monorepo architecture dividing UI storefront and backend business logic.',
      'Type-safe relational data modeling for products, carts, and orders with Prisma ORM.',
      'RESTful API contracts supporting catalog browsing, cart state, and order workflows.'
    ],
    tech: ['Next.js', 'TypeScript', 'Node.js', 'Prisma ORM', 'REST APIs'],
    githubUrl: 'https://github.com/rlvnPhanindra/E-Commerce-Website-for-Online-Shopping',
    demoUrl: null
  },
  {
    id: 'ascii-eyes',
    title: 'ASCII Eyes',
    tagline: 'Real-Time Video-to-ASCII Line-Art Reveal & Frame Renderer',
    category: 'ai-systems',
    featured: false,
    visibility: 'public',
    image: './assets/images/projects/ascii-eyes.svg',
    summary:
      'Python visual rendering tool built with OpenCV, NumPy, and pygame that auto-crops video letterboxing, maps frame luminance to configurable ASCII character ramps, and opens with a randomized line-art draw-in intro animation.',
    highlights: [
      'Automatic bounding-box detection crops black bars around video frames via OpenCV grayscale thresholding.',
      'Downsamples each frame into a tunable COLS × rows ASCII grid using a brightness character ramp.',
      'Renders live in pygame with randomized intro reveal timing and blackout-frame hold protection.'
    ],
    tech: ['Python', 'OpenCV', 'NumPy', 'pygame'],
    githubUrl: 'https://github.com/rlvnPhanindra/Eyes',
    demoUrl: null
  }
];

export const CREDENTIALS = [
  // Key Highlights / Cloud & Core Certifications / Major Achievements
  {
    id: 'oci-genai-2025',
    title: 'OCI 2025 Certified Generative AI Professional',
    issuer: 'Oracle Cloud Infrastructure',
    date: 'Oct 2025',
    category: 'certifications',
    highlight: true,
    credentialId: '322887340OCI25GAIOCP',
    summary: 'Validated enterprise generative AI architecture, LLM fine-tuning, and OCI RAG workflows (valid until Oct 2027).',
    file: './assets/certifications/OCI 2025 Generative AI Professional.pdf'
  },
  {
    id: 'aws-cloud-practitioner-2026',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services (AWS)',
    date: 'Apr 2026',
    category: 'certifications',
    highlight: true,
    credentialId: '97c69d239ba446f8bed33c62cb9ec82f',
    summary: 'Verified foundational mastery of AWS Cloud architecture, security, IAM, pricing, and core cloud services.',
    file: './assets/certifications/AWS Cloud Practitioner.pdf'
  },
  {
    id: 'samvada-3rd-prize-2025',
    title: '3rd Prize — SAMVADA (JNANA MANTHANA 2K25)',
    issuer: 'R.V.R. & J.C. College of Engineering',
    date: 'Dec 2025',
    category: 'achievements',
    highlight: true,
    credentialId: '',
    summary: 'Awarded Third Prize at the national-level SAMVADA technical event during JNANA MANTHANA 2K25.',
    file: './assets/certifications/Samvada 3rd prize.jpg'
  },
  {
    id: 'linguasparc-best-2025',
    title: 'Best Performer — LinguaSpark 2K25 Hackathon',
    issuer: 'LBRCE Communication Hackathon',
    date: 'Oct 2025',
    category: 'achievements',
    highlight: true,
    credentialId: '',
    summary: 'Honored as Best Performer across reading comprehension and technical group discussion rounds.',
    file: './assets/certifications/Best Performer - LINGUASPARK 2K25.pdf'
  },
  {
    id: 'nptel-iot-elite',
    title: 'Introduction to Internet of Things (Elite — 76%)',
    issuer: 'NPTEL / IIT Kharagpur',
    date: 'Oct 2024',
    category: 'certifications',
    highlight: true,
    credentialId: 'NPTEL24CS115S155702230',
    summary: 'Scored 25/25 in assignments and 51/75 in the proctored exam across IoT architectures, sensors, and protocols.',
    file: './assets/certifications/Introduction to Internet of Things.pdf'
  },
  {
    id: 'udemy-fullstack-2026',
    title: 'Complete Full-Stack Web Development Bootcamp (62 hrs)',
    issuer: 'Udemy (Dr. Angela Yu)',
    date: 'Feb 2026',
    category: 'certifications',
    highlight: true,
    credentialId: 'UC-b4c5fc31-33c3-4815-8358-a7b98bf64eed',
    summary: 'Comprehensive 62-hour curriculum spanning frontend, backend REST APIs, PostgreSQL, authentication, and deployment.',
    file: './assets/certifications/Complete Full-Stack Web Bootcamp.pdf'
  },
  {
    id: 'claude-code-2026',
    title: 'Claude Code in Action',
    issuer: 'Anthropic',
    date: 'Mar 2026',
    category: 'certifications',
    highlight: true,
    credentialId: 'wr67r92e54ia',
    summary: 'Practical agentic software engineering workflows using Claude Code CLI, tool invocation, and repository context.',
    file: './assets/certifications/Claude_code_in_action.pdf'
  },
  {
    id: 'hackerrank-sql-basic',
    title: 'SQL (Basic) Certified',
    issuer: 'HackerRank',
    date: 'Jan 2025',
    category: 'certifications',
    highlight: true,
    credentialId: '203D889C9DCC',
    summary: 'Assessed relational querying, joins, aggregations, and filtering accuracy.',
    file: './assets/certifications/SQL (Basic).png'
  },
  {
    id: 'hackerrank-python-basic',
    title: 'Python (Basic) Certified',
    issuer: 'HackerRank',
    date: 'Apr 2025',
    category: 'certifications',
    highlight: true,
    credentialId: 'EBD5582F5527',
    summary: 'Verified core Python problem solving, data structures, and algorithmic syntax proficiency.',
    file: './assets/certifications/python_basic certificate (1).pdf'
  },
  {
    id: 'freedom-fest-volunteer-2026',
    title: 'Coordinator / Volunteer — Swecha AP Freedom Fest',
    issuer: 'Swecha Andhra Pradesh',
    date: 'Feb 2026',
    category: 'workshops',
    highlight: true,
    credentialId: 'SWE-FREEDOMFEST-30',
    summary: 'Coordinated sessions and community outreach for the Swecha AP Freedom Fest on open-source software.',
    file: './assets/certifications/FREEDOM FEST COORDINATOR CERTIFICATE.png'
  },
  {
    id: 'claude-101',
    title: 'Claude 101',
    issuer: 'Anthropic',
    date: '2026',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Foundational certification covering structured prompting and practical LLM interaction patterns.',
    file: './assets/certifications/Claude_101.pdf'
  },
  {
    id: 'ai-fluency-anthropic',
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
    date: '2026',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Frameworks for responsible evaluation, delegation, and applied collaboration with AI systems.',
    file: './assets/certifications/AI_Fluency_by_claude.pdf'
  },
  {
    id: 'upgrad-prompt-eng',
    title: 'Advanced Prompt Engineering',
    issuer: 'upGrad',
    date: 'Feb 2026',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'System prompt decomposition, structured schema prompting, and verification techniques.',
    file: './assets/certifications/Advanced Prompt Engineering.pdf'
  },
  {
    id: 'cisco-python-essentials',
    title: 'Python Essentials 1',
    issuer: 'Cisco Networking Academy',
    date: 'Jan 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Core Python programming, control flow, functions, and debugging essentials.',
    file: './assets/certifications/_certificate_ravurilvnphanindra2005-gmail-com_76137ef6-c386-4d7c-b311-b6742ce61ea7.pdf'
  },
  {
    id: 'cisco-os-basics',
    title: 'Operating Systems Basics',
    issuer: 'Cisco Networking Academy',
    date: 'Jan 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Operating system concepts covering processes, memory basics, security controls, and CLI administration.',
    file: './assets/certifications/_certificate_ravurilvnphanindra2005-gmail-com_190e03bb-112c-47ab-ab00-d9e96d15ab07.pdf'
  },
  {
    id: 'cisco-networking-basics',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    date: '2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'TCP/IP fundamentals, subnetting, DNS/HTTP protocols, and wireless communication layers.',
    file: './assets/certifications/Networking Basics.pdf'
  },
  {
    id: 'infosys-agile',
    title: 'Agile Methodology',
    issuer: 'Infosys Springboard',
    date: 'Jan 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Iterative sprint planning, backlog prioritization, and collaborative software delivery.',
    file: './assets/certifications/Agile Methodology.pdf'
  },
  {
    id: 'infosys-python-basics',
    title: 'Basics of Python',
    issuer: 'Infosys Springboard',
    date: 'Feb 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Object-oriented basics, data collections, and modular Python scripting.',
    file: './assets/certifications/1-10a9eb81-35d4-4df2-b753-c3dac505fc21.pdf'
  },
  {
    id: 'infosys-dart',
    title: 'Dart Programming',
    issuer: 'Infosys Springboard',
    date: 'Jun 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Typed Dart syntax, null safety, asynchronous futures, and Flutter foundations.',
    file: './assets/certifications/1-c1ac89c9-b8cc-453a-9b2b-c92f405bbada.pdf'
  },
  {
    id: 'tcs-career-edge',
    title: 'TCS iON Career Edge — Young Professional',
    issuer: 'TCS iON',
    date: '2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Workplace engineering communication, presentation craft, and foundational IT skills.',
    file: './assets/certifications/Career Edge - Young Professional.pdf'
  },
  {
    id: 'gd-best-performer',
    title: 'Group Discussion Best Performer (LinguaSpark 2K25)',
    issuer: 'LBRCE',
    date: 'Oct 2025',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Recognized for structured argument clarity and team communication in LinguaSpark 2K25.',
    file: './assets/certifications/Gd_bestperformer.pdf'
  },
  {
    id: 'code-spark-2025',
    title: 'Code Spark India 2025 Hackathon',
    issuer: 'K.B.N. College (Autonomous)',
    date: 'Aug 2025',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Built functional prototypes under rapid 24-hour hackathon constraints at Code Spark India 2025.',
    file: './assets/certifications/CODE_SPARK.jpg'
  },
  {
    id: 'flutter-hackathon-2025',
    title: '08-Hour Flutter Hackathon',
    issuer: 'Datavalley & LBRCE',
    date: 'Jul 2025',
    category: 'achievements',
    highlight: false,
    credentialId: 'DV-5ae8cf1b',
    summary: 'Designed and built responsive Flutter UI workflows during an 8-hour college hackathon sprint.',
    file: './assets/certifications/flutter_wrkshop.pdf'
  },
  {
    id: 'hackit-2k24',
    title: 'HackIT! 2K24 Hackathon',
    issuer: 'LBRCE ACM & CSI Chapters',
    date: 'Oct 2024',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Collaborated with team members to solve engineering problem statements during HackIT! 2K24.',
    file: './assets/certifications/HACKiT.pdf'
  },
  {
    id: 'ojas-blindcode',
    title: 'OJAS Blind Code Combat (LAKSHYA-2K25)',
    issuer: 'LBRCE',
    date: 'Jan 2025',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Competed in logic accuracy and syntax recall without live screen feedback at LAKSHYA-2K25.',
    file: './assets/certifications/OJAS-BLINDCODE.pdf'
  },
  {
    id: 'vibrance-2k26',
    title: 'Paper & Poster Presentation — VIBRANCE 2K26',
    issuer: 'PSCMR College of Engineering',
    date: 'Jan 2026',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Presented technical architecture and problem findings at VIBRANCE-2K26.',
    file: './assets/certifications/Vibrance_poster_paper_presentation.png'
  },
  {
    id: 'rvr-colorido-2025',
    title: 'JNANA MANTHANA 2K25 Technical Fest',
    issuer: 'R.V.R. & J.C. College of Engineering',
    date: 'Dec 2025',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Participated across inter-collegiate technical challenges at R.V.R. & J.C. Colorido / Jnana Manthana.',
    file: './assets/certifications/RVR_Colorido_Fest.pdf'
  },
  {
    id: 'code-bingo-2k24',
    title: 'Code Bingo — LAKSHYA 2K24',
    issuer: 'LBRCE',
    date: 'Mar 2024',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Participated in algorithmic speed and pattern matching competition at LAKSHYA 2K24.',
    file: './assets/certifications/CODE_BINGO.pdf'
  },
  {
    id: 'pdbs-gold-2025',
    title: 'Gold Certificate (84%) — Personality & Behavioural Skills',
    issuer: 'LBRCE',
    date: '2025',
    category: 'achievements',
    highlight: false,
    credentialId: '',
    summary: 'Achieved Gold standing (84%) in Personality Development and Behavioural Skills evaluation.',
    file: './assets/certifications/PDBS.png'
  },
  {
    id: 'swecha-foss-iverse-2025',
    title: 'FOSS-I-VERSE Open Source Summit',
    issuer: 'Swecha AP & KL University',
    date: 'Mar 2025',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Explored GNU/Linux tooling, open-source contribution practices, and civic technology projects.',
    file: './assets/certifications/503_RAVURI_LAJWANTH_V_N_P.pdf'
  },
  {
    id: 'be10x-ai-workshop-2025',
    title: 'AI Tools & Prompt Productivity Workshop',
    issuer: 'be10x',
    date: 'Jul 2025',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Completed hands-on workshop applying generative AI tools for analysis and rapid workflows.',
    file: './assets/certifications/be1ox.jpg'
  },
  {
    id: 'intel-ai-appreciate',
    title: 'AI Appreciate — AI For All',
    issuer: 'Intel & CBSE',
    date: 'Jul 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Completed Intel AI For All appreciation module on practical ML applications.',
    file: './assets/certifications/RAVURI LAJWANTH V N P _AI_APPRECIATE_CERTIFICATE.png'
  },
  {
    id: 'intel-ai-aware',
    title: 'AI Aware — AI For All',
    issuer: 'Intel & CBSE',
    date: 'Aug 2025',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Completed foundational awareness curriculum on artificial intelligence domains and ethics.',
    file: './assets/certifications/RAVURI LAJWANTH V N P _AI_AWARE_CERTIFICATE.png'
  },
  {
    id: 'mybharat-budget-2026',
    title: 'MYBharat Budget Quest 2026',
    issuer: 'Ministry of Youth Affairs & Sports',
    date: 'Feb 2026',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Participated in national civic literacy challenge MYBharat Budget Quest 2026.',
    file: './assets/certifications/MY BHARATH QUIZ PARTICIPATION CERTIFICATE.png'
  },
  {
    id: 'python-college-cert',
    title: 'Python Programming Training',
    issuer: 'LBRCE Department Training',
    date: '2024',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Completed hands-on campus training in core Python syntax and problem solving.',
    file: './assets/certifications/PYTHON_DEGREE_CLG.pdf'
  },
  {
    id: 'c-bootcamp',
    title: 'C Programming Bootcamp',
    issuer: 'Campus Technical Training',
    date: '2024',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Memory pointers, structs, loops, and structured problem solving in C.',
    file: './assets/certifications/C_BOOTCAMP.pdf'
  },
  {
    id: 'webdev-bootcamp',
    title: 'Web Development Fundamentals Bootcamp',
    issuer: 'Technical Workshop',
    date: '2024',
    category: 'certifications',
    highlight: false,
    credentialId: '',
    summary: 'Built foundational multi-page web interfaces with semantic HTML, CSS, and DOM scripts.',
    file: './assets/certifications/WEBDEVELOPMENT_BOOTCAMP.pdf'
  },
  {
    id: 'community-centric',
    title: 'Community-Centric Engineering Engagement',
    issuer: 'LBRCE',
    date: '2025',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Applied computing skills toward local community engagement and field problem identification.',
    file: './assets/certifications/COMMUNITY_CENTRIC.pdf'
  },
  {
    id: 'infosys-email-writing',
    title: 'Email Writing Skills',
    issuer: 'Infosys Springboard',
    date: 'May 2025',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Professional written communication standards for engineering teams.',
    file: './assets/certifications/1-cfbc4e2b-3190-467f-ada7-1fbdd18f0e74.pdf'
  },
  {
    id: 'infosys-time-mgmt',
    title: 'Time Management',
    issuer: 'Infosys Springboard',
    date: 'May 2025',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Task prioritization and milestone planning strategies.',
    file: './assets/certifications/1-d752163f-9105-4ce2-a60c-0dd3ec0b7159.pdf'
  },
  {
    id: 'life-skills-eng',
    title: 'Life Skills & Engineering Skills Workshop',
    issuer: 'LBRCE',
    date: '2024',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Engineering mindset, teamwork, and interdisciplinary problem framing.',
    file: './assets/certifications/life Skills and Engineering Skills Participation Certificate 23761A1243 .pdf'
  },
  {
    id: 'lsrw-workshop',
    title: 'LSRW Communication Skills',
    issuer: 'LBRCE',
    date: '2024',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Listening, speaking, reading, and technical writing proficiency.',
    file: './assets/certifications/LSRW.pdf'
  },
  {
    id: 'listening-quiz',
    title: 'Active Listening Assessment',
    issuer: 'LBRCE',
    date: '2024',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Communication comprehension and analytical note-taking evaluation.',
    file: './assets/certifications/listening quiz.pdf'
  },
  {
    id: 'story-creation',
    title: 'Technical Storytelling & Narrative',
    issuer: 'LBRCE',
    date: '2024',
    category: 'workshops',
    highlight: false,
    credentialId: '',
    summary: 'Structuring complex project narratives clearly for diverse audiences.',
    file: './assets/certifications/story creation.pdf'
  }
];
