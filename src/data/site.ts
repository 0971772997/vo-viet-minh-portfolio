// Information taken from the CV. Phone number, date of birth and address are intentionally kept off the public site.
export const profile = {
  name: "Võ Viết Minh",
  title: "Full-stack Developer",
  roles: ["Full-stack Developer", "Open to Intern / Fresher roles", "AI & IoT Builder"],
  headline: "Turning ideas into technology products.",
  intro:
    "Fourth-year Software Engineering student at Dong A University, looking for an Intern / Fresher Full-Stack Developer role. I have worked in three web development roles and built 10+ personal and team projects, several of them live, from an AI customer-support SaaS with RAG to a multi-vendor e-commerce marketplace.",
  email: "vovietminh2005@gmail.com",
  github: "https://github.com/0971772997",
  linkedin: "https://www.linkedin.com/in/minh-vo-viet-7a19183ba",
  cv: "/documents/cv.pdf",
  cvPage: "/cv.html",
};

export const about = [
  { t: "Focus", d: "Full-stack web development with TypeScript (React, Next.js, NestJS, Node.js) and PostgreSQL." },
  { t: "Education", d: "B.Eng. in Software Engineering, Dong A University, 2023 – 2027 (expected), GPA 3.11/4.0." },
  { t: "Building", d: "From database design and REST APIs to UI and deployment on Vercel and Render." },
  { t: "Mindset", d: "Break problems down, experiment quickly and learn from the results." },
  { t: "Interests", d: "AI, Deep Learning, IoT and AI Agent systems." },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Frontend", items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "TanStack Query", "Redux Toolkit", "Ant Design", "shadcn/ui"] },
  { group: "Backend", items: ["Node.js", "NestJS", "Python", "Django", "Express.js", "ASP.NET Core", "C#", "FastAPI", "REST API", "JWT / OAuth", "Socket.IO", "BullMQ"] },
  { group: "Database", items: ["PostgreSQL", "MySQL", "SQL Server", "MongoDB", "Firebase", "Redis", "Prisma", "Drizzle ORM", "Entity Framework Core", "pgvector"] },
  { group: "Mobile", items: ["Flutter", "React Native", "Expo"] },
  { group: "Tools", items: ["Git", "GitHub", "Docker", "Vercel", "Render", "Postman", "n8n", "Figma", "VS Code"] },
  { group: "AI & Research", items: ["Python", "PyTorch", "Deep Learning", "NLP", "ASR", "LoRA fine-tuning", "RAG", "LLM APIs", "AI Agent"] },
  { group: "IoT & Systems", items: ["ESP32", "Arduino", "MQTT", "C++", "Unreal Engine 5"] },
];

export type CustomLink = {
  label: string;
  url: string;
};

export type Project = {
  id?: string;
  image?: string | null;
  images?: string[];
  links?: CustomLink[];
  slug: string;
  name: string;
  summary: string;
  tech: string[];
  role: string;
  features: string[];
  repo: string | null;
  demo: string | null;
  sort?: number;
  created_at?: string;
};

