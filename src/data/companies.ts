// The companies Hard Launch has launched, newest first: the same entries as the
// directory on hardlaunch.company, which come from its Sanity Studio. w and h
// are the logo's size in the directory, in px.
export type Launch = {
  id: string;
  name: string;
  date: string;
  color: string;
  link: string;
  logo: string;
  w: number;
  h: number;
  type: string;
  founder: string;
  backers: string[];
  blurb: string;
  website: string;
};

export const launches: Launch[] = [
  {
    "id": "beacon",
    "name": "Beacon",
    "date": "2026-12",
    "color": "#EA0C00",
    "link": "https://x.com/leonardtang_/status/2100618984026730503?a=-_Xy3a7jUq0j0qtZf5g&s=46",
    "logo": "/brand/companies/beacon.svg",
    "w": 23.45,
    "h": 29.58,
    "type": "AI Rollup",
    "founder": "Nilam & Divyahans",
    "backers": [
      "General Catalyst"
    ],
    "blurb": "Beacon buys and grows software businesses that serve essential industries. It gives those companies a permanent home and builds AI products for the customers they already serve.",
    "website": "https://www.beaconholdings.com/"
  },
  {
    "id": "coframe",
    "name": "Coframe",
    "date": "2026-11",
    "color": "#000000",
    "link": "https://www.linkedin.com/posts/coframe-ai_today-were-announcing-35m-in-total-funding-activity-7525619452525142016--Ix3",
    "logo": "/brand/companies/coframe.svg",
    "w": 29.03,
    "h": 30.12,
    "type": "Enterprise",
    "founder": "Josh & Pavlo",
    "backers": [
      "Khosla",
      "Hanabi"
    ],
    "blurb": "Coframe builds AI agents that generate and run experiments on websites, landing pages, and ads. Teams can test more ideas and ship what works faster.",
    "website": "https://www.coframe.com/"
  },
  {
    "id": "general-translation",
    "name": "General Translation",
    "date": "2026-11",
    "color": "#3D75E2",
    "link": "https://x.com/archiemckenzie_/status/2120195855840059638?s=46",
    "logo": "/brand/companies/general-translation.svg",
    "w": 29.59,
    "h": 29.59,
    "type": "Devtool",
    "founder": "Archie McKenzie",
    "backers": [
      "a16z"
    ],
    "blurb": "General Translation helps developers launch products in more languages. Its localization tools plug into apps and websites and keep translations up to date as teams ship.",
    "website": "https://generaltranslation.com/en-US"
  },
  {
    "id": "ghost",
    "name": "Ghost",
    "date": "2026-10",
    "color": "#757575",
    "link": "https://x.com/zainmfj/status/2107146556176798081",
    "logo": "/brand/companies/ghost.svg",
    "w": 27.82,
    "h": 38.05,
    "type": "Consumer Hardware",
    "founder": "Zain Javaid",
    "backers": [
      "a16z"
    ],
    "blurb": "Ghost builds Core, a personal AI computer that runs models on the device. It connects to your apps and files, learns how you work, and keeps helping in the background.",
    "website": "https://ghost.ai/"
  },
  {
    "id": "corridor",
    "name": "Corridor",
    "date": "2026-09",
    "color": "#D829F0",
    "link": "https://www.linkedin.com/feed/update/urn:li:activity:7507831338272743424/",
    "logo": "/brand/companies/corridor.directory.svg",
    "w": 29.96,
    "h": 34.95,
    "type": "Healthcare",
    "founder": "Nikhil & Jackson & Eric & Jason",
    "backers": [
      "BCV"
    ],
    "blurb": "Corridor is an employee benefits brokerage for small businesses. It pairs expert advisors with AI to compare health plans, manage enrollment, and support teams year-round.",
    "website": "https://corridoradvisors.com/"
  },
  {
    "id": "andera",
    "name": "Andera",
    "date": "2026-07",
    "color": "#540070",
    "link": "https://www.linkedin.com/posts/aryo-patel_today-were-announcing-anderas-37m-series-ugcPost-7485003453094850560-yIbF/",
    "logo": "/brand/companies/andera.svg",
    "w": 29.46,
    "h": 29.82,
    "type": "Enterprise",
    "founder": "Tinah & Aryo",
    "backers": [
      "Lightspeed"
    ],
    "blurb": "Andera uses AI to take repetitive work out of internal audits, from collecting evidence and testing controls to preparing workpapers.",
    "website": "https://www.andera.ai/"
  },
  {
    "id": "tomo",
    "name": "Tomo",
    "date": "2026-06",
    "color": "#aba800",
    "link": "https://x.com/justoutquan/status/2070175262973862077",
    "logo": "/brand/companies/tomo.svg",
    "w": 32.83,
    "h": 34.63,
    "type": "Consumer",
    "founder": "Justin & Raymond",
    "backers": [
      "BCV"
    ],
    "blurb": "Tomo is a personal AI you can text. It learns what you’re working toward, helps you think things through, and follows up on the goals you want to stick with.",
    "website": "https://www.tomo.ai/"
  },
  {
    "id": "omen",
    "name": "Omen",
    "date": "2026-06",
    "color": "#FF5E00",
    "link": "https://x.com/FounderLaberge/status/2071630096545575317",
    "logo": "/brand/companies/omen.svg",
    "w": 29.22,
    "h": 29.58,
    "type": "Hard Tech",
    "founder": "Zachary Laberge",
    "backers": [
      "CRV",
      "Nava"
    ],
    "blurb": "Omen continuously checks the coolant in liquid-cooled data centers. Its sensors catch changes in fluid chemistry before they can damage equipment.",
    "website": "https://omen.ai/"
  },
  {
    "id": "eigen",
    "name": "Eigen",
    "date": "2026-04",
    "color": "#7ca600",
    "link": "https://x.com/paulscherer/status/2044812094953164914",
    "logo": "/brand/companies/eigen.svg",
    "w": 29.46,
    "h": 29.82,
    "type": "Consumer",
    "founder": "Paul Scherer",
    "backers": [
      "Benchmark"
    ],
    "blurb": "Eigen is building an AI designed to feel like a mutual friend. Its aim is to help people find common ground and build closer relationships.",
    "website": "https://teameigen.com/"
  },
  {
    "id": "metis",
    "name": "Metis",
    "date": "2026-03",
    "color": "#296d07",
    "link": "https://www.linkedin.com/posts/aryan-shah1_today-we-are-welcoming-the-metis-team-to-activity-7440073534116331520-80H6",
    "logo": "/brand/companies/metis.svg",
    "w": 29.46,
    "h": 29.46,
    "type": "Applied AI",
    "founder": "Aryan & Aayush & Marcus",
    "backers": [
      "CRV"
    ],
    "blurb": "Metis built infrastructure that helps AI agents learn from experience and handle complex tasks more reliably. Its team joined DoorDash in 2026.",
    "website": "https://www.withmetis.ai/"
  },
  {
    "id": "fulcrum",
    "name": "Fulcrum",
    "date": "2026-01",
    "color": "#9000c0",
    "link": "https://www.linkedin.com/feed/update/urn:li:activity:7421952680555728897/",
    "logo": "/brand/companies/fulcrum.directory.svg",
    "w": 29.45,
    "h": 29.45,
    "type": "Enterprise",
    "founder": "Sambhav & Arjun",
    "backers": [
      "CRV"
    ],
    "blurb": "Fulcrum builds AI tools for insurance brokerages. They handle work like checking policies, comparing coverage, and preparing proposals in the systems brokers already use.",
    "website": "https://www.withfulcrum.com/"
  },
  {
    "id": "osmosis",
    "name": "Osmosis",
    "date": "2025-10",
    "color": "#0086C4",
    "link": "https://www.linkedin.com/posts/kasey-zhang_were-excited-to-finally-launch-osmosis-activity-7384264333322584085-Su8T",
    "logo": "/brand/companies/osmosis.svg",
    "w": 29.46,
    "h": 29.82,
    "type": "Applied AI",
    "founder": "Kasey & Andy",
    "backers": [
      "CRV"
    ],
    "blurb": "Osmosis helps companies train AI models for specific jobs. Its team works with customers on reinforcement learning so models can get better at the tasks they actually do.",
    "website": "https://osmosis.ai/"
  },
  {
    "id": "general-intelligence",
    "name": "General Intelligence",
    "date": "2025-09",
    "color": "#CCA600",
    "link": "https://www.x.com/ndrewpignanelli/status/1965452670128587033/",
    "logo": "/brand/companies/general-intelligence.svg",
    "w": 40.41,
    "h": 40.41,
    "type": "Prosumer",
    "founder": "Andrew & Abhishyant",
    "backers": [
      "Union Square Ventures"
    ],
    "blurb": "The General Intelligence Company builds Cofounder, a platform for running a business with AI agents. Its goal is to give a single founder the reach of a much larger team.",
    "website": "https://www.generalintelligencecompany.com/"
  },
  {
    "id": "spur",
    "name": "Spur",
    "date": "2025-04",
    "color": "#FF607E",
    "link": "https://www.linkedin.com/posts/anushka-nijhawan-8380361b1_were-excited-to-share-that-spur-has-raised-activity-7318673319002546178-bY3n",
    "logo": "/brand/companies/spur.svg",
    "w": 29.22,
    "h": 33.55,
    "type": "Enterprise",
    "founder": "Sneha & Anushka",
    "backers": [
      "First Round Capital"
    ],
    "blurb": "Spur uses AI agents to test sites the way real customers use them. Teams can check flows like booking or checkout and catch bugs before customers do.",
    "website": "https://www.spurtest.com/"
  },
  {
    "id": "listen-labs",
    "name": "Listen Labs",
    "date": "2025-04",
    "color": "#0d00ff",
    "link": "https://www.linkedin.com/posts/juengermann_my-first-three-startups-failed-i-learned-activity-7320831755161063424-vxgT",
    "logo": "/brand/companies/listen-labs.svg",
    "w": 29.46,
    "h": 29.82,
    "type": "Prosumer",
    "founder": "Alfred & Florian",
    "backers": [
      "Sequoia Capital"
    ],
    "blurb": "Listen Labs helps teams do customer research at scale. Its AI conducts interviews, asks follow-up questions, and turns the answers into findings teams can use.",
    "website": "https://listenlabs.ai/"
  },
  {
    "id": "flora",
    "name": "Flora",
    "date": "2025-02",
    "color": "#000000",
    "link": "https://x.com/weberwongwong/status/1894794612398792974",
    "logo": "/brand/companies/flora.directory.svg",
    "w": 29.45,
    "h": 30.47,
    "type": "Prosumer",
    "founder": "Weber & Alex",
    "backers": [
      "Hanabi Capital"
    ],
    "blurb": "FLORA gives creative teams one canvas for working across AI models. They can connect image, video, and text tools, explore ideas together, and reuse the workflows that work.",
    "website": "https://flora.ai/"
  },
  {
    "id": "haize-labs",
    "name": "Haize Labs",
    "date": "2024-06",
    "color": "#2AA2A0",
    "link": "https://x.com/haizelabs/status/1800936720990384174",
    "logo": "/brand/companies/haize-labs.directory.svg",
    "w": 29.45,
    "h": 30.47,
    "type": "AI Research",
    "founder": "Leonard & Richard & Steve",
    "backers": [
      "General Catalyst"
    ],
    "blurb": "Haize Labs builds tools to test AI systems before they go live. The goal is to catch failures early and make AI reliable enough for work that can’t afford mistakes.",
    "website": "https://haizelabs.com/"
  }
];
