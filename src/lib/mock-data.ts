// ─── Types ───────────────────────────────────────────────────────────────────

export type CustomerSegment = "New" | "Frequent" | "Seasonal" | "High Value" | "Lost";
export type LeadSource = "IndiaMart" | "TradeIndia" | "WhatsApp" | "Website" | "Walk-in" | "Busy ERP" | "Google Ads" | "Facebook/Instagram";
export type LeadStage = "Inquiry" | "Need Analysis" | "Demo/Sample" | "Negotiation" | "Closing" | "Lost";
export type AIScore = "Hot" | "Warm" | "Cold";
export type CallStatus = "Answered" | "Missed";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  segment: CustomerSegment;
  source: LeadSource;
  lastContact: string;
  totalOrders: number;
  totalValue: number;
  createdAt: string;
  gst?: string;
  notes?: string;
}

export interface Order {
  id: string;
  customerId: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: "Pending" | "Confirmed" | "Dispatched" | "Delivered" | "Cancelled";
  paymentStatus: "Pending" | "Partial" | "Paid";
  amountPaid: number;
}

export interface OrderItem {
  product: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Enquiry {
  id: string;
  source: LeadSource;
  product: string;
  category?: string;
  qty?: number;
  value?: number;
  date: string;
  notes?: string;
}

export interface Lead {
  id: string;
  customerId?: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  productInterest: string;     // primary / most recent product interest
  source: LeadSource;          // primary source (kept for backward compat)
  sources: LeadSource[];       // all platforms this lead came from
  enquiries: Enquiry[];        // every enquiry across all platforms
  tags: string[];              // custom labels e.g. "bulk", "hotel", "urgent"
  stage: LeadStage;
  value: number;               // total estimated value across all enquiries
  daysOld: number;
  aiScore: AIScore;
  assignee: string;
  notes?: string;
  createdAt: string;
  lastFollowUp?: string;
}

export interface WhatsAppMessage {
  id: string;
  direction: "inbound" | "outbound";
  text: string;
  timestamp: string;
  status?: "sent" | "delivered" | "read";
}

export interface WhatsAppConversation {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  source: LeadSource;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: WhatsAppMessage[];
}

export interface CallLog {
  id: string;
  customerId?: string;
  callerName: string;
  phone: string;
  duration: number; // seconds
  date: string;
  status: CallStatus;
  aiSummary: string;
  enquiryType: string;
  productInterest: string;
  customerNeed: string;
  nextAction: string;
  transcript: TranscriptLine[];
}

export interface TranscriptLine {
  speaker: "Agent" | "Customer";
  text: string;
  time: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  leadsAssigned: number;
  leadsConverted: number;
  avgResponseTime: string;
  totalRevenue: number;
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
  purchases: number;
}

export interface CategoryRevenue {
  category: string;
  revenue: number;
  units: number;
}

export interface Activity {
  id: string;
  type: "call" | "whatsapp" | "order" | "lead" | "note";
  description: string;
  customerName: string;
  time: string;
  icon: string;
}

// ─── Customers ───────────────────────────────────────────────────────────────

export const customers: Customer[] = [
  {
    id: "C001",
    name: "Rajesh Kumar Agarwal",
    phone: "9876543210",
    email: "rajesh.agarwal@gmail.com",
    city: "Surat",
    state: "Gujarat",
    segment: "High Value",
    source: "IndiaMart",
    lastContact: "2026-05-05",
    totalOrders: 18,
    totalValue: 485000,
    createdAt: "2024-03-12",
    gst: "24AAACR5055K1Z5",
  },
  {
    id: "C002",
    name: "Priya Mehta",
    phone: "9845671234",
    email: "priya.mehta@yahoo.com",
    city: "Ahmedabad",
    state: "Gujarat",
    segment: "Frequent",
    source: "TradeIndia",
    lastContact: "2026-05-03",
    totalOrders: 9,
    totalValue: 162000,
    createdAt: "2024-07-20",
  },
  {
    id: "C003",
    name: "Suresh Chand Jain",
    phone: "9712345678",
    email: "sureshcjain@hotmail.com",
    city: "Jaipur",
    state: "Rajasthan",
    segment: "Seasonal",
    source: "WhatsApp",
    lastContact: "2026-04-28",
    totalOrders: 3,
    totalValue: 54000,
    createdAt: "2025-01-05",
    gst: "08AABCS1429B1Z1",
  },
  {
    id: "C004",
    name: "Anita Sharma",
    phone: "9988776655",
    email: "anita.sharma@gmail.com",
    city: "Ludhiana",
    state: "Punjab",
    segment: "Frequent",
    source: "Website",
    lastContact: "2026-05-01",
    totalOrders: 7,
    totalValue: 118500,
    createdAt: "2024-09-14",
  },
  {
    id: "C005",
    name: "Mohammed Irfan Sheikh",
    phone: "9654321098",
    email: "irfan.sheikh@gmail.com",
    city: "Mumbai",
    state: "Maharashtra",
    segment: "High Value",
    source: "IndiaMart",
    lastContact: "2026-05-04",
    totalOrders: 22,
    totalValue: 672000,
    createdAt: "2023-11-08",
    gst: "27AAAFM4986Q1ZK",
  },
  {
    id: "C006",
    name: "Kavita Reddy",
    phone: "9823456789",
    email: "kavita.reddy@gmail.com",
    city: "Hyderabad",
    state: "Telangana",
    segment: "New",
    source: "IndiaMart",
    lastContact: "2026-05-06",
    totalOrders: 1,
    totalValue: 24500,
    createdAt: "2026-04-30",
  },
  {
    id: "C007",
    name: "Harpreet Singh Bhatia",
    phone: "9765432109",
    email: "harpreet.bhatia@gmail.com",
    city: "Chandigarh",
    state: "Punjab",
    segment: "Lost",
    source: "TradeIndia",
    lastContact: "2025-12-10",
    totalOrders: 4,
    totalValue: 68000,
    createdAt: "2024-05-22",
  },
  {
    id: "C008",
    name: "Sunita Patel",
    phone: "9345678901",
    email: "sunita.patel@gmail.com",
    city: "Vadodara",
    state: "Gujarat",
    segment: "Seasonal",
    source: "WhatsApp",
    lastContact: "2026-04-25",
    totalOrders: 2,
    totalValue: 38000,
    createdAt: "2025-08-11",
  },
  {
    id: "C009",
    name: "Naresh Kumar Bansal",
    phone: "9234567890",
    email: "naresh.bansal@gmail.com",
    city: "Delhi",
    state: "Delhi",
    segment: "High Value",
    source: "IndiaMart",
    lastContact: "2026-05-05",
    totalOrders: 31,
    totalValue: 895000,
    createdAt: "2023-06-15",
    gst: "07AACPG7832M1Z9",
  },
  {
    id: "C010",
    name: "Rekha Nair",
    phone: "9456789012",
    email: "rekha.nair@gmail.com",
    city: "Kochi",
    state: "Kerala",
    segment: "Frequent",
    source: "Website",
    lastContact: "2026-04-20",
    totalOrders: 6,
    totalValue: 92000,
    createdAt: "2024-12-03",
  },
  {
    id: "C011",
    name: "Deepak Verma",
    phone: "9567890123",
    email: "deepak.verma@gmail.com",
    city: "Kanpur",
    state: "Uttar Pradesh",
    segment: "Seasonal",
    source: "TradeIndia",
    lastContact: "2026-04-30",
    totalOrders: 3,
    totalValue: 47000,
    createdAt: "2025-03-18",
  },
  {
    id: "C012",
    name: "Pooja Agarwal",
    phone: "9678901234",
    email: "pooja.agarwal@gmail.com",
    city: "Bangalore",
    state: "Karnataka",
    segment: "New",
    source: "IndiaMart",
    lastContact: "2026-05-06",
    totalOrders: 1,
    totalValue: 18000,
    createdAt: "2026-05-01",
  },
  {
    id: "C013",
    name: "Ramesh Chandra Saxena",
    phone: "9789012345",
    email: "ramesh.saxena@gmail.com",
    city: "Agra",
    state: "Uttar Pradesh",
    segment: "Frequent",
    source: "Walk-in",
    lastContact: "2026-05-02",
    totalOrders: 11,
    totalValue: 198000,
    createdAt: "2024-02-28",
    gst: "09AAACR5055K1Z8",
  },
  {
    id: "C014",
    name: "Nalini Krishnamurthy",
    phone: "9890123456",
    email: "nalini.krishna@gmail.com",
    city: "Chennai",
    state: "Tamil Nadu",
    segment: "Lost",
    source: "IndiaMart",
    lastContact: "2025-11-15",
    totalOrders: 2,
    totalValue: 31000,
    createdAt: "2025-04-09",
  },
  {
    id: "C015",
    name: "Sanjay Malhotra",
    phone: "9901234567",
    email: "sanjay.malhotra@gmail.com",
    city: "Noida",
    state: "Uttar Pradesh",
    segment: "High Value",
    source: "Website",
    lastContact: "2026-05-04",
    totalOrders: 14,
    totalValue: 326000,
    createdAt: "2024-01-20",
    gst: "09AAJPM3423K1ZB",
  },
  {
    id: "C016",
    name: "Meena Iyer",
    phone: "9012345678",
    email: "meena.iyer@gmail.com",
    city: "Pune",
    state: "Maharashtra",
    segment: "Seasonal",
    source: "WhatsApp",
    lastContact: "2026-04-27",
    totalOrders: 4,
    totalValue: 62000,
    createdAt: "2025-06-30",
  },
  {
    id: "C017",
    name: "Vikram Singh Rathore",
    phone: "9123456780",
    email: "vikram.rathore@gmail.com",
    city: "Jodhpur",
    state: "Rajasthan",
    segment: "Frequent",
    source: "TradeIndia",
    lastContact: "2026-04-22",
    totalOrders: 8,
    totalValue: 143000,
    createdAt: "2024-08-05",
    gst: "08AAFCV4896K1ZL",
  },
  {
    id: "C018",
    name: "Ritu Bansal",
    phone: "9234567801",
    email: "ritu.bansal@gmail.com",
    city: "Bhopal",
    state: "Madhya Pradesh",
    segment: "New",
    source: "IndiaMart",
    lastContact: "2026-05-05",
    totalOrders: 1,
    totalValue: 32000,
    createdAt: "2026-04-25",
  },
  {
    id: "C019",
    name: "Ajay Kumar Tiwari",
    phone: "9345678012",
    email: "ajay.tiwari@gmail.com",
    city: "Varanasi",
    state: "Uttar Pradesh",
    segment: "Lost",
    source: "Walk-in",
    lastContact: "2025-10-20",
    totalOrders: 3,
    totalValue: 41000,
    createdAt: "2024-11-12",
  },
  {
    id: "C020",
    name: "Shobha Nandakumar",
    phone: "9456780123",
    email: "shobha.nanda@gmail.com",
    city: "Coimbatore",
    state: "Tamil Nadu",
    segment: "Seasonal",
    source: "IndiaMart",
    lastContact: "2026-05-01",
    totalOrders: 2,
    totalValue: 28500,
    createdAt: "2025-09-14",
  },
];

// ─── Orders ──────────────────────────────────────────────────────────────────

export const orders: Order[] = [
  {
    id: "SO2024001",
    customerId: "C001",
    date: "2026-05-01",
    items: [
      { product: "Premium Cotton Towel Set", category: "Towels", quantity: 120, unitPrice: 350, total: 42000 },
      { product: "Mink Blanket Double Bed", category: "Blankets", quantity: 50, unitPrice: 1800, total: 90000 },
    ],
    total: 132000,
    status: "Dispatched",
    paymentStatus: "Partial",
    amountPaid: 80000,
  },
  {
    id: "SO2024002",
    customerId: "C001",
    date: "2026-03-15",
    items: [
      { product: "Bath Towel 500 GSM", category: "Towels", quantity: 200, unitPrice: 280, total: 56000 },
    ],
    total: 56000,
    status: "Delivered",
    paymentStatus: "Paid",
    amountPaid: 56000,
  },
  {
    id: "SO2024003",
    customerId: "C005",
    date: "2026-05-03",
    items: [
      { product: "Kashmiri Wool Blanket", category: "Blankets", quantity: 80, unitPrice: 2800, total: 224000 },
      { product: "King Size Bedsheet Set", category: "Bedsheets", quantity: 40, unitPrice: 1400, total: 56000 },
    ],
    total: 280000,
    status: "Confirmed",
    paymentStatus: "Partial",
    amountPaid: 150000,
  },
  {
    id: "SO2024004",
    customerId: "C009",
    date: "2026-05-02",
    items: [
      { product: "Door Curtains 7ft Pair", category: "Curtains", quantity: 100, unitPrice: 1200, total: 120000 },
      { product: "Window Curtains 5ft Pair", category: "Curtains", quantity: 60, unitPrice: 800, total: 48000 },
    ],
    total: 168000,
    status: "Pending",
    paymentStatus: "Pending",
    amountPaid: 0,
  },
  {
    id: "SO2024005",
    customerId: "C015",
    date: "2026-04-20",
    items: [
      { product: "Double Bed Cotton Bedsheet", category: "Bedsheets", quantity: 60, unitPrice: 950, total: 57000 },
      { product: "Hand Towel Pack of 6", category: "Towels", quantity: 30, unitPrice: 450, total: 13500 },
    ],
    total: 70500,
    status: "Delivered",
    paymentStatus: "Paid",
    amountPaid: 70500,
  },
  {
    id: "SO2024006",
    customerId: "C002",
    date: "2026-04-10",
    items: [
      { product: "AC Kambal Single", category: "Blankets", quantity: 100, unitPrice: 900, total: 90000 },
    ],
    total: 90000,
    status: "Delivered",
    paymentStatus: "Paid",
    amountPaid: 90000,
  },
  {
    id: "SO2024007",
    customerId: "C013",
    date: "2026-04-25",
    items: [
      { product: "Bath Towel 500 GSM", category: "Towels", quantity: 150, unitPrice: 280, total: 42000 },
      { product: "Face Towel Pack of 12", category: "Towels", quantity: 20, unitPrice: 380, total: 7600 },
    ],
    total: 49600,
    status: "Dispatched",
    paymentStatus: "Paid",
    amountPaid: 49600,
  },
  {
    id: "SO2024008",
    customerId: "C017",
    date: "2026-03-30",
    items: [
      { product: "Woolen Kambal Heavy", category: "Blankets", quantity: 40, unitPrice: 2200, total: 88000 },
    ],
    total: 88000,
    status: "Delivered",
    paymentStatus: "Paid",
    amountPaid: 88000,
  },
];

// ─── Leads ───────────────────────────────────────────────────────────────────

export const leads: Lead[] = [
  {
    // Multi-source: found on IndiaMart + separately in Busy ERP purchase records
    id: "L001",
    name: "Suresh Ramnath Textiles",
    phone: "9711234567",
    city: "Patna",
    productInterest: "Mink Blankets",
    source: "IndiaMart",
    sources: ["IndiaMart", "Busy ERP"],
    enquiries: [
      { id: "E001a", source: "IndiaMart", product: "Mink Blanket Double Bed", category: "Blankets", qty: 200, value: 85000, date: "2026-05-06", notes: "Looking for premium quality, wants sample first" },
      { id: "E001b", source: "Busy ERP",  product: "Bath Towel 500 GSM",      category: "Towels",   qty: 500, value: 90000, date: "2026-05-04", notes: "Raised purchase enquiry via Busy billing system" },
    ],
    tags: ["bulk", "repeat-potential"],
    stage: "Inquiry",
    value: 175000,
    daysOld: 0,
    aiScore: "Hot",
    assignee: "Priya Sharma",
    createdAt: "2026-05-06",
  },
  {
    id: "L002",
    name: "Bhavna Parikh Stores",
    phone: "9822345678",
    city: "Rajkot",
    productInterest: "Cotton Bedsheets",
    source: "TradeIndia",
    sources: ["TradeIndia"],
    enquiries: [
      { id: "E002a", source: "TradeIndia", product: "Cotton Bedsheet Double", category: "Bedsheets", qty: 100, value: 45000, date: "2026-05-05" },
    ],
    tags: [],
    stage: "Inquiry",
    value: 45000,
    daysOld: 1,
    aiScore: "Warm",
    assignee: "Rahul Kumar",
    createdAt: "2026-05-05",
  },
  {
    id: "L003",
    name: "Ganesh Prasad Sharma",
    phone: "9633456789",
    city: "Patna",
    productInterest: "Bath Towels Bulk",
    source: "IndiaMart",
    sources: ["IndiaMart"],
    enquiries: [
      { id: "E003a", source: "IndiaMart", product: "Bath Towel 500 GSM Bulk", category: "Towels", qty: 300, value: 60000, date: "2026-05-04", notes: "Hotel supplier, needs GST invoice" },
    ],
    tags: ["hotel"],
    stage: "Inquiry",
    value: 60000,
    daysOld: 2,
    aiScore: "Hot",
    assignee: "Anjali Singh",
    createdAt: "2026-05-04",
  },
  {
    id: "L004",
    name: "Seema Agarwal Fashion",
    phone: "9544567890",
    city: "Lucknow",
    productInterest: "Door Curtains",
    source: "WhatsApp",
    sources: ["WhatsApp"],
    enquiries: [
      { id: "E004a", source: "WhatsApp", product: "Door Curtains 7ft Pair", category: "Curtains", qty: 50, value: 32000, date: "2026-05-03", notes: "Referred by existing customer" },
    ],
    tags: ["referral"],
    stage: "Need Analysis",
    value: 32000,
    daysOld: 3,
    aiScore: "Warm",
    assignee: "Priya Sharma",
    lastFollowUp: "2026-05-04",
    createdAt: "2026-05-03",
  },
  {
    // Multi-source: enquired on IndiaMart for blankets + WhatsApp for kambal + Busy ERP sales history
    id: "L005",
    name: "Manoj Kumar Yadav & Sons",
    phone: "9455678901",
    city: "Gorakhpur",
    productInterest: "Woolen Blankets",
    source: "IndiaMart",
    sources: ["IndiaMart", "WhatsApp", "Busy ERP"],
    enquiries: [
      { id: "E005a", source: "IndiaMart", product: "Woolen Blanket Heavy Duty", category: "Blankets", qty: 150, value: 90000, date: "2026-05-02", notes: "Winter stock for retail chain" },
      { id: "E005b", source: "WhatsApp",  product: "Woolen Kambal Single",       category: "Blankets", qty: 100, value: 45000, date: "2026-05-01", notes: "WhatsApp follow-up with different product" },
      { id: "E005c", source: "Busy ERP",  product: "Mink Blanket Double Bed",    category: "Blankets", qty: 80,  value: 65000, date: "2026-04-28", notes: "Old Busy ERP purchase order record" },
    ],
    tags: ["bulk", "winter-stock", "high-value"],
    stage: "Need Analysis",
    value: 200000,
    daysOld: 4,
    aiScore: "Hot",
    assignee: "Rahul Kumar",
    lastFollowUp: "2026-05-03",
    createdAt: "2026-05-02",
  },
  {
    id: "L006",
    name: "Trupti Desai Enterprises",
    phone: "9366789012",
    city: "Surat",
    productInterest: "AC Blankets",
    source: "TradeIndia",
    sources: ["TradeIndia"],
    enquiries: [
      { id: "E006a", source: "TradeIndia", product: "AC Kambal Single", category: "Blankets", qty: 200, value: 55000, date: "2026-05-01" },
    ],
    tags: [],
    stage: "Need Analysis",
    value: 55000,
    daysOld: 5,
    aiScore: "Cold",
    assignee: "Anjali Singh",
    lastFollowUp: "2026-05-02",
    createdAt: "2026-05-01",
  },
  {
    // Multi-source: Website inquiry + Busy ERP previous order found
    id: "L007",
    name: "Nitin Goyal Home Decor",
    phone: "9277890123",
    city: "Faridabad",
    productInterest: "King Size Bedsheets",
    source: "Website",
    sources: ["Website", "Busy ERP"],
    enquiries: [
      { id: "E007a", source: "Website",   product: "King Size Bedsheet Set",     category: "Bedsheets", qty: 80, value: 56000, date: "2026-04-30", notes: "Filled contact form on website" },
      { id: "E007b", source: "Busy ERP",  product: "Double Bed Bedsheet Cotton", category: "Bedsheets", qty: 60, value: 42000, date: "2026-04-25", notes: "Previous purchase in Busy ERP records" },
    ],
    tags: ["bedsheets-specialist"],
    stage: "Demo/Sample",
    value: 98000,
    daysOld: 6,
    aiScore: "Hot",
    assignee: "Priya Sharma",
    lastFollowUp: "2026-05-01",
    createdAt: "2026-04-30",
  },
  {
    id: "L008",
    name: "Usha Devi Textiles",
    phone: "9188901234",
    city: "Indore",
    productInterest: "Bedsheet Sets",
    source: "IndiaMart",
    sources: ["IndiaMart"],
    enquiries: [
      { id: "E008a", source: "IndiaMart", product: "Bedsheet Set Double Bed", category: "Bedsheets", qty: 60, value: 48000, date: "2026-04-29" },
    ],
    tags: [],
    stage: "Demo/Sample",
    value: 48000,
    daysOld: 7,
    aiScore: "Warm",
    assignee: "Rahul Kumar",
    lastFollowUp: "2026-04-30",
    createdAt: "2026-04-29",
  },
  {
    // Multi-source: Hotel chain — IndiaMart + Busy ERP + WhatsApp — different towel products
    id: "L009",
    name: "Pankaj Bhatnagar Hotels",
    phone: "9099012345",
    city: "Ghaziabad",
    productInterest: "Towel Sets Hotel",
    source: "IndiaMart",
    sources: ["IndiaMart", "Busy ERP", "WhatsApp"],
    enquiries: [
      { id: "E009a", source: "IndiaMart", product: "Hotel Bath Towel 500 GSM",  category: "Towels", qty: 500, value: 90000, date: "2026-04-27", notes: "Luxury hotel chain bulk requirement" },
      { id: "E009b", source: "Busy ERP",  product: "Face Towel Pack of 12",     category: "Towels", qty: 200, value: 76000, date: "2026-04-25", notes: "Busy ERP import from previous vendor" },
      { id: "E009c", source: "WhatsApp",  product: "Hand Towel Embroidered Set", category: "Towels", qty: 300, value: 54000, date: "2026-04-22", notes: "Followed up on WhatsApp separately" },
    ],
    tags: ["hotel", "bulk", "high-value", "urgent"],
    stage: "Demo/Sample",
    value: 220000,
    daysOld: 9,
    aiScore: "Hot",
    assignee: "Vijay Tomar",
    lastFollowUp: "2026-04-29",
    createdAt: "2026-04-27",
  },
  {
    id: "L010",
    name: "Jyoti Kumari Traders",
    phone: "9810123456",
    city: "Ranchi",
    productInterest: "Mink Blankets",
    source: "WhatsApp",
    sources: ["WhatsApp"],
    enquiries: [
      { id: "E010a", source: "WhatsApp", product: "Mink Blanket Double Bed", category: "Blankets", qty: 100, value: 95000, date: "2026-04-25", notes: "Festival season stock requirement" },
    ],
    tags: ["festival-season"],
    stage: "Negotiation",
    value: 95000,
    daysOld: 11,
    aiScore: "Hot",
    assignee: "Anjali Singh",
    lastFollowUp: "2026-05-04",
    createdAt: "2026-04-25",
  },
  {
    // Multi-source: IndiaMart + TradeIndia — same company, different products on each platform
    id: "L011",
    name: "Ravi Shankar Gupta Wholesale",
    phone: "9721234567",
    city: "Nagpur",
    productInterest: "Winter Blankets Bulk",
    source: "IndiaMart",
    sources: ["IndiaMart", "TradeIndia"],
    enquiries: [
      { id: "E011a", source: "IndiaMart",  product: "Woolen Blanket Heavy Bulk",  category: "Blankets", qty: 300, value: 210000, date: "2026-04-22", notes: "Pan-India wholesale distributor" },
      { id: "E011b", source: "TradeIndia", product: "Mink Blanket Assorted Sizes", category: "Blankets", qty: 200, value: 130000, date: "2026-04-18", notes: "Came via TradeIndia listing for mink blankets" },
    ],
    tags: ["wholesale", "distributor", "high-value"],
    stage: "Negotiation",
    value: 340000,
    daysOld: 14,
    aiScore: "Hot",
    assignee: "Vijay Tomar",
    lastFollowUp: "2026-05-03",
    createdAt: "2026-04-22",
  },
  {
    id: "L012",
    name: "Champa Devi Retail",
    phone: "9632345678",
    city: "Agra",
    productInterest: "Cotton Towels",
    source: "Walk-in",
    sources: ["Walk-in"],
    enquiries: [
      { id: "E012a", source: "Walk-in", product: "Cotton Towel Set of 6", category: "Towels", qty: 40, value: 28000, date: "2026-04-28", notes: "Walked into office directly" },
    ],
    tags: ["local"],
    stage: "Negotiation",
    value: 28000,
    daysOld: 8,
    aiScore: "Warm",
    assignee: "Priya Sharma",
    lastFollowUp: "2026-05-02",
    createdAt: "2026-04-28",
  },
  {
    id: "L013",
    name: "Karunesh Malviya Furnishings",
    phone: "9543456789",
    city: "Bhopal",
    productInterest: "Curtains Bulk",
    source: "TradeIndia",
    sources: ["TradeIndia"],
    enquiries: [
      { id: "E013a", source: "TradeIndia", product: "Door Curtain 7ft Bulk", category: "Curtains", qty: 200, value: 165000, date: "2026-04-16", notes: "Interior decorator — confirmed order" },
    ],
    tags: ["interior-decorator"],
    stage: "Closing",
    value: 165000,
    daysOld: 20,
    aiScore: "Hot",
    assignee: "Vijay Tomar",
    lastFollowUp: "2026-04-28",
    createdAt: "2026-04-16",
  },
  {
    id: "L014",
    name: "Asha Bajpai Collections",
    phone: "9454567890",
    city: "Allahabad",
    productInterest: "Bedsheets Cotton",
    source: "IndiaMart",
    sources: ["IndiaMart"],
    enquiries: [
      { id: "E014a", source: "IndiaMart", product: "Cotton Bedsheet Double Bed", category: "Bedsheets", qty: 90, value: 82000, date: "2026-04-18" },
    ],
    tags: [],
    stage: "Closing",
    value: 82000,
    daysOld: 18,
    aiScore: "Hot",
    assignee: "Rahul Kumar",
    lastFollowUp: "2026-04-30",
    createdAt: "2026-04-18",
  },
  {
    id: "L015",
    name: "Shyam Sunder Lal Trading",
    phone: "9365678901",
    city: "Mathura",
    productInterest: "Woolen Kambal",
    source: "Walk-in",
    sources: ["Walk-in"],
    enquiries: [
      { id: "E015a", source: "Walk-in", product: "Woolen Kambal Single", category: "Blankets", qty: 50, value: 45000, date: "2026-04-14" },
    ],
    tags: [],
    stage: "Lost",
    value: 45000,
    daysOld: 22,
    aiScore: "Cold",
    assignee: "Anjali Singh",
    lastFollowUp: "2026-04-20",
    createdAt: "2026-04-14",
  },
  {
    id: "L016",
    name: "Dipika Chaturvedi Home",
    phone: "9276789012",
    city: "Gwalior",
    productInterest: "AC Blankets",
    source: "Website",
    sources: ["Website"],
    enquiries: [
      { id: "E016a", source: "Website", product: "AC Kambal Double Bed", category: "Blankets", qty: 60, value: 38000, date: "2026-04-11" },
    ],
    tags: [],
    stage: "Lost",
    value: 38000,
    daysOld: 25,
    aiScore: "Cold",
    assignee: "Priya Sharma",
    lastFollowUp: "2026-04-18",
    createdAt: "2026-04-11",
  },
];

// ─── WhatsApp Conversations ───────────────────────────────────────────────────

export const conversations: WhatsAppConversation[] = [
  {
    id: "WA001",
    customerId: "C001",
    customerName: "Rajesh Kumar Agarwal",
    phone: "9876543210",
    source: "IndiaMart",
    lastMessage: "Please share the latest price list for blankets",
    lastMessageTime: "2026-05-06T09:35:00",
    unreadCount: 2,
    messages: [
      { id: "m1", direction: "inbound", text: "Namaste, I am interested in ordering mink blankets in bulk", timestamp: "2026-05-05T10:00:00" },
      { id: "m2", direction: "outbound", text: "Namaste Rajesh ji! Welcome. We have excellent quality mink blankets. What quantity are you looking at?", timestamp: "2026-05-05T10:05:00", status: "read" },
      { id: "m3", direction: "inbound", text: "I need around 200 pieces double bed size", timestamp: "2026-05-05T10:08:00" },
      { id: "m4", direction: "outbound", text: "Great! For 200 pieces we can offer ₹1,650/piece for our premium mink blankets. Shall I send product catalog?", timestamp: "2026-05-05T10:15:00", status: "read" },
      { id: "m5", direction: "inbound", text: "Yes please send catalog and also GST invoice sample", timestamp: "2026-05-05T10:20:00" },
      { id: "m6", direction: "outbound", text: "Sending catalog now. For GST invoice we are registered under 24AAACR5055K1Z5", timestamp: "2026-05-05T10:22:00", status: "delivered" },
      { id: "m7", direction: "inbound", text: "Please share the latest price list for blankets", timestamp: "2026-05-06T09:35:00" },
    ],
  },
  {
    id: "WA002",
    customerId: "C005",
    customerName: "Mohammed Irfan Sheikh",
    phone: "9654321098",
    source: "IndiaMart",
    lastMessage: "Order confirmed. Please dispatch by 10th May",
    lastMessageTime: "2026-05-05T16:20:00",
    unreadCount: 0,
    messages: [
      { id: "m1", direction: "inbound", text: "Bhai, dispatch kab hoga mera order SO2024003?", timestamp: "2026-05-05T15:00:00" },
      { id: "m2", direction: "outbound", text: "Irfan bhai, aapka order packing mein hai. Kal tak dispatch ho jayega InshaAllah", timestamp: "2026-05-05T15:30:00", status: "read" },
      { id: "m3", direction: "inbound", text: "Order confirmed. Please dispatch by 10th May", timestamp: "2026-05-05T16:20:00" },
    ],
  },
  {
    id: "WA003",
    customerId: "C003",
    customerName: "Suresh Chand Jain",
    phone: "9712345678",
    source: "WhatsApp",
    lastMessage: "Bhaiya sample bhejiye pehle",
    lastMessageTime: "2026-05-06T08:10:00",
    unreadCount: 3,
    messages: [
      { id: "m1", direction: "inbound", text: "Mujhe towels chahiye hotel ke liye, 300 GSM minimum", timestamp: "2026-05-04T11:00:00" },
      { id: "m2", direction: "outbound", text: "Jain ji, hum 300-600 GSM range mein banate hain. Kya aap hotel ke liye bulk order chahte hain?", timestamp: "2026-05-04T11:15:00", status: "read" },
      { id: "m3", direction: "inbound", text: "Haan, ek hotel ke liye 500 towels chahiye", timestamp: "2026-05-04T11:30:00" },
      { id: "m4", direction: "outbound", text: "Bilkul! Hum hotel grade towels provide karte hain. Price ₹220-350 per piece for 500+ qty", timestamp: "2026-05-04T11:45:00", status: "read" },
      { id: "m5", direction: "inbound", text: "Bhaiya sample bhejiye pehle", timestamp: "2026-05-06T08:10:00" },
    ],
  },
  {
    id: "WA004",
    customerId: "C006",
    customerName: "Kavita Reddy",
    phone: "9823456789",
    source: "IndiaMart",
    lastMessage: "Can you do COD delivery?",
    lastMessageTime: "2026-05-06T11:00:00",
    unreadCount: 1,
    messages: [
      { id: "m1", direction: "inbound", text: "Hello I saw your listing on IndiaMart for bedsheets", timestamp: "2026-05-06T10:30:00" },
      { id: "m2", direction: "outbound", text: "Hello Kavita ji! Yes we make premium cotton bedsheets. What size and quantity do you need?", timestamp: "2026-05-06T10:35:00", status: "delivered" },
      { id: "m3", direction: "inbound", text: "Can you do COD delivery?", timestamp: "2026-05-06T11:00:00" },
    ],
  },
  {
    id: "WA005",
    customerId: "C009",
    customerName: "Naresh Kumar Bansal",
    phone: "9234567890",
    source: "IndiaMart",
    lastMessage: "Payment done via NEFT. Check ABCD123456",
    lastMessageTime: "2026-05-04T17:45:00",
    unreadCount: 0,
    messages: [
      { id: "m1", direction: "inbound", text: "Curtain order ka status kya hai?", timestamp: "2026-05-04T17:00:00" },
      { id: "m2", direction: "outbound", text: "Gupta ji, aapka order production mein hai. 3-4 din mein ready hoga", timestamp: "2026-05-04T17:15:00", status: "read" },
      { id: "m3", direction: "inbound", text: "Payment done via NEFT. Check ABCD123456", timestamp: "2026-05-04T17:45:00" },
    ],
  },
  {
    id: "WA006",
    customerId: "C010",
    customerName: "Rekha Nair",
    phone: "9456789012",
    source: "Website",
    lastMessage: "Thank you for the quick response!",
    lastMessageTime: "2026-04-30T14:20:00",
    unreadCount: 0,
    messages: [
      { id: "m1", direction: "inbound", text: "I placed an order on your website 3 days ago. No update yet", timestamp: "2026-04-29T09:00:00" },
      { id: "m2", direction: "outbound", text: "So sorry for the delay Rekha ji! Your order has been dispatched. Tracking: DTDC789456", timestamp: "2026-04-29T09:30:00", status: "read" },
      { id: "m3", direction: "inbound", text: "Thank you for the quick response!", timestamp: "2026-04-30T14:20:00" },
    ],
  },
];

// ─── Call Logs ────────────────────────────────────────────────────────────────

export const callLogs: CallLog[] = [
  {
    id: "CL001",
    customerId: "C001",
    callerName: "Rajesh Kumar Agarwal",
    phone: "9876543210",
    duration: 342,
    date: "2026-05-05T11:30:00",
    status: "Answered",
    aiSummary: "Customer enquired about bulk pricing for mink blankets. Interested in 200 pieces at ₹1,650 each. Wants GST invoice. High conversion probability.",
    enquiryType: "Bulk Purchase Enquiry",
    productInterest: "Mink Blankets (Double Bed)",
    customerNeed: "200 pieces for retail shop in Surat, GST invoice mandatory, delivery within 15 days",
    nextAction: "Send price list and product catalog via WhatsApp by EOD",
    transcript: [
      { speaker: "Agent", text: "Hello, Rajesh ji. Jai Hind Textiles, main bolta hoon. Kaise madad kar sakta hoon?", time: "0:00" },
      { speaker: "Customer", text: "Haan bhai, mujhe mink blankets ke baare mein information chahiye. Bulk mein chahiye mujhe", time: "0:08" },
      { speaker: "Agent", text: "Bilkul sir. Aap kitni quantity mein interested hain?", time: "0:15" },
      { speaker: "Customer", text: "200 pieces double bed size. Surat mein mera shop hai. GST invoice bhi chahiye", time: "0:22" },
      { speaker: "Agent", text: "200 pieces ke liye hum ₹1,650 per piece offer kar sakte hain. Quality ekdum top class hai", time: "0:35" },
      { speaker: "Customer", text: "Okay theek hai. Sample bhi bhej sakte ho? Aur delivery kitne din mein hogi?", time: "0:48" },
      { speaker: "Agent", text: "Sample courier se 2 din mein pahunch jayega. Full order 12-15 din mein ready ho jayega", time: "0:56" },
      { speaker: "Customer", text: "Theek hai bhai, catalog aur price list WhatsApp par bhejo", time: "1:10" },
    ],
  },
  {
    id: "CL002",
    callerName: "Unknown",
    phone: "9711234569",
    duration: 0,
    date: "2026-05-06T09:15:00",
    status: "Missed",
    aiSummary: "Missed call. No voicemail left. Follow up required.",
    enquiryType: "Unknown",
    productInterest: "Unknown",
    customerNeed: "Callback required",
    nextAction: "Call back immediately",
    transcript: [],
  },
  {
    id: "CL003",
    customerId: "C005",
    callerName: "Mohammed Irfan Sheikh",
    phone: "9654321098",
    duration: 185,
    date: "2026-05-05T14:00:00",
    status: "Answered",
    aiSummary: "Follow-up call on SO2024003. Customer confirmed dispatch date of May 10. Payment of ₹1,50,000 already done, remaining ₹1,30,000 on delivery.",
    enquiryType: "Order Follow-up",
    productInterest: "Kashmiri Wool Blankets + Bedsheets",
    customerNeed: "Dispatch confirmation by May 10, balance payment on delivery",
    nextAction: "Dispatch order by May 9, share tracking details",
    transcript: [
      { speaker: "Customer", text: "Bhai dispatch kab hoga? 10 tak chahiye mujhe", time: "0:00" },
      { speaker: "Agent", text: "Irfan bhai, aapka order ready ho raha hai. 9 tak dispatch kar denge", time: "0:08" },
      { speaker: "Customer", text: "Theek hai. Baaki payment delivery ke time de dunga", time: "0:18" },
      { speaker: "Agent", text: "Bilkul sir. Tracking detail WhatsApp par bhej dunga dispatch ke baad", time: "0:25" },
    ],
  },
  {
    id: "CL004",
    customerId: "C009",
    callerName: "Naresh Kumar Bansal",
    phone: "9234567890",
    duration: 428,
    date: "2026-05-04T10:30:00",
    status: "Answered",
    aiSummary: "Customer placed new order for curtains - 100 door curtains and 60 window curtains worth ₹1,68,000. Discussed bulk discount. Requested sample delivery first.",
    enquiryType: "New Order",
    productInterest: "Door & Window Curtains",
    customerNeed: "Curtains for 50 rooms in apartment complex, uniform design required",
    nextAction: "Share curtain catalog and sample swatches",
    transcript: [
      { speaker: "Agent", text: "Gupta ji namaskar, kaise hain aap?", time: "0:00" },
      { speaker: "Customer", text: "Theek hoon bhai. Mujhe curtains chahiye ek society ke liye. 50 flats hain", time: "0:05" },
      { speaker: "Agent", text: "Bahut accha! Door curtains ya window curtains, ya dono?", time: "0:15" },
      { speaker: "Customer", text: "Dono chahiye. 100 door curtains aur 60 window curtains. Ek hi design mein", time: "0:22" },
      { speaker: "Agent", text: "Bilkul possible hai. Uniform design mein banate hain hum. Price ₹1,200 per door curtain pair aur ₹800 per window curtain pair", time: "0:35" },
      { speaker: "Customer", text: "Order confirm kar dete hain. Payment 50% advance aur 50% delivery pe", time: "0:55" },
    ],
  },
  {
    id: "CL005",
    callerName: "Manoj Kumar Yadav",
    phone: "9455678901",
    duration: 267,
    date: "2026-05-03T16:45:00",
    status: "Answered",
    aiSummary: "New enquiry for woolen blankets in bulk. Customer has wholesale shop in Gorakhpur. Interested in 300 pieces. Price negotiation ongoing - customer wants ₹1,800, we quoted ₹2,000.",
    enquiryType: "New Enquiry",
    productInterest: "Woolen Blankets",
    customerNeed: "300 pieces wholesale for winter season, competitive pricing",
    nextAction: "Send revised quote with minimum ₹1,900 offer",
    transcript: [
      { speaker: "Customer", text: "Bhai, woolen blankets ka rate kya hai? Gorakhpur se baat kar raha hoon", time: "0:00" },
      { speaker: "Agent", text: "Kaun sa quality chahiye? Hum 1.5 kg se 3 kg tak banate hain", time: "0:10" },
      { speaker: "Customer", text: "2 kg quality, 300 piece chahiye wholesale mein", time: "0:18" },
      { speaker: "Agent", text: "300 pieces ke liye ₹2,000 per piece best price hai hamara", time: "0:28" },
      { speaker: "Customer", text: "Thoda neeche aao, ₹1,800 mein de do to deal pakki hai", time: "0:38" },
      { speaker: "Agent", text: "Sir thoda muskil hai ₹1,800 mein. Main management se baat karke call karta hoon aapko", time: "0:50" },
    ],
  },
  {
    id: "CL006",
    callerName: "Unknown",
    phone: "9633456781",
    duration: 0,
    date: "2026-05-06T10:30:00",
    status: "Missed",
    aiSummary: "Missed call. No voicemail left.",
    enquiryType: "Unknown",
    productInterest: "Unknown",
    customerNeed: "Callback required",
    nextAction: "Call back",
    transcript: [],
  },
  {
    id: "CL007",
    customerId: "C013",
    callerName: "Ramesh Chandra Saxena",
    phone: "9789012345",
    duration: 512,
    date: "2026-05-02T12:15:00",
    status: "Answered",
    aiSummary: "Repeat customer called to place new bulk towel order. Confirmed 150 bath towels + 20 face towel packs. Full payment upfront. Very satisfied customer.",
    enquiryType: "Repeat Order",
    productInterest: "Bath Towels + Face Towels",
    customerNeed: "Regular monthly supply of towels for laundry business",
    nextAction: "Process order SO2024007 and dispatch within 5 days",
    transcript: [
      { speaker: "Customer", text: "Bhai, pichle baar jo towels the wahi again chahiye", time: "0:00" },
      { speaker: "Agent", text: "Ramesh ji! Bilkul. Koi quantity mein change chahiye?", time: "0:08" },
      { speaker: "Customer", text: "Same quantity - 150 bath towels aur 20 face towel packs", time: "0:15" },
      { speaker: "Agent", text: "Noted. Total ₹49,600 hoga. Payment advance mein karoge?", time: "0:25" },
      { speaker: "Customer", text: "Haan NEFT kar dunga aaj. Account number bhejo", time: "0:32" },
    ],
  },
];

// ─── Team Members ─────────────────────────────────────────────────────────────

export const teamMembers: TeamMember[] = [
  {
    id: "T001",
    name: "Priya Sharma",
    role: "Senior Sales Executive",
    avatar: "PS",
    leadsAssigned: 48,
    leadsConverted: 31,
    avgResponseTime: "12 min",
    totalRevenue: 1850000,
  },
  {
    id: "T002",
    name: "Rahul Kumar",
    role: "Sales Executive",
    avatar: "RK",
    leadsAssigned: 42,
    leadsConverted: 24,
    avgResponseTime: "18 min",
    totalRevenue: 1240000,
  },
  {
    id: "T003",
    name: "Anjali Singh",
    role: "Sales Executive",
    avatar: "AS",
    leadsAssigned: 38,
    leadsConverted: 19,
    avgResponseTime: "22 min",
    totalRevenue: 980000,
  },
  {
    id: "T004",
    name: "Vijay Tomar",
    role: "Senior Sales Executive",
    avatar: "VT",
    leadsAssigned: 44,
    leadsConverted: 32,
    avgResponseTime: "10 min",
    totalRevenue: 2100000,
  },
  {
    id: "T005",
    name: "Neha Gupta",
    role: "Sales Manager",
    avatar: "NG",
    leadsAssigned: 20,
    leadsConverted: 18,
    avgResponseTime: "8 min",
    totalRevenue: 3400000,
  },
];

// ─── Revenue Data ─────────────────────────────────────────────────────────────

export const revenueData: RevenueDataPoint[] = [
  { month: "Dec '25", revenue: 2840000, purchases: 1920000 },
  { month: "Jan '26", revenue: 3120000, purchases: 2100000 },
  { month: "Feb '26", revenue: 2650000, purchases: 1780000 },
  { month: "Mar '26", revenue: 3880000, purchases: 2560000 },
  { month: "Apr '26", revenue: 4210000, purchases: 2890000 },
  { month: "May '26", revenue: 1840000, purchases: 1230000 },
];

export const categoryRevenue: CategoryRevenue[] = [
  { category: "Blankets", revenue: 4850000, units: 2840 },
  { category: "Towels", revenue: 3620000, units: 18200 },
  { category: "Bedsheets", revenue: 2940000, units: 3100 },
  { category: "Curtains", revenue: 1680000, units: 1400 },
  { category: "Kambal", revenue: 1120000, units: 890 },
];

export const leadSourceData = [
  { name: "IndiaMart", value: 14200, color: "#f97316" },
  { name: "TradeIndia", value: 6800, color: "#14b8a6" },
  { name: "WhatsApp", value: 2400, color: "#22c55e" },
  { name: "Website", value: 1100, color: "#3b82f6" },
  { name: "Walk-in", value: 500, color: "#6b7280" },
];

// ─── Recent Activity ──────────────────────────────────────────────────────────

export const recentActivity: Activity[] = [
  {
    id: "A001",
    type: "call",
    description: "Inbound call - Bulk blanket enquiry (5:42 min)",
    customerName: "Rajesh Kumar Agarwal",
    time: "2 hours ago",
    icon: "phone",
  },
  {
    id: "A002",
    type: "order",
    description: "New order SO2024008 placed ₹2,80,000",
    customerName: "Mohammed Irfan Sheikh",
    time: "3 hours ago",
    icon: "shopping-bag",
  },
  {
    id: "A003",
    type: "lead",
    description: "New IndiaMart lead - Mink Blankets enquiry",
    customerName: "Suresh Ramnath",
    time: "4 hours ago",
    icon: "user-plus",
  },
  {
    id: "A004",
    type: "whatsapp",
    description: "WhatsApp message received - price list request",
    customerName: "Kavita Reddy",
    time: "5 hours ago",
    icon: "message-circle",
  },
  {
    id: "A005",
    type: "order",
    description: "Payment received ₹49,600 for SO2024007",
    customerName: "Ramesh Chandra Saxena",
    time: "Yesterday",
    icon: "check-circle",
  },
];

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export const kpiData = {
  totalRevenue: 18540000,
  revenueGrowth: 12.4,
  activeLeads: 16,
  newLeadsToday: 3,
  openOrders: 4,
  pendingPayments: 462000,
  missedCalls: 2,
  urgentFollowUps: 4,
};

// ─── Pending Sale Orders ──────────────────────────────────────────────────────

export const pendingSaleOrders = orders.filter(
  (o) => o.status === "Pending" || o.status === "Confirmed"
);

// ─── Top Customers by Revenue ─────────────────────────────────────────────────

export const topCustomers = [...customers]
  .sort((a, b) => b.totalValue - a.totalValue)
  .slice(0, 5);

// ─── Urgent Follow-ups ────────────────────────────────────────────────────────

export const urgentFollowUps = leads.filter((l) => {
  if (l.stage === "Closing" || l.stage === "Lost") return false;
  if (!l.lastFollowUp) return l.daysOld > 1;
  const lastFollowUpDate = new Date(l.lastFollowUp);
  const now = new Date("2026-05-06");
  const diffHours = (now.getTime() - lastFollowUpDate.getTime()) / (1000 * 60 * 60);
  return diffHours > 48;
});

// ─── Purchase Orders ──────────────────────────────────────────────────────────

export type POStatus = "Draft" | "Sent" | "Confirmed" | "Received" | "Cancelled";

export interface PurchaseOrder {
  id: string;
  vendorName: string;
  vendorCity: string;
  date: string;
  expectedDate: string;
  items: OrderItem[];
  total: number;
  status: POStatus;
  paymentStatus: "Pending" | "Partial" | "Paid";
  amountPaid: number;
  notes?: string;
}

export const purchaseOrders: PurchaseOrder[] = [
  {
    id: "PO2024001",
    vendorName: "Panipat Weaves Pvt Ltd",
    vendorCity: "Panipat",
    date: "2026-04-28",
    expectedDate: "2026-05-12",
    items: [
      { product: "Mink Blanket Double Bed (Raw)", category: "Blankets", quantity: 200, unitPrice: 1100, total: 220000 },
      { product: "AC Kambal Single (Raw)", category: "Blankets", quantity: 150, unitPrice: 580, total: 87000 },
    ],
    total: 307000,
    status: "Confirmed",
    paymentStatus: "Partial",
    amountPaid: 150000,
  },
  {
    id: "PO2024002",
    vendorName: "Karur Textile Mills",
    vendorCity: "Karur",
    date: "2026-05-01",
    expectedDate: "2026-05-18",
    items: [
      { product: "Bath Towel 500 GSM (Bulk)", category: "Towels", quantity: 500, unitPrice: 180, total: 90000 },
      { product: "Hand Towel Pack Raw", category: "Towels", quantity: 200, unitPrice: 240, total: 48000 },
    ],
    total: 138000,
    status: "Sent",
    paymentStatus: "Pending",
    amountPaid: 0,
  },
  {
    id: "PO2024003",
    vendorName: "Bhiwandi Fabric House",
    vendorCity: "Bhiwandi",
    date: "2026-04-10",
    expectedDate: "2026-04-25",
    items: [
      { product: "King Size Bedsheet Fabric", category: "Bedsheets", quantity: 300, unitPrice: 750, total: 225000 },
    ],
    total: 225000,
    status: "Received",
    paymentStatus: "Paid",
    amountPaid: 225000,
  },
  {
    id: "PO2024004",
    vendorName: "Surat Synthetic Traders",
    vendorCity: "Surat",
    date: "2026-05-05",
    expectedDate: "2026-05-22",
    items: [
      { product: "Door Curtain Fabric 7ft", category: "Curtains", quantity: 250, unitPrice: 680, total: 170000 },
      { product: "Window Curtain Fabric 5ft", category: "Curtains", quantity: 180, unitPrice: 420, total: 75600 },
    ],
    total: 245600,
    status: "Draft",
    paymentStatus: "Pending",
    amountPaid: 0,
    notes: "Waiting for sample approval before finalizing",
  },
  {
    id: "PO2024005",
    vendorName: "Ludhiana Woolen Mills",
    vendorCity: "Ludhiana",
    date: "2026-03-20",
    expectedDate: "2026-04-05",
    items: [
      { product: "Kashmiri Wool Blanket (Raw)", category: "Blankets", quantity: 100, unitPrice: 1800, total: 180000 },
      { product: "Woolen Kambal Heavy", category: "Blankets", quantity: 60, unitPrice: 1400, total: 84000 },
    ],
    total: 264000,
    status: "Received",
    paymentStatus: "Paid",
    amountPaid: 264000,
  },
  {
    id: "PO2024006",
    vendorName: "Erode Cotton Exports",
    vendorCity: "Erode",
    date: "2026-04-15",
    expectedDate: "2026-04-30",
    items: [
      { product: "Premium Cotton Towel (Raw)", category: "Towels", quantity: 400, unitPrice: 220, total: 88000 },
    ],
    total: 88000,
    status: "Received",
    paymentStatus: "Partial",
    amountPaid: 60000,
  },
  {
    id: "PO2024007",
    vendorName: "Amritsar Shawl Weavers",
    vendorCity: "Amritsar",
    date: "2026-05-03",
    expectedDate: "2026-05-25",
    items: [
      { product: "Pashmina Shawl Assorted", category: "Shawls", quantity: 80, unitPrice: 2200, total: 176000 },
    ],
    total: 176000,
    status: "Confirmed",
    paymentStatus: "Partial",
    amountPaid: 88000,
    notes: "Festival season stock",
  },
  {
    id: "PO2024008",
    vendorName: "Moradabad Handicraft Co",
    vendorCity: "Moradabad",
    date: "2026-04-22",
    expectedDate: "2026-05-08",
    items: [
      { product: "Double Bed Bedsheet Set", category: "Bedsheets", quantity: 120, unitPrice: 580, total: 69600 },
      { product: "Pillow Cover Set of 2", category: "Bedsheets", quantity: 200, unitPrice: 180, total: 36000 },
    ],
    total: 105600,
    status: "Received",
    paymentStatus: "Paid",
    amountPaid: 105600,
  },
];

export const pendingPurchaseOrders = purchaseOrders.filter(
  (po) => po.status === "Draft" || po.status === "Sent" || po.status === "Confirmed"
);