export const projects: Project[] = [
  { slug: "smart-parking", name: "Smart Parking Management System",
    summary: "An end-to-end IoT parking system: an ESP32 parking lot with sensors and barriers, a Node.js API and a React Native mobile app, all connected in real time over MQTT.",
    tech: ["ESP32", "Arduino", "MQTT", "Node.js", "Express.js", "PostgreSQL", "React Native", "Expo"],
    role: "Full-stack & IoT developer (firmware, backend API, mobile app)",
    features: [
      "ESP32 firmware: HC-SR04 slot sensors with noise filtering, NeoPixel status lights, servo entry/exit barriers and a 20x4 LCD",
      "Real-time sync over MQTT (status, events, commands with acknowledgements, Last Will for offline detection)",
      "Slot reservation, check-in/check-out sessions and automatic hourly fee calculation",
      "Payments, recurring parking schedules and an admin role for gate control and cash collection",
      "Mobile app: sign up / log in, live slot map, reservations, vehicles and parking schedules",
      "PostgreSQL (Neon) schema, JWT auth, bcrypt hashing, unit/integration/E2E tests, deployed on Render",
    ],
    repo: "https://github.com/0971772997/smart-parking", demo: null, image: "/images/projects/smart-parking/cover.jpg",
    images: [
      "/images/projects/smart-parking/home.jpg",
      "/images/projects/smart-parking/slot-map.jpg",
      "/images/projects/smart-parking/login.jpg",
      "/images/projects/smart-parking/splash.jpg",
    ],
    links: [] },
  { slug: "vietnamese-asr", name: "Vietnamese Speech Recognition",
    summary: "A Deep Learning speech-to-text system for Vietnamese, optimized for natural speech from the Northern, Central and Southern dialects.",
    tech: ["Python", "PyTorch", "Transformers", "PEFT / LoRA", "PhoWhisper", "FastAPI"],
    role: "Team project (3 members): data pipeline, model fine-tuning, evaluation and web app",
    features: [
      "Fine-tuned vinai/PhoWhisper-small with LoRA on a 4 GB GPU",
      "Trained on the ViMD multi-dialect dataset and VIVOS (three model versions, v1 to v3)",
      "About 17% relative WER reduction on natural multi-dialect speech compared with the base model",
      "Evaluation with WER/CER per dialect, error analysis (S/D/I) and bootstrap confidence intervals",
      "Local web app (FastAPI) to upload audio and compare the four models",
      "Report and slides generated automatically from real experiment data",
    ],
    repo: null, demo: null, image: "/images/projects/vietnamese-asr/cover.jpg",
    images: [
      "/images/projects/vietnamese-asr/web-upload-result-v3.jpg",
      "/images/projects/vietnamese-asr/diagram-pipeline.jpg",
      "/images/projects/vietnamese-asr/diagram-whisper-lora.jpg",
      "/images/projects/vietnamese-asr/diagram-web-arch.jpg",
      "/images/projects/vietnamese-asr/wer-by-testset.jpg",
      "/images/projects/vietnamese-asr/training-val-wer.jpg",
      "/images/projects/vietnamese-asr/error-types.jpg",
    ],
    links: [] },
  { slug: "pawbound", name: "Pawbound",
    summary: "A third-person open-world dog-life game: first built on a custom C++20/Vulkan engine with online multiplayer, now being rebuilt on Unreal Engine 5.8 with a procedurally generated 2 × 2 km world.",
    tech: ["Unreal Engine 5", "C++20", "Python (editor scripting)", "Vulkan", "SDL3", "Jolt Physics", "ENet", "CMake"],
    role: "Game & engine developer",
    features: [
      "Custom runtime with a Vulkan renderer, Jolt physics and ENet networking",
      "Dog creator: 8 breed templates with customizable coat, markings, size, build, ears and tail",
      "Procedurally generated world: city, suburbs, farms, park, lake, river and sea",
      "Survival systems: hunger, thirst, stamina, hunting, swimming and rescue after collapsing",
      "Online multiplayer with a login (master) server, game servers, chat and a shared day/night cycle and weather",
      "Accounts secured with Argon2id password hashing",
      "Unreal Engine 5 version: city with shophouses and glass towers, park, river, lake, farms, forest and beach generated in C++ and baked with editor Python scripts",
      "Dog movement and behaviours: trot, gallop, sneak, jump, sit, lie, sniff, bark, howl, dig, swim and shake off water; procedural rig with IK gait",
      "Day/night cycle with lit windows and street lights, runtime grass, pedestrians that react to the dog",
    ],
    repo: null, demo: null, image: "/images/projects/pawbound/cover.jpg",
    images: [
      "/images/projects/pawbound/ue5-park.jpg",
      "/images/projects/pawbound/ue5-city-street.jpg",
      "/images/projects/pawbound/ue5-downtown.jpg",
      "/images/projects/pawbound/ue5-park-tree.jpg",
      "/images/projects/pawbound/ue5-sunset.jpg",
      "/images/projects/pawbound/ue5-night.jpg",
      "/images/projects/pawbound/survival-hud.jpg",
      "/images/projects/pawbound/inventory-hud.jpg",
      "/images/projects/pawbound/open-world.jpg",
      "/images/projects/pawbound/city-districts.jpg",
    ],
    links: [] },
  { slug: "warehouse-management", name: "Warehouse Management System",
    summary: "A team-built warehouse management system (WMS) with an ASP.NET Core Web API and a React + Ant Design frontend, covering warehouses, inventory, stock documents with approval workflows, batch/expiry tracking and n8n alerts.",
    tech: ["ASP.NET Core", "Entity Framework Core", "SQL Server", "FluentValidation", "React", "TypeScript", "Ant Design", "Vite", "n8n"],
    role: "Team project (4 members): owner of the warehouse module (W-01 to W-12) and lead frontend developer",
    features: [
      "Warehouses and location hierarchy (Zone > Rack > Shelf > Bin) with validation and dependency checks",
      "Inventory with server-side paging, filters and an immutable stock movement ledger",
      "Goods receipts and goods issues with approval workflows, atomic stock reservation and concurrency control",
      "Stock transfers (approve, pick, ship, receive), stocktakes with location locking and stock adjustments",
      "Batch/lot tracking with expiry dates, FEFO allocation and near-expiry alerts",
      "JWT authentication, role/permission matrix and per-warehouse access control",
      "React + Ant Design UI: inline editing, bulk actions, file attachments, print/export",
      "n8n webhook alerts for low stock, out of stock, expiry and pending approvals",
    ],
    repo: "https://github.com/Nghia5/QUAN_LY_KHO_HANG", demo: null, image: "/images/projects/warehouse-management/cover.jpg",
    images: [
      "/images/projects/warehouse-management/dashboard.jpg",
      "/images/projects/warehouse-management/inventory.jpg",
      "/images/projects/warehouse-management/goods-receipts.jpg",
      "/images/projects/warehouse-management/stock-transfers.jpg",
      "/images/projects/warehouse-management/locations.jpg",
      "/images/projects/warehouse-management/batches.jpg",
      "/images/projects/warehouse-management/stock-movements.jpg",
      "/images/projects/warehouse-management/n8n-alerts.jpg",
      "/images/projects/warehouse-management/login.jpg",
    ],
    links: [] },
  { slug: "chatbox", name: "Chatbox – AI Customer Support SaaS",
    summary: "A SaaS platform where businesses create AI customer-support chatbots that answer only from their own documents (RAG), then embed them on any website with a single <script> tag.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "pgvector", "Drizzle ORM", "Tailwind CSS", "shadcn/ui", "Gemini", "Groq", "OpenRouter", "PayOS"],
    role: "Full-stack developer",
    features: [
      "RAG over uploaded PDF/DOCX/TXT/MD documents with pgvector HNSW search; answers only from the documents",
      "Optional web search with cited source links",
      "Customer-support behaviour: greetings, suggested replies, conversation memory, lead capture and human handoff",
      "Embeddable chat widget (~5 KB script) with customizable appearance",
      "Free AI provider routing with fallback: Gemini → Groq → OpenRouter",
      "Live inbox with realtime updates (SSE), visitor and lead management, analytics dashboard",
      "Credit-based billing: 30 free chats, paid packages via PayOS QR bank transfer",
      "Custom auth: httpOnly sessions, argon2id, email OTP, TOTP 2FA for admins, Turnstile captcha, CSRF and CSP",
      "Admin panel: users, plans, transactions, AI settings, moderation, notifications and audit logs",
    ],
    repo: null, demo: "https://chatbox-ai-vn.vercel.app", image: "/images/projects/chatbox/cover.jpg",
    images: [
      "/images/projects/chatbox/home.jpg",
      "/images/projects/chatbox/pricing.jpg",
      "/images/projects/chatbox/signup.jpg",
      "/images/projects/chatbox/dashboard.jpg",
      "/images/projects/chatbox/dashboard-inbox.jpg",
      "/images/projects/chatbox/dashboard-bots.jpg",
      "/images/projects/chatbox/dashboard-billing.jpg",
    ],
    links: [] },
  { slug: "ecommerce", name: "Ecommerce Platform",
    summary: "A multi-vendor marketplace: customers shop across many sellers' stores, sellers manage their shops, and admins moderate the whole platform. NestJS + Prisma backend with a React frontend.",
    tech: ["NestJS", "Prisma", "PostgreSQL", "React", "TypeScript", "Vite", "Tailwind CSS", "TanStack Query", "Socket.IO", "Docker"],
    role: "Full-stack developer (backend design and development, frontend)",
    features: [
      "JWT + refresh token and Google OAuth login, role/permission-based access (customer, seller, staff, admin)",
      "Product catalog with categories, brands, variants, options and image upload",
      "Search, filters, wishlist, cart, checkout and order tracking",
      "Seller center: shop settings, products, orders, customers, revenue and wallet",
      "Coupons, flash sales with oversell protection, reviews and commissions",
      "Payment integrations (VNPay, MoMo, ZaloPay) and shipping providers (GHN, GHTK, Viettel Post, J&T)",
      "Admin area: product moderation, users, catalog, seller applications, refunds and audit logs",
      "Real-time chat and notifications over Socket.IO",
    ],
    repo: null, demo: "https://vvm-ecommerce.vercel.app", image: "/images/projects/ecommerce/cover.jpg",
    images: [
      "/images/projects/ecommerce/products.jpg",
      "/images/projects/ecommerce/product-detail.jpg",
      "/images/projects/ecommerce/home.jpg",
      "/images/projects/ecommerce/admin.jpg",
      "/images/projects/ecommerce/admin-catalog.jpg",
      "/images/projects/ecommerce/admin-users.jpg",
      "/images/projects/ecommerce/admin-flash-sales.jpg",
      "/images/projects/ecommerce/account.jpg",
      "/images/projects/ecommerce/login.jpg",
    ],
    links: [] },
  { slug: "ai-software-company", name: "AI Software Company",
    summary: "An AI Agent system that automates the software development process.",
    tech: ["Python", "LiteLLM", "LLM", "Multi-Agent"], role: "Architecture design and development",
    features: ["AI Orchestrator", "Task breakdown and assignment", "AI Agent collaboration", "Workflow management", "Testing and result evaluation"],
    repo: null, demo: null, images: [], links: [] },
  { slug: "ai-youtube", name: "AI YouTube Studio",
    summary: "An AI-powered YouTube automation platform that takes a video from idea to upload in one workflow: script, media, voice, subtitles, rendering and scheduled publishing, tracked in real time on one dashboard.",
    tech: ["NestJS", "React", "TypeScript", "Vite", "PostgreSQL", "Prisma", "BullMQ", "Redis", "Socket.IO", "FFmpeg", "Google GenAI"],
    role: "Full-stack developer",
    features: [
      "AI pipeline: idea generation, script writing, SEO metadata, thumbnails and voice-over",
      "Background job workers (BullMQ) for media search, subtitles, rendering and YouTube upload",
      "Video rendering service built on FFmpeg",
      "Real-time job progress over WebSocket (Socket.IO)",
      "Projects, media library, scheduler, analytics and revenue dashboards",
      "JWT and Google OAuth login, API key settings and an admin area",
      "Monorepo with backend, worker, video renderer, shared package and React dashboard",
    ],
    repo: null, demo: "https://ai-youtube-studio-app.vercel.app/login", image: "/images/projects/ai-youtube/cover.jpg",
    images: [
      "/images/projects/ai-youtube/dashboard.jpg",
      "/images/projects/ai-youtube/generator.jpg",
      "/images/projects/ai-youtube/ideas.jpg",
      "/images/projects/ai-youtube/scheduler.jpg",
      "/images/projects/ai-youtube/analytics.jpg",
      "/images/projects/ai-youtube/ai-settings.jpg",
      "/images/projects/ai-youtube/projects.jpg",
      "/images/projects/ai-youtube/login.jpg",
      "/images/projects/ai-youtube/register.jpg",
    ],
    links: [] },
  { slug: "maxping-media", name: "Maxping Media Company",
    summary: "A corporate website for Maxping Media, a creative digital and media agency: company profile, training academy, digital services and recruitment in one site.",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"], role: "Web development & deployment",
    features: [
      "Company introduction, expert profiles and facilities pages",
      "Training academy: 20+ course pages (SEO, Google Ads, Facebook Ads, content, video marketing...) and a course schedule",
      "Digital service pages: website design, SEO, ads, video marketing, business and legal consulting",
      "Recruitment page with job descriptions, requirements and benefits",
      "Lead capture with hotline, consultation and course registration calls to action",
      "Optimized page load speed, responsive on all devices, self-hosted deployment",
    ],
    repo: "https://github.com/0971772997/Cong-ty-MAXPING-Media",
    demo: "http://maxping-media.duckdns.org/",
    image: "/images/projects/maxping-media/cover.jpg",
    images: [
      "/images/projects/maxping-media/home.jpg",
      "/images/projects/maxping-media/about.jpg",
      "/images/projects/maxping-media/course.jpg",
      "/images/projects/maxping-media/service.jpg",
      "/images/projects/maxping-media/schedule.jpg",
      "/images/projects/maxping-media/careers.jpg",
      "/images/projects/maxping-media/mobile.jpg",
    ],
    links: [] },
  { slug: "event-booking", name: "EventHub – Event Booking App",
    summary: "A cross-platform event discovery and booking app built with React Native (Expo) and Firebase, also published as a web app.",
    tech: ["React Native", "Expo", "Firebase Auth", "Cloud Firestore", "React Navigation", "React Native Maps"],
    role: "Mobile developer",
    features: [
      "Onboarding, sign up / sign in, email verification and password reset",
      "Browse, search and view upcoming and nearby events",
      "Create events and view organizer profiles",
      "Event map, calendar view and bookmarks",
      "In-app messaging and notifications",
      "Profile editing, settings, help and contact pages",
    ],
    repo: "https://github.com/0971772997/EventBookingApp", demo: "https://eventhub-event-booking.vercel.app",
    image: "/images/projects/event-booking/cover.jpg",
    images: [
      "/images/projects/event-booking/home.jpg",
      "/images/projects/event-booking/event-details.jpg",
      "/images/projects/event-booking/events.jpg",
      "/images/projects/event-booking/menu.jpg",
      "/images/projects/event-booking/onboarding.jpg",
      "/images/projects/event-booking/sign-in.jpg",
      "/images/projects/event-booking/sign-up.jpg",
    ],
    links: [] },
];

