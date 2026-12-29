import { profile } from './profile.js'

export const nav = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
]

// Listed top floor first, the way a building section is drawn.
export const floors = [
  {
    name: 'Software development',
    detail: 'Like the ordering and till system two restaurants run on.',
  },
  {
    name: 'Business systems and automation',
    detail: 'Quotes, orders, stock and customers kept in one place.',
  },
  {
    name: 'Excel development and estimating',
    detail: 'Workbooks that price an elevator without retyping numbers.',
  },
  {
    name: 'Data analytics',
    detail: 'Sales and stock figures turned into reports people can read.',
  },
]

export const experience = [
  {
    role: 'Excel Developer / Estimator',
    note: 'Official title: Excel Developer. The role also covers estimating.',
    company: 'Modern Elevators',
    dates: 'November 2025 – Present',
    place: 'Burlington, Ontario',
    points: [
      'Develop and maintain advanced Excel estimating tools, using VBA, macros, advanced formulas and Power Query.',
      'Support estimates for new installations, modernizations and parts.',
      'Review project specifications and identify clarifications and exclusions.',
      'Work with engineering teams on custom requirements, and coordinate vendor quotations and pricing.',
      'Support cost optimization and customer quotations, and assist with project handover once a quotation is awarded.',
    ],
  },
  {
    role: 'Freelance Full-Stack Developer',
    company: 'JUMBo 3 for 1',
    link: profile.jumboUrl,
    dates: 'January 2025 – November 2025',
    points: [
      'Independently developed a restaurant POS and online ordering platform: frontend, backend, database and integrations.',
      'Set up two restaurants with separate accounts and isolated business data. Together they take about 150–250 paid online orders a month.',
      'Integrated Stripe payments, SMTP notifications, Twilio calls and Geoapify.',
      'Built inventory, menu, delivery, reporting and order management features.',
      'Host and maintain the live platform on Render.',
    ],
  },
  {
    role: 'Meat Cutter',
    company: 'Zehrs',
    dates: 'October 2023 – November 2025',
    place: 'Guelph, Ontario',
    points: ['Worked in a grocery store meat department while studying and freelancing.'],
  },
  {
    role: 'Data Analyst',
    company: 'Kingston Info Solutions',
    dates: 'May 2022 – June 2023',
    place: 'India',
    points: [
      'Supported data cleaning and reporting for sales, inventory and purchasing.',
      'Assisted with SQL queries and Power BI dashboards.',
      'Supported senior analysts with reporting requirements.',
    ],
  },
]

export const projects = {
  cpq: {
    title: 'Elevator CPQ & Estimating Application',
    status: 'In production testing',
    intro:
      'You choose the elevator, and the app works out the materials, the cost and the quote. (CPQ stands for configure, price, quote.) I developed it independently, outside my regular employment.',
    features: [
      'Configuration for hydraulic, MRL (machine room-less) and traction systems',
      'Component selection and configuration',
      'Material costing and estimating workflows',
      'Customer RFQ portal and customer management',
      'Quote generation and tracking',
      'Conversion of awarded quotations into booked jobs',
    ],
    // To show screenshots here, save them in public/images/ and add, for example:
    // shots: [{ label: 'Quote page', file: 'images/erp-quote.png' }],
    // Use test data only: no real customers, prices or employer information.
    tech: 'React, JavaScript, HTML, CSS, Bootstrap, Node.js, Express.js, PostgreSQL, Git/GitHub',
  },
  jumbo: {
    title: 'JUMBo 3 for 1: Restaurant POS & Online Ordering',
    status: 'Live',
    intro:
      'Two restaurants take their orders with this, online and at the counter. Together that’s about 150–250 paid online orders a month. I built all of it, and I still host it and look after it.',
    features: [
      'Online ordering and in-store POS',
      'Order, menu and modifier management',
      'Inventory and stock tracking',
      'Delivery zones, fees and driver assignment',
      'Cash, card and online payment tracking',
      'Sales dashboards and reporting',
      'Receipt and kitchen printing',
      'Separate accounts and data for each restaurant',
    ],
    shots: [
      { label: 'The live online menu', file: 'images/jumbo-menu.jpg' },
      { label: 'Building a pizza on the live site', file: 'images/jumbo-toppings.jpg' },
    ],
    tech: 'React, JavaScript, Node.js, Express, PostgreSQL, Bootstrap, Stripe, Twilio, Geoapify, SMTP, Render',
  },
  excel: {
    title: 'Excel Automation & Estimating',
    status: 'Shown with fictional data',
    intro:
      'A good estimating workbook means nobody types the same number twice. I can’t show real ones, so here’s a small one with made-up items and prices. Click around in it.',
    features: [
      'Advanced formulas',
      'VBA and macros',
      'Power Query',
      'Estimating automation',
      'Bill of materials and costing workflows',
      'Vendor pricing and quotation support',
    ],
    tech: 'Microsoft Excel, VBA, Power Query',
  },
}

export const skills = [
  ['Software development', ['React', 'JavaScript', 'Node.js', 'Express.js', 'HTML5', 'CSS3', 'Bootstrap']],
  ['Sales and estimating', ['Understanding customer requirements', 'Consultative selling', 'Explaining options and pricing', 'Customer relationships', 'Elevator estimating', 'Reading architectural drawings', 'Specification review', 'Vendor pricing']],
  ['Design and CAD', ['General layouts', '2D to 3D modelling', 'Familiar with AutoCAD, Solid Edge and Trimble']],
  ['Business automation', ['Microsoft Excel', 'Advanced formulas', 'VBA', 'Macros', 'Power Query']],
  ['Databases', ['PostgreSQL', 'SQL', 'MongoDB']],
  ['Data analytics', ['Power BI', 'SQL', 'Data cleaning', 'Reporting']],
  ['Tools', ['Git', 'GitHub', 'Render', 'Claude AI-assisted development']],
]

export const withCustomers = [
  ['I listen first', 'I ask questions and check that I’ve understood what you need before I suggest anything.'],
  ['I lay out the options', 'I explain the features, benefits and price of each one, so you can compare them and decide.'],
  ['I advise, I don’t push', 'The right fit matters more to me than closing a sale. If a simpler choice will do, I’ll say so.'],
  ['I stay in touch', 'I’m clear about what to expect, and I keep supporting you after the decision is made.'],
]

export const education = [
  ['Reporting Systems and Database Development', 'Conestoga College', 'May 2024 – December 2024'],
  ['Computer Application Development', 'Conestoga College', 'September 2023 – April 2024'],
  ['B.Tech Mechanical Engineering', 'Madanapalle Institute of Technology & Science', '2018 – 2022'],
]

export const certifications = [
  ['Data Analyst Course', 'Alex The Analyst, September 2025'],
  ['Full Stack Developer Course', 'JSpiders'],
  ['Neo4j Fundamentals', ''],
]
