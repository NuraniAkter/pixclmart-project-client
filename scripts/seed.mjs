import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient, ObjectId } from "mongodb";
import { hashPassword } from "better-auth/crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, "..");
const workspaceRoot = path.resolve(clientRoot, "..");

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    const hash = value.indexOf(" #");
    if (hash !== -1) value = value.slice(0, hash).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnv(path.join(clientRoot, ".env"));
loadEnv(path.join(workspaceRoot, "server", ".env"));

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI is missing. Add it to client/.env");
  process.exit(1);
}

const PASSWORD = "Password123";
const DAY = 24 * 60 * 60 * 1000;
const now = new Date();
function daysAgo(days, hour = 11, minute = 20) {
  const date = new Date(now.getTime() - days * DAY);
  date.setHours(hour, minute, 0, 0);
  if (date.getTime() > now.getTime()) date.setTime(now.getTime() - 60 * 60 * 1000);
  return date;
}
function avatar(seed, style = "notionists") {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=e0e7ff`;
}
function img(seed, w = 1200, h = 800) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
}
function round2(value) {
  return Math.round(value * 100) / 100;
}
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261219);

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------
const sellerDefs = [
  {
    key: "aria",
    email: "aria@pixelmart.dev",
    name: "Aria Chen",
    image: avatar("Aria Chen"),
    bio: "Product designer and front-end engineer behind Northstar Studio. I craft modern SaaS templates and UI kits that help teams launch faster.",
    phone: "+1 415 555 0121",
    daysAgo: 182,
  },
  {
    key: "marcus",
    email: "marcus@pixelmart.dev",
    name: "Marcus Reed",
    image: avatar("Marcus Reed"),
    bio: "Full-stack developer at Codeforge Labs. I build production-ready starter kits and source code for founders and developers.",
    phone: "+1 312 555 0147",
    daysAgo: 176,
  },
  {
    key: "lena",
    email: "lena@pixelmart.dev",
    name: "Lena Ortiz",
    image: avatar("Lena Ortiz"),
    bio: "Illustrator, designer and educator at Lumen Creative. I share illustration packs, e-books and design resources for creative teams.",
    phone: "+34 600 555 143",
    daysAgo: 168,
  },
];

const buyerDefs = [
  {
    key: "jamie",
    email: "buyer@pixelmart.dev",
    name: "Jamie Carter",
    image: avatar("Jamie Carter", "avataaars-neutral"),
    phone: "+1 646 555 0102",
    daysAgo: 150,
  },
  {
    key: "priya",
    email: "priya@pixelmart.dev",
    name: "Priya Sharma",
    image: avatar("Priya Sharma", "avataaars-neutral"),
    phone: "+91 98200 55512",
    daysAgo: 139,
  },
  {
    key: "daniel",
    email: "daniel@pixelmart.dev",
    name: "Daniel Kim",
    image: avatar("Daniel Kim", "avataaars-neutral"),
    phone: "+82 10 5551 2290",
    daysAgo: 121,
  },
  {
    key: "sofia",
    email: "sofia@pixelmart.dev",
    name: "Sofia Rossi",
    image: avatar("Sofia Rossi", "avataaars-neutral"),
    phone: "+39 333 555 0198",
    daysAgo: 97,
  },
  {
    key: "ethan",
    email: "ethan@pixelmart.dev",
    name: "Ethan Brooks",
    image: avatar("Ethan Brooks", "avataaars-neutral"),
    phone: "+1 206 555 0164",
    daysAgo: 74,
  },
  {
    key: "mia",
    email: "mia@pixelmart.dev",
    name: "Mia Turner",
    image: avatar("Mia Turner", "avataaars-neutral"),
    phone: "+44 7700 555 231",
    daysAgo: 52,
  },
  {
    key: "noah",
    email: "noah@pixelmart.dev",
    name: "Noah Kim",
    image: avatar("Noah Kim", "avataaars-neutral"),
    phone: "+1 503 555 0188",
    daysAgo: 21,
  },
];

const adminDef = {
  key: "admin",
  email: "admin@pixelmart.dev",
  name: "PixelMart Admin",
  image: avatar("PixelMart Admin"),
  phone: "+1 555 014 8820",
  bio: "Platform administrator at PixelMart.",
  daysAgo: 190,
};

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
const productDefs = [
  {
    slug: "nova-saas-landing",
    name: "Nova SaaS Landing Page Template",
    category: "Website Templates",
    seller: "aria",
    fileType: "zip",
    fileSize: "18.4 MB",
    regularPrice: 59,
    discountPrice: 39,
    tags: ["react", "tailwind", "landing page", "saas", "nextjs"],
    short: "High-converting SaaS landing page built with React, Next.js and Tailwind CSS.",
    desc: "Nova is a conversion-focused landing page template for SaaS products. It ships with 12 responsive sections, dark and light themes, animated hero, pricing table, testimonials, FAQ accordion and a working contact form.\n\nWhat's included:\n• Full React + Next.js source code\n• Tailwind CSS v4 styling with design tokens\n• Reusable section components\n• Figma design file\n• Setup documentation\n\nClean, typed code that is easy to customise for your own product.",
    status: "Approved",
  },
  {
    slug: "aurora-dashboard-ui-kit",
    name: "Aurora Dashboard UI Kit",
    category: "UI Kits",
    seller: "aria",
    fileType: "fig",
    fileSize: "42.0 MB",
    regularPrice: 49,
    discountPrice: 29,
    tags: ["ui kit", "dashboard", "figma", "dark mode", "charts"],
    short: "A complete Figma dashboard kit with 80+ screens, charts and design tokens.",
    desc: "Aurora is a professional SaaS admin dashboard UI kit designed in Figma. It includes 80+ pixel-perfect screens covering analytics, tables, billing, settings, authentication and onboarding flows.\n\nEverything is built with auto layout, variables and reusable components. Swap the colour tokens to rebrand the entire kit in minutes.\n\nIncluded: analytics dashboards, CRM views, data tables, chart variants, modals, form states and a full icon set.",
    status: "Approved",
  },
  {
    slug: "orbit-mobile-app-ui-kit",
    name: "Orbit Mobile App UI Kit",
    category: "UI Kits",
    seller: "aria",
    fileType: "sketch",
    fileSize: "31.2 MB",
    regularPrice: 39,
    discountPrice: null,
    tags: ["mobile", "app", "ios", "android", "sketch"],
    short: "Modern mobile app UI kit with 60+ screens for iOS and Android products.",
    desc: "Orbit is a clean mobile UI kit for fintech, lifestyle and productivity apps. It contains 60+ carefully crafted screens, a full icon library and a consistent spacing system.\n\nScreens include onboarding, authentication, home feeds, wallet, statistics, chat, profile and settings. Symbols are organised and named for a fast design workflow.",
    status: "Approved",
  },
  {
    slug: "portfolio-folio-website",
    name: "Folio — Minimal Portfolio Website Template",
    category: "Website Templates",
    seller: "aria",
    fileType: "zip",
    fileSize: "12.1 MB",
    regularPrice: 29,
    discountPrice: 19,
    tags: ["portfolio", "html", "css", "personal", "minimal"],
    short: "Minimal portfolio template for designers and developers who want to stand out.",
    desc: "Folio is a refined portfolio template built for creatives. It features a large typographic hero, case study layouts, an about page, a journal and a contact form.\n\nBuilt with semantic HTML, modern CSS and lightweight JavaScript with no build step required. Fully responsive and optimised for performance and accessibility.",
    status: "Approved",
  },
  {
    slug: "pulse-analytics-landing",
    name: "Pulse Analytics Landing Page",
    category: "Website Templates",
    seller: "aria",
    fileType: "zip",
    fileSize: "15.8 MB",
    regularPrice: 45,
    discountPrice: null,
    tags: ["analytics", "landing page", "react", "tailwind"],
    short: "Product analytics landing page with animated charts and feature highlights.",
    desc: "Pulse is a polished landing page template for analytics and data products. It includes an animated hero, live-looking chart previews, feature grids, integrations, customer stories and a pricing section.\n\nYou receive the full React source code, Tailwind styles and a Figma file so you can adapt every section to your brand.",
    status: "Approved",
  },
  {
    slug: "studio-booking-website",
    name: "Studio Booking Website Template",
    category: "Website Templates",
    seller: "aria",
    fileType: "zip",
    fileSize: "22.3 MB",
    regularPrice: 69,
    discountPrice: 49,
    tags: ["booking", "nextjs", "stripe", "studio", "scheduling"],
    short: "Complete booking website template with scheduling UI and Stripe-ready checkout.",
    desc: "A complete website template for studios, salons, coaches and consultants. It includes service listings, class schedules, instructor profiles, testimonials and a booking flow UI wired for Stripe Checkout.\n\nBuilt with Next.js App Router, TypeScript and Tailwind CSS. The code is modular, typed and documented so you can connect your own backend or calendar provider.",
    status: "Approved",
  },
  {
    slug: "fintech-dashboard-template",
    name: "Fintech Dashboard Template Pro",
    category: "Website Templates",
    seller: "aria",
    fileType: "zip",
    fileSize: "27.4 MB",
    regularPrice: 79,
    discountPrice: 59,
    tags: ["fintech", "dashboard", "react", "templates"],
    short: "Premium fintech dashboard template with KYC, wallets and transactions views.",
    desc: "A comprehensive fintech dashboard template with wallet overviews, transaction tables, KYC review screens, card management and analytics panels.\n\nIncludes React source code, Tailwind CSS styles and a Figma design file. Designed for teams that need a head start on a financial product interface.",
    status: "Pending",
  },
  {
    slug: "taskflow-project-manager-source",
    name: "TaskFlow — Full-Stack Project Manager Source Code",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "64.0 MB",
    regularPrice: 129,
    discountPrice: 89,
    tags: ["react", "node", "mongodb", "source code", "fullstack", "kanban"],
    short: "Production-ready project management app with kanban boards, auth and team roles.",
    desc: "TaskFlow is a full-stack project management application inspired by modern team tools. It includes workspaces, kanban boards, task comments, file attachments, activity feeds, role-based permissions and an analytics dashboard.\n\nTech stack: React + TypeScript frontend, Node.js + Express API, MongoDB database, JWT authentication and a clean modular architecture. Setup instructions and environment examples are included.",
    status: "Approved",
  },
  {
    slug: "ecommerce-starter-stripe",
    name: "E-Commerce Starter with Stripe Checkout",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "58.3 MB",
    regularPrice: 149,
    discountPrice: 99,
    tags: ["nextjs", "stripe", "ecommerce", "source code", "typescript"],
    short: "Full e-commerce starter with cart, Stripe payments, orders and admin panel.",
    desc: "Launch an online store in days, not months. This e-commerce starter includes product management, cart and checkout with Stripe, order history, webhooks, email hooks and an admin dashboard.\n\nBuilt with Next.js, TypeScript and MongoDB with clean service layers and validation. Every file is commented and the documentation walks through deploying to production.",
    status: "Approved",
  },
  {
    slug: "realtime-chat-app-source",
    name: "Real-Time Chat App Source Code",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "41.6 MB",
    regularPrice: 89,
    discountPrice: null,
    tags: ["socketio", "chat", "node", "source code", "realtime"],
    short: "Real-time chat application with rooms, presence indicators and media sharing.",
    desc: "A complete real-time chat application built with Node.js, Socket.IO and React. It supports private rooms, group conversations, online presence, typing indicators, read receipts, image sharing and message search.\n\nThe codebase follows a clean module structure with validation, error handling and setup guides for local development and deployment.",
    status: "Approved",
  },
  {
    slug: "ai-blog-writer-starter",
    name: "AI Blog Writer — Next.js Starter",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "36.2 MB",
    regularPrice: 99,
    discountPrice: 59,
    tags: ["ai", "nextjs", "openai", "blog", "saas", "source code"],
    short: "AI-powered blog writing SaaS starter with streaming editor and subscriptions.",
    desc: "A ready-to-build SaaS starter for AI content tools. It includes a streaming markdown editor, tone presets, title generation, usage limits, subscription-ready billing hooks and a clean marketing site.\n\nBuilt with Next.js App Router, TypeScript, Tailwind CSS and an OpenAI-compatible API layer. Swap in your own API key and launch your AI writing product.",
    status: "Approved",
  },
  {
    slug: "booking-api-starter-express",
    name: "Booking API Starter — Express & MongoDB",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "28.7 MB",
    regularPrice: 79,
    discountPrice: 49,
    tags: ["express", "mongodb", "api", "boilerplate", "booking"],
    short: "Typed Express + MongoDB API starter for booking and scheduling products.",
    desc: "A clean, production-minded API starter for booking platforms. It includes authentication, availability rules, reservations, timezone handling, cancellation policies, pagination and admin endpoints.\n\nWritten in TypeScript with Express, Mongoose and Zod validation, plus a Postman collection and deployment guide. Great for learning or as the backbone of your next booking product.",
    status: "Approved",
  },
  {
    slug: "inventory-management-dashboard",
    name: "Inventory Management Dashboard Code",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "47.5 MB",
    regularPrice: 109,
    discountPrice: 79,
    tags: ["dashboard", "inventory", "admin", "charts", "source code"],
    short: "Inventory dashboard source code with stock alerts, suppliers and reports.",
    desc: "Take control of stock with this inventory management dashboard. It includes product and SKU management, warehouse locations, supplier records, purchase orders, low-stock alerts and exportable reports.\n\nThe dashboard features interactive charts, filterable tables and role-based access. Built with React, Express and MongoDB with clean, documented code.",
    status: "Approved",
  },
  {
    slug: "recipe-sharing-app-template",
    name: "Recipe Sharing App Template (Pending Review)",
    category: "Source Code",
    seller: "marcus",
    fileType: "zip",
    fileSize: "33.1 MB",
    regularPrice: 69,
    discountPrice: null,
    tags: ["recipe", "food", "react", "template"],
    short: "Recipe sharing app template with collections, meal plans and shopping lists.",
    desc: "A recipe sharing application template with beautifully designed recipe cards, step-by-step cooking mode, collections, weekly meal planning and auto-generated shopping lists.\n\nIncludes the React frontend and a documented mock API layer so you can connect your preferred backend quickly.",
    status: "Pending",
  },
  {
    slug: "lumen-vector-illustrations",
    name: "Lumen — 120 Minimal Vector Illustrations",
    category: "Graphics & Illustrations",
    seller: "lena",
    fileType: "ai",
    fileSize: "86.0 MB",
    regularPrice: 39,
    discountPrice: 24,
    tags: ["illustration", "vector", "svg", "minimal", "brand"],
    short: "120 hand-drawn vector illustrations for websites, decks and product marketing.",
    desc: "Lumen is a library of 120 minimal vector illustrations covering technology, teamwork, creativity, finance and everyday life. Every illustration is drawn on a consistent grid with editable strokes and global colour swatches.\n\nYou receive AI, EPS and SVG source files plus transparent PNG exports in three sizes. Perfect for landing pages, onboarding screens, presentations and social posts.",
    status: "Approved",
  },
  {
    slug: "botanical-line-art-icons",
    name: "Botanical Line Art Icon Pack",
    category: "Icons & Fonts",
    seller: "lena",
    fileType: "zip",
    fileSize: "14.2 MB",
    regularPrice: 19,
    discountPrice: null,
    tags: ["icons", "svg", "botanical", "line art", "minimal"],
    short: "60 botanical line icons in SVG, PNG and icon font formats.",
    desc: "A calming set of 60 botanical line icons — leaves, flowers, branches, pots and garden tools — drawn with consistent 1.5px strokes. Ideal for wellness brands, stationery, packaging and cosy web designs.\n\nIncludes SVG files, transparent PNGs in three sizes, an icon font and a Figma component library.",
    status: "Approved",
  },
  {
    slug: "creators-notion-playbook",
    name: "The Creator's Notion Playbook (E-book)",
    category: "E-books",
    seller: "lena",
    fileType: "pdf",
    fileSize: "14.8 MB",
    regularPrice: 24,
    discountPrice: 14,
    tags: ["ebook", "notion", "productivity", "creators", "templates"],
    short: "A practical 120-page e-book for organising your creative business in Notion.",
    desc: "The Creator's Notion Playbook is a practical guide to planning, producing and publishing digital products without burning out. It covers content calendars, client pipelines, product launches and personal knowledge management.\n\nIncludes 120+ pages of actionable frameworks, 12 walkthrough spreads and links to ready-made Notion templates. Delivered as a beautifully typeset PDF.",
    status: "Approved",
  },
  {
    slug: "mastering-ui-motion-ebook",
    name: "Mastering UI Motion — Design E-book",
    category: "E-books",
    seller: "lena",
    fileType: "pdf",
    fileSize: "18.3 MB",
    regularPrice: 29,
    discountPrice: 19,
    tags: ["ebook", "motion", "design", "figma", "animation"],
    short: "Learn to design purposeful motion and micro-interactions for digital products.",
    desc: "Mastering UI Motion teaches a systematic approach to animation in product design. Learn easing, duration, choreography and accessibility through annotated examples and practical exercises.\n\nThe e-book includes 90 pages of theory and case studies, plus a companion Figma file with motion patterns you can remix in your own projects.",
    status: "Approved",
  },
  {
    slug: "abstract-3d-gradient-pack",
    name: "Abstract 3D Gradient Pack",
    category: "3D Assets",
    seller: "lena",
    fileType: "zip",
    fileSize: "74.6 MB",
    regularPrice: 35,
    discountPrice: 25,
    tags: ["3d", "gradient", "blender", "abstract", "renders"],
    short: "40 abstract 3D gradient shapes and renders for hero sections and branding.",
    desc: "Add depth to your projects with 40 abstract 3D gradient shapes. The pack includes pre-rendered 4K PNGs with transparent backgrounds, ready-to-use Blender scenes and smart object Photoshop mockups.\n\nColourful, soft-lit and modern, these shapes work beautifully in hero sections, app onboarding, pitch decks and social media visuals.",
    status: "Approved",
  },
  {
    slug: "lofi-focus-beats-music",
    name: "Lo-Fi Focus Beats — Royalty Free Music",
    category: "Audio & Music",
    seller: "lena",
    fileType: "mp3",
    fileSize: "98.0 MB",
    regularPrice: 29,
    discountPrice: 19,
    tags: ["music", "lofi", "royalty free", "background", "focus"],
    short: "12 calm lo-fi tracks for videos, streams, podcasts and study playlists.",
    desc: "A collection of 12 warm, calming lo-fi tracks produced for focus and productivity. Each track is delivered in high-quality MP3 and WAV formats with a clean instrumental mix that sits well under voice-overs.\n\nThe pack includes a commercial-use license, loop-friendly intros and 30-second cutdowns for social content.",
    status: "Approved",
  },
  {
    slug: "editorial-typography-font-duo",
    name: "Editorial Typography Font Duo",
    category: "Icons & Fonts",
    seller: "lena",
    fileType: "zip",
    fileSize: "8.5 MB",
    regularPrice: 45,
    discountPrice: null,
    tags: ["font", "typography", "editorial", "otf", "branding"],
    short: "A refined serif and sans-serif font duo for editorial and brand design.",
    desc: "A sophisticated pairing of two original typefaces: an expressive display serif for headlines and a clean geometric sans for body copy and interfaces. Both fonts include extensive Latin language support and thoughtful kerning.\n\nDelivered as OTF and TTF files with a commercial license, specimen poster and usage guide for editorial and brand projects.",
    status: "Approved",
  },
  {
    slug: "brand-style-guide-template",
    name: "Brand Style Guide Template",
    category: "Marketing Tools",
    seller: "lena",
    fileType: "pdf",
    fileSize: "11.4 MB",
    regularPrice: 32,
    discountPrice: 20,
    tags: ["branding", "style guide", "marketing", "brand", "template"],
    short: "A 24-page editable brand style guide template with grids and swatches.",
    desc: "Present your brand like a studio with this 24-page style guide template. It covers logo usage, colour palettes, typography hierarchy, imagery direction, tone of voice and social media applications.\n\nYou receive an editable Figma file, a PDF version and a practical checklist so you can deliver consistent brand experiences for every client.",
    status: "Approved",
  },
  {
    slug: "neon-social-media-templates",
    name: "Neon Gradient Social Media Templates",
    category: "Graphics & Illustrations",
    seller: "lena",
    fileType: "psd",
    fileSize: "68.0 MB",
    regularPrice: 27,
    discountPrice: 17,
    tags: ["social media", "instagram", "templates", "psd", "gradient"],
    short: "60 bold social media templates for Instagram posts, stories and covers.",
    desc: "Stand out in the feed with 60 bold, neon-gradient social media templates. The pack includes Instagram posts, carousel layouts, story frames, reel covers and YouTube thumbnails.\n\nEvery template is layered and fully editable in Photoshop with smart objects, so you can swap text and images in seconds. Font links and a quick-start guide are included.",
    status: "Approved",
  },
  {
    slug: "podcast-cover-art-kit",
    name: "Podcast Cover Art Kit",
    category: "Graphics & Illustrations",
    seller: "lena",
    fileType: "psd",
    fileSize: "40.9 MB",
    regularPrice: 22,
    discountPrice: null,
    tags: ["podcast", "cover art", "psd", "templates"],
    short: "Podcast cover art templates with bold typography and gradient treatments.",
    desc: "A set of 20 podcast cover art templates designed for modern shows. The layered PSD files include bold typographic layouts, gradient treatments and smart objects for your cover photo and show title.\n\nTemplates are sized for Apple Podcasts, Spotify and YouTube thumbnails.",
    status: "Rejected",
    rejectionReason:
      "Preview images contain visible stock watermarks that you do not own the rights to. Replace them with original artwork or properly licensed images and resubmit.",
  },
  {
    slug: "legacy-html-email-pack",
    name: "Legacy HTML Email Pack",
    category: "Marketing Tools",
    seller: "lena",
    fileType: "zip",
    fileSize: "6.3 MB",
    regularPrice: 18,
    discountPrice: 12,
    tags: ["email", "html", "marketing", "templates"],
    short: "Responsive HTML email templates for newsletters, launches and receipts.",
    desc: "A set of responsive HTML email templates covering newsletters, product launches, welcome sequences and transactional receipts. Tested in major email clients with clean inline CSS.\n\nIncludes a documentation file explaining how to customise colours, fonts and merge tags.",
    status: "Rejected",
    rejectionReason:
      "The uploaded archive only contains design screenshots, not the HTML email templates described in the listing. Please upload the actual template files and resubmit.",
  },
  {
    slug: "startup-pitch-deck-minimal",
    name: "Startup Pitch Deck — Minimal",
    category: "Presentation Templates",
    seller: "aria",
    fileType: "pptx",
    fileSize: "16.1 MB",
    regularPrice: 35,
    discountPrice: 25,
    tags: ["pitch deck", "startup", "presentation", "fundraising"],
    short: "Investor-ready pitch deck template with 45 minimal slides for startups.",
    desc: "Tell your story clearly with 45 minimal, investor-friendly slides. The deck covers problem, solution, market, product, traction, go-to-market, team and fundraising ask, with editable charts and device mockups.\n\nIncludes PowerPoint and Figma versions with a consistent grid, master styles and clear instructions for customisation.",
    status: "Archived",
  },
];

// ---------------------------------------------------------------------------
// Review comment pools
// ---------------------------------------------------------------------------
const commentPool = {
  5: [
    "Exceeded my expectations — the files are clean, well organised and easy to customise.",
    "Saved me at least a week of design work. The quality is outstanding for the price.",
    "Absolutely worth it. Everything in the description was included and the documentation is clear.",
    "Beautiful, modern and production-ready. I'll definitely buy from this creator again.",
    "The attention to detail is fantastic. Setup took minutes and the result looks premium.",
  ],
  4: [
    "Really solid product with great structure. A few small tweaks and it was perfect for my project.",
    "Great value overall — clear documentation and nice attention to detail.",
    "Works exactly as described. Would love to see a few more variants in the next update.",
    "Good quality and easy to follow. Minor spacing tweaks needed but nothing blocking.",
  ],
  3: [
    "Good quality assets, though I expected a bit more variety in the pack. Still useful.",
    "Decent product. Setup took longer than expected but the end result is fine.",
    "Solid foundation overall — some sections needed rework for my use case.",
  ],
};

const jamieReviews = {
  "nova-saas-landing": {
    rating: 5,
    comment:
      "Nova is now powering our entire marketing site. The section components are well structured and customising the colours took minutes. The included Figma file was a huge bonus.",
  },
  "aurora-dashboard-ui-kit": {
    rating: 5,
    comment:
      "Easily the most complete dashboard kit I've used. Auto layout, variables and component variants are all set up properly. Saved our team days of work.",
  },
  "creators-notion-playbook": {
    rating: 4,
    comment:
      "Really practical playbook with frameworks I could apply immediately. I would have loved a few more launch case studies, but overall excellent value.",
  },
};

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const mongoClient = new MongoClient(MONGO_URI);
await mongoClient.connect();
const db = mongoClient.db();
console.log(`Connected to database "${db.databaseName}"`);

const users = db.collection("user");
const accounts = db.collection("account");
const sessions = db.collection("session");
const products = db.collection("products");
const orders = db.collection("orders");
const payments = db.collection("payments");
const reviews = db.collection("reviews");
const applications = db.collection("sellerApplications");

const demoEmails = [
  adminDef.email,
  ...sellerDefs.map((s) => s.email),
  ...buyerDefs.map((b) => b.email),
];

// Clean previous marketplace demo data
await Promise.all([
  products.deleteMany({}),
  orders.deleteMany({}),
  payments.deleteMany({}),
  reviews.deleteMany({}),
  applications.deleteMany({}),
]);
// Normalize legacy accounts created before role/status/wishlist fields existed
await users.updateMany(
  { $or: [{ role: { $exists: false } }, { role: null }] },
  { $set: { role: "Buyer" } }
);
await users.updateMany(
  { $or: [{ status: { $exists: false } }, { status: null }] },
  { $set: { status: "active" } }
);
await users.updateMany(
  { wishlist: { $exists: false } },
  { $set: { wishlist: [] } }
);

// Remove throwaway accounts created by automated verification scripts (if any)
const smokeUsers = await users
  .find({ email: /^(?:smoke-buyer-|flow-|esc-|weak-)/ })
  .project({ _id: 1 })
  .toArray();
if (smokeUsers.length) {
  const smokeIds = smokeUsers.map((u) => u._id);
  await Promise.all([
    sessions.deleteMany({ userId: { $in: smokeIds } }),
    accounts.deleteMany({ userId: { $in: smokeIds } }),
    applications.deleteMany({ userId: { $in: smokeIds } }),
    users.deleteMany({ _id: { $in: smokeIds } }),
  ]);
}

const oldDemoUsers = await users.find({ email: { $in: demoEmails } }).toArray();
const oldIds = oldDemoUsers.map((u) => u._id);
if (oldIds.length) {
  await Promise.all([
    sessions.deleteMany({ userId: { $in: oldIds } }),
    accounts.deleteMany({ userId: { $in: oldIds } }),
    users.deleteMany({ _id: { $in: oldIds } }),
  ]);
}
console.log("Cleared previous demo marketplace data");

const passwordHash = await hashPassword(PASSWORD);

async function createUser(def, role, extra = {}) {
  const createdAt = daysAgo(def.daysAgo, 9, 30);
  const doc = {
    _id: new ObjectId(),
    name: def.name,
    email: def.email,
    emailVerified: true,
    image: def.image || null,
    role,
    status: "active",
    phone: def.phone || "",
    bio: def.bio || "",
    wishlist: [],
    createdAt,
    updatedAt: createdAt,
    ...extra,
  };
  await users.insertOne(doc);
  await accounts.insertOne({
    _id: new ObjectId(),
    accountId: String(doc._id),
    providerId: "credential",
    userId: doc._id,
    password: passwordHash,
    createdAt,
    updatedAt: createdAt,
  });
  return doc;
}

const adminUser = await createUser(adminDef, "Admin");
const sellers = {};
for (const def of sellerDefs) {
  sellers[def.key] = await createUser(def, "Seller", { verifiedSeller: true });
}
const buyers = {};
for (const def of buyerDefs) {
  buyers[def.key] = await createUser(def, "Buyer");
}
console.log(`Created ${1 + sellerDefs.length + buyerDefs.length} demo users`);

// ---------------------------------------------------------------------------
// Products + placeholder files
// ---------------------------------------------------------------------------
const storageDir = path.join(workspaceRoot, "server", "storage", "products");
fs.mkdirSync(storageDir, { recursive: true });

const productBySlug = {};
for (let i = 0; i < productDefs.length; i++) {
  const def = productDefs[i];
  const seller = sellers[def.seller];
  const createdDaysAgo = 175 - i * 6;
  const createdAt = daysAgo(createdDaysAgo, 10, 15);
  const updatedAt = daysAgo(Math.max(0, createdDaysAgo - 2), 12, 0);
  const reviewedAt = new Date(createdAt.getTime() + 1.5 * DAY);
  const effectivePrice = def.discountPrice ?? def.regularPrice;
  const fileKey = `seed-${def.slug}.${def.fileType}`;
  const originalFileName = `${def.slug}.${def.fileType}`;

  // Placeholder digital file so admin-approved downloads work end-to-end.
  const fileContent = `PixelMart demo product file\nProduct: ${def.name}\nCreator: ${seller.name}\n\nThis placeholder file represents the downloadable digital asset in this demo seed.\nReplace it by uploading a real file from the Seller Dashboard.\n`;
  fs.writeFileSync(path.join(storageDir, fileKey), fileContent, "utf8");

  const doc = {
    _id: new ObjectId(),
    name: def.name,
    category: def.category,
    shortDescription: def.short,
    description: def.desc,
    thumbnail: img(`${def.slug}-thumb`),
    previewImages: [
      img(`${def.slug}-1`),
      img(`${def.slug}-2`),
      img(`${def.slug}-3`),
    ],
    tags: def.tags,
    fileType: def.fileType,
    fileSize: def.fileSize,
    regularPrice: def.regularPrice,
    discountPrice: def.discountPrice,
    effectivePrice,
    fileKey,
    originalFileName,
    status: def.status,
    rejectionReason: def.rejectionReason || null,
    sellerId: seller._id,
    sellerName: seller.name,
    sellerImage: seller.image,
    totalSales: 0,
    rating: 0,
    reviewCount: 0,
    createdAt,
    updatedAt,
    createdDaysAgo,
    reviewedAt: def.status === "Pending" ? null : reviewedAt,
    reviewedBy: def.status === "Pending" ? null : adminUser.name,
  };
  await products.insertOne(doc);
  productBySlug[def.slug] = doc;
}

// Wishlist for the main demo buyer
const wishlistSlugs = [
  "portfolio-folio-website",
  "brand-style-guide-template",
  "editorial-typography-font-duo",
];
await users.updateOne(
  { _id: buyers.jamie._id },
  { $set: { wishlist: wishlistSlugs.map((slug) => String(productBySlug[slug]._id)) } }
);

const approvedSlugs = productDefs
  .filter((p) => p.status === "Approved")
  .map((p) => p.slug);

// ---------------------------------------------------------------------------
// Orders, payments, reviews
// ---------------------------------------------------------------------------
let orderCounter = 0;
let paymentCounter = 0;
const paidOrders = [];
const reviewDocs = [];

function buildItems(itemsPlan) {
  return itemsPlan.map(({ product, downloaded }) => {
    const price = product.effectivePrice;
    return {
      productId: product._id,
      name: product.name,
      thumbnail: product.thumbnail,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      regularPrice: product.regularPrice,
      discountPrice: product.discountPrice,
      price,
      quantity: 1,
      commission: round2(price * 0.1),
      netEarning: round2(price * 0.9),
      downloadedAt: downloaded || null,
      downloadCount: downloaded ? 1 : 0,
      _downloaded: Boolean(downloaded),
    };
  });
}

async function createOrder({ buyer, days, itemsPlan, paymentStatus = "paid", hour = 14 }) {
  orderCounter += 1;
  const createdAt = daysAgo(days, hour, (orderCounter * 7) % 60);
  const items = buildItems(itemsPlan);
  const subtotal = round2(
    items.reduce((sum, item) => sum + item.regularPrice, 0)
  );
  const totalAmount = round2(items.reduce((sum, item) => sum + item.price, 0));
  const discount = round2(Math.max(0, subtotal - totalAmount));
  const paidAt = paymentStatus === "paid" ? new Date(createdAt.getTime() + 3 * 60 * 1000) : null;
  const orderNumber = `PX-${(170000 + orderCounter * 97).toString(36).toUpperCase()}-${300 + orderCounter}`;

  items.forEach((item) => {
    if (item._downloaded && paidAt) {
      const downloadDate = new Date(paidAt.getTime() + 6 * 60 * 60 * 1000);
      item.downloadedAt = downloadDate.getTime() > now.getTime() ? paidAt : downloadDate;
    }
    delete item._downloaded;
  });

  const transactionId = paymentStatus === "paid" ? `pi_3PxDemo${String(orderCounter).padStart(4, "0")}X${Math.floor(rng() * 1e6).toString(36)}` : undefined;
  const doc = {
    _id: new ObjectId(),
    orderNumber,
    buyerId: buyer._id,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    items,
    subtotal,
    discount,
    totalAmount,
    paymentStatus,
    orderStatus:
      paymentStatus === "paid"
        ? "Completed"
        : paymentStatus === "failed"
          ? "Payment Failed"
          : "Pending Payment",
    paymentGateway: "Stripe",
    stripeSessionId: `cs_test_demo_${String(orderCounter).padStart(4, "0")}`,
    ...(transactionId ? { transactionId } : {}),
    createdAt,
    updatedAt: paidAt || createdAt,
    paidAt,
  };
  await orders.insertOne(doc);

  if (paymentStatus === "paid" && paidAt) {
    paymentCounter += 1;
    await payments.insertOne({
      _id: new ObjectId(),
      orderId: doc._id,
      orderNumber,
      transactionId,
      stripeSessionId: doc.stripeSessionId,
      buyerId: buyer._id,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      amount: totalAmount,
      currency: "usd",
      paymentGateway: "Stripe",
      status: "paid",
      paymentStatus: "paid",
      validationDate: paidAt,
      gatewayDetails: {
        sessionId: doc.stripeSessionId,
        paymentIntent: transactionId,
        paymentStatus: "paid",
        amountTotal: Math.round(totalAmount * 100),
        currency: "usd",
        customerEmail: buyer.email,
      },
      createdAt: paidAt,
    });
    paidOrders.push(doc);
  }
  return doc;
}

function addReview(buyer, product, order, rating, comment, paidAt, extraDays = 1.5) {
  let createdAt = new Date(paidAt.getTime() + extraDays * DAY);
  if (createdAt.getTime() > now.getTime() - DAY) {
    createdAt = new Date(Math.min(now.getTime() - 2 * 60 * 60 * 1000, paidAt.getTime() + 30 * 60 * 1000));
  }
  const doc = {
    _id: new ObjectId(),
    productId: product._id,
    productName: product.name,
    productThumbnail: product.thumbnail,
    buyerId: buyer._id,
    buyerName: buyer.name,
    buyerImage: buyer.image || null,
    sellerId: product.sellerId,
    sellerName: product.sellerName || "",
    rating,
    comment,
    verifiedPurchase: true,
    createdAt,
    updatedAt: createdAt,
  };
  reviewDocs.push(doc);
  return doc;
}

// --- Jamie (main buyer) fixed orders ---
const jamie = buyers.jamie;
const jamiePlans = [
  {
    days: 140,
    items: [{ slug: "nova-saas-landing", downloaded: true }],
    review: jamieReviews["nova-saas-landing"],
  },
  {
    days: 110,
    items: [{ slug: "aurora-dashboard-ui-kit", downloaded: true }],
    review: jamieReviews["aurora-dashboard-ui-kit"],
  },
  {
    days: 70,
    items: [{ slug: "taskflow-project-manager-source", downloaded: true }],
  },
  {
    days: 40,
    items: [
      { slug: "creators-notion-playbook", downloaded: true },
      { slug: "abstract-3d-gradient-pack", downloaded: false },
    ],
    review: jamieReviews["creators-notion-playbook"],
    reviewSlug: "creators-notion-playbook",
  },
  {
    days: 12,
    items: [{ slug: "botanical-line-art-icons", downloaded: false }],
  },
];

for (const plan of jamiePlans) {
  const order = await createOrder({
    buyer: jamie,
    days: plan.days,
    itemsPlan: plan.items.map((it) => ({
      product: productBySlug[it.slug],
      downloaded: it.downloaded,
    })),
  });
  if (plan.review) {
    const slug = plan.reviewSlug || plan.items[0].slug;
    addReview(
      jamie,
      productBySlug[slug],
      order,
      plan.review.rating,
      plan.review.comment,
      order.paidAt
    );
  }
}

// Pending order for Jamie (unpaid — visible in purchases as "Awaiting payment confirmation")
await createOrder({
  buyer: jamie,
  days: 1,
  hour: 9,
  itemsPlan: [{ product: productBySlug["editorial-typography-font-duo"], downloaded: false }],
  paymentStatus: "pending",
});

// Failed payment order for Daniel
await createOrder({
  buyer: buyers.daniel,
  days: 4,
  hour: 20,
  itemsPlan: [{ product: productBySlug["ecommerce-starter-stripe"], downloaded: false }],
  paymentStatus: "failed",
});

// --- Other buyers' paid orders ---
const otherBuyerKeys = ["priya", "daniel", "sofia", "ethan", "mia"];
for (const key of otherBuyerKeys) {
  const buyer = buyers[key];
  const bought = new Set();
  let created = 0;
  let attempts = 0;
  const targetOrders = 4 + Math.floor(rng() * 2); // 4 or 5
  while (created < targetOrders && attempts < 80) {
    attempts += 1;
    const days = 4 + Math.floor(rng() * 160);
    const candidates = approvedSlugs.filter((slug) => {
      const product = productBySlug[slug];
      return product.createdDaysAgo > days + 2 && !bought.has(slug);
    });
    if (!candidates.length) continue;
    const count = rng() > 0.72 && candidates.length > 1 ? 2 : 1;
    const chosen = [];
    const pool = [...candidates];
    while (chosen.length < count && pool.length) {
      const idx = Math.floor(rng() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }
    const itemsPlan = chosen.map((slug) => ({
      product: productBySlug[slug],
      downloaded: rng() > 0.28,
    }));
    const order = await createOrder({
      buyer,
      days,
      hour: 9 + Math.floor(rng() * 10),
      itemsPlan,
    });
    chosen.forEach((slug) => bought.add(slug));

    // Reviews for some purchased items
    for (const slug of chosen) {
      if (rng() > 0.62) continue;
      if (reviewDocs.some((r) => String(r.buyerId) === String(buyer._id) && String(r.productId) === String(productBySlug[slug]._id))) continue;
      const roll = rng();
      const rating = roll < 0.62 ? 5 : roll < 0.9 ? 4 : 3;
      const poolComments = commentPool[rating];
      const comment = poolComments[Math.floor(rng() * poolComments.length)];
      addReview(buyer, productBySlug[slug], order, rating, comment, order.paidAt, 1 + rng() * 5);
    }
    created += 1;
  }
}

await reviews.insertMany(reviewDocs);
console.log(`Inserted ${orderCounter} orders, ${paymentCounter} payments, ${reviewDocs.length} reviews`);

// ---------------------------------------------------------------------------
// Recompute product sales & review aggregates
// ---------------------------------------------------------------------------
const salesByProduct = new Map();
for (const order of paidOrders) {
  for (const item of order.items) {
    const key = String(item.productId);
    salesByProduct.set(key, (salesByProduct.get(key) || 0) + (item.quantity || 1));
  }
}
for (const def of productDefs) {
  const product = productBySlug[def.slug];
  const productReviews = reviewDocs.filter(
    (r) => String(r.productId) === String(product._id)
  );
  const rating = productReviews.length
    ? Math.round(
        (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length) * 10
      ) / 10
    : 0;
  product.totalSales = salesByProduct.get(String(product._id)) || 0;
  product.rating = rating;
  product.reviewCount = productReviews.length;
  await products.updateOne(
    { _id: product._id },
    { $set: { totalSales: product.totalSales, rating, reviewCount: product.reviewCount } }
  );
}

// ---------------------------------------------------------------------------
// Seller applications
// ---------------------------------------------------------------------------
const applicationDocs = [
  {
    userId: sellers.aria._id,
    userName: sellers.aria.name,
    userEmail: sellers.aria.email,
    userImage: sellers.aria.image,
    storeName: "Northstar Studio",
    storeDescription:
      "Northstar Studio creates modern SaaS website templates, dashboard UI kits and mobile app designs. Every product is carefully crafted, documented and easy to customise for your brand.",
    phone: sellers.aria.phone,
    website: "https://northstar.studio",
    status: "Approved",
    adminNote: "Portfolio and sample work look excellent. Welcome to PixelMart!",
    createdAt: daysAgo(186, 10),
    reviewedAt: daysAgo(184, 15),
    reviewedBy: adminUser.name,
    updatedAt: daysAgo(184, 15),
  },
  {
    userId: sellers.marcus._id,
    userName: sellers.marcus.name,
    userEmail: sellers.marcus.email,
    userImage: sellers.marcus.image,
    storeName: "Codeforge Labs",
    storeDescription:
      "Codeforge Labs builds production-ready source code and developer starter kits: full-stack apps, API boilerplates and admin dashboards with clean architecture and documentation.",
    phone: sellers.marcus.phone,
    website: "https://codeforge.example.com",
    status: "Approved",
    adminNote: "Strong code samples. Approved.",
    createdAt: daysAgo(180, 11),
    reviewedAt: daysAgo(178, 16),
    reviewedBy: adminUser.name,
    updatedAt: daysAgo(178, 16),
  },
  {
    userId: sellers.lena._id,
    userName: sellers.lena.name,
    userEmail: sellers.lena.email,
    userImage: sellers.lena.image,
    storeName: "Lumen Creative",
    storeDescription:
      "Lumen Creative is the shop of illustrator and designer Lena Ortiz. I sell hand-drawn vector packs, icon sets, e-books and design resources that help creative teams move faster.",
    phone: sellers.lena.phone,
    website: "https://lumencreative.example.com",
    status: "Approved",
    adminNote: "Beautiful original portfolio. Approved.",
    createdAt: daysAgo(172, 10),
    reviewedAt: daysAgo(170, 12),
    reviewedBy: adminUser.name,
    updatedAt: daysAgo(170, 12),
  },
  {
    userId: buyers.noah._id,
    userName: buyers.noah.name,
    userEmail: buyers.noah.email,
    userImage: buyers.noah.image,
    storeName: "Pixel Forge Studio",
    storeDescription:
      "Pixel Forge Studio builds dark-mode dashboard templates and React components for indie SaaS founders. I would love to sell my component kits and dashboard themes on PixelMart.",
    phone: buyers.noah.phone,
    website: "https://pixelforge.example.com",
    status: "Pending",
    adminNote: null,
    createdAt: daysAgo(2, 13),
    reviewedAt: null,
    updatedAt: daysAgo(2, 13),
  },
  {
    userId: buyers.priya._id,
    userName: buyers.priya.name,
    userEmail: buyers.priya.email,
    userImage: buyers.priya.image,
    storeName: "Priya's Template Shop",
    storeDescription:
      "I make templates for social media and small businesses. More details coming soon.",
    phone: buyers.priya.phone,
    website: "",
    status: "Rejected",
    adminNote:
      "Your store description is too brief and no portfolio or sample work was provided. Please add more detail about your products and a link to your work, then re-apply.",
    createdAt: daysAgo(34, 12),
    reviewedAt: daysAgo(32, 10),
    reviewedBy: adminUser.name,
    updatedAt: daysAgo(32, 10),
  },
];
await applications.insertMany(applicationDocs);
console.log(`Inserted ${applicationDocs.length} seller applications`);

// Ensure helpful indexes exist even if the API has not been started yet
await Promise.all([
  products.createIndex({ status: 1, createdAt: -1 }),
  products.createIndex({ sellerId: 1, status: 1 }),
  orders.createIndex({ buyerId: 1, paymentStatus: 1 }),
  reviews.createIndex({ productId: 1, buyerId: 1 }, { unique: true }),
  payments.createIndex({ orderId: 1 }),
]);
console.log("Indexes ensured");

await mongoClient.close();

const approvedCount = productDefs.filter((p) => p.status === "Approved").length;
const statusTotals = productDefs.reduce(
  (acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  },
  {}
);
const pendingCount = statusTotals.Pending || 0;
const rejectedCount = statusTotals.Rejected || 0;
const archivedCount = statusTotals.Archived || 0;
console.log("\nPixelMart demo data seeded successfully!");
console.log("------------------------------------------------");
console.log(`Admin  : ${adminDef.email} / ${PASSWORD}`);
console.log(`Seller : ${sellerDefs[0].email} / ${PASSWORD} (also ${sellerDefs[1].email}, ${sellerDefs[2].email})`);
console.log(`Buyer  : ${buyers.jamie.email} / ${PASSWORD} (also priya@, daniel@, sofia@, ethan@, mia@, noah@)`);
console.log(`Products: ${productDefs.length} total (${approvedCount} approved, ${pendingCount} pending, ${rejectedCount} rejected, ${archivedCount} archived)`);
console.log(`Orders: ${orderCounter} (${paymentCounter} paid) · Reviews: ${reviewDocs.length}`);
console.log(`Sample files written to: ${storageDir}`);