export type ExperienceItem = {
  id?: string;
  period: string;
  place: string;
  role: string;
  points: string[];
  images?: string[];
  links?: CustomLink[];
  sort?: number;
  created_at?: string;
};

export const timeline: ExperienceItem[] = [
  { period: "03/2026 – present", place: "Tinfiniq AI Studio (Seoul, South Korea)", role: "AI Data Contributor (Crowd)",
    points: ["Processed complex 3D datasets (such as Mobis_BEV_OD) for AI model training with 95% accuracy.", "Optimized the data processing workflow, increasing team productivity by 25%."],
    images: [], links: [] },
  { period: "05/2026 – 08/2026", place: "AZ Homes Business Development Consulting", role: "Web Development Intern",
    points: ["Built the Maxping Media corporate website with Next.js, TypeScript and Tailwind CSS: company profile, 20+ training course pages, digital service pages and recruitment.", "Developed features to manage student records, courses, job postings and company news.", "Deployed and maintained the site, and earned the company's Green KPI recognition."],
    images: [], links: [] },
  { period: "07/2025 – 08/2025", place: "Lisod Vietnam Co., Ltd. (Hanoi)", role: "Web Developer",
    points: ["Built an e-commerce website in a 5-member team, turning UI/UX designs into working pages and meeting every deadline of the 2-month project.", "Improved site navigation, which increased average session duration by 20%."],
    images: [], links: [] },
  { period: "05/2025 – 07/2025", place: "Nam Viet Software Company (Da Nang)", role: "Web Developer",
    points: ["Built and launched a corporate website with WordPress, improving page load speed by 30%.", "Aligned the UI with the sales strategy, contributing to a 15% increase in leads."],
    images: [], links: [] },
  { period: "03/2024 – 07/2025", place: "BEEWORK AI (Hanoi)", role: "Team Lead, AI Data Contributor",
    points: ["Led and trained a team of 5+ people across 3 data labeling projects.", "Met 100% of project milestones while maintaining 98% data accuracy."],
    images: [], links: [] },
  { period: "2023 – 2027 (expected)", place: "Dong A University", role: "Software Engineering Student",
    points: ["B.Eng. in Software Engineering, GPA 3.11/4.0.", "Coursework: data structures and algorithms, OOP, database management systems, software architecture, mobile programming.", "Top 100, TOFAS International Programming Competition (2025 – 2026).", "Volunteer, Da Nang City Red Cross: blood donation drives and support activities for a local orphanage."],
    images: [], links: [] },
];

export type CertificateItem = {
  id?: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  desc?: string;
  image: string;
  link?: string | null;
  sort?: number;
  created_at?: string;
  w?: number;
  h?: number;
};

export const certificates: CertificateItem[] = [
  { title: "Green KPI Achiever", issuer: "AZ Media (AZ Homes), Da Nang", date: "07/25/2026",
    description: "Recognized for active contributions, a strong sense of responsibility and excellent completion of assigned tasks during the internship.",
    desc: "Recognized for active contributions, a strong sense of responsibility and excellent completion of assigned tasks during the internship.",
    image: "/images/certificates/az-media-kpi-xanh.png", link: null, w: 904, h: 1280 },
];
