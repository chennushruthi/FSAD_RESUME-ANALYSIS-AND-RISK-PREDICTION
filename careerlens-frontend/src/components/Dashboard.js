import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Dashboard.css";
import { uploadResumeForAnalysis } from "../services/resumeAnalysis";
import { fetchLiveInternships } from "../services/internshipFeed";

const ROLE_SKILL_MAP = {
  "Software Engineer": ["Java", "Python", "Data Structures", "System Design", "Git", "REST APIs", "Cloud"],
  "Machine Learning Engineer": ["Python", "Machine Learning", "TensorFlow", "Deep Learning", "Statistics", "MLOps", "Cloud"],
  "Data Scientist": ["Python", "SQL", "Pandas", "NumPy", "Machine Learning", "Data Visualization", "Statistics"],
  "Full Stack Developer": ["JavaScript", "React", "Node.js", "REST APIs", "SQL", "Git", "Cloud"],
  "DevOps Engineer": ["Linux", "CI/CD", "Docker", "Kubernetes", "AWS", "Monitoring", "Automation"],
  "Data Analyst": ["SQL", "Excel", "Power BI", "Tableau", "Statistics", "Python", "Communication"],
  "Backend Developer": ["Java", "Spring Boot", "SQL", "REST APIs", "Microservices", "Redis", "Git"],
  "Frontend Developer": ["JavaScript", "React", "TypeScript", "HTML", "CSS", "UI/UX", "Testing"],
  "Cloud Engineer": ["AWS", "Azure", "GCP", "Terraform", "Kubernetes", "Security", "Monitoring"],
  "Cybersecurity Analyst": ["Network Security", "SIEM", "Python", "Threat Detection", "Linux", "OWASP", "Incident Response"],
  "Business Analyst": ["Excel", "SQL", "Power BI", "Requirement Gathering", "Communication", "Stakeholder Management", "Documentation"],
  "QA Automation Engineer": ["Selenium", "Java", "API Testing", "Postman", "CI/CD", "TestNG", "Jenkins"],
};

const COMPANY_MARKET_IN_INDIA = [
  { name: "Google India", tier: 12 },
  { name: "Microsoft India", tier: 11 },
  { name: "Amazon India", tier: 10 },
  { name: "NVIDIA India", tier: 11 },
  { name: "IBM India", tier: 8 },
  { name: "Oracle India", tier: 9 },
  { name: "SAP Labs India", tier: 9 },
  { name: "Accenture India", tier: 7 },
  { name: "Deloitte India", tier: 7 },
  { name: "Cognizant", tier: 6 },
  { name: "Capgemini India", tier: 6 },
  { name: "Infosys", tier: 6 },
  { name: "TCS", tier: 5 },
  { name: "Wipro", tier: 5 },
  { name: "HCLTech", tier: 5 },
  { name: "Tech Mahindra", tier: 4 },
  { name: "Zoho", tier: 7 },
  { name: "Freshworks", tier: 7 },
  { name: "Flipkart", tier: 8 },
  { name: "PhonePe", tier: 8 },
  { name: "Paytm", tier: 7 },
  { name: "Razorpay", tier: 8 },
  { name: "Swiggy", tier: 7 },
  { name: "Zomato", tier: 7 },
  { name: "Reliance Jio", tier: 6 },
  { name: "Tata Digital", tier: 6 },
  { name: "Myntra", tier: 7 },
  { name: "Meesho", tier: 7 },
  { name: "Groww", tier: 7 },
  { name: "CRED", tier: 7 },
  { name: "Pine Labs", tier: 7 },
  { name: "BrowserStack", tier: 7 },
  { name: "Postman", tier: 8 },
  { name: "Atlassian India", tier: 10 },
  { name: "Adobe India", tier: 10 },
  { name: "Intel India", tier: 9 },
  { name: "Qualcomm India", tier: 9 },
  { name: "Cisco India", tier: 9 },
  { name: "Salesforce India", tier: 10 },
  { name: "ServiceNow India", tier: 9 },
  { name: "VMware India", tier: 8 },
  { name: "Siemens India", tier: 7 },
  { name: "Bosch Global Software", tier: 7 },
  { name: "L&T Technology Services", tier: 6 },
  { name: "Persistent Systems", tier: 6 },
  { name: "KPIT", tier: 6 },
  { name: "Mphasis", tier: 5 },
  { name: "LTIMindtree", tier: 5 },
  { name: "Publicis Sapient", tier: 7 },
  { name: "ZS Associates", tier: 7 },
  { name: "Naukri (Info Edge)", tier: 7 },
  { name: "Ola", tier: 6 },
  { name: "Ather Energy", tier: 6 },
  { name: "Upstox", tier: 7 },
  { name: "Angel One", tier: 6 },
  { name: "Juspay", tier: 8 },
];

const ROLE_BASE_PACKAGE = {
  "Software Engineer": [6, 12],
  "Machine Learning Engineer": [8, 15],
  "Data Scientist": [7, 14],
  "Full Stack Developer": [6, 13],
  "DevOps Engineer": [7, 14],
  "Data Analyst": [5, 10],
  "Backend Developer": [6, 12],
  "Frontend Developer": [5, 11],
  "Cloud Engineer": [7, 14],
  "Cybersecurity Analyst": [6, 12],
  "Business Analyst": [5, 10],
  "QA Automation Engineer": [5, 11],
};

const formatLpaRange = (minLpa, maxLpa) => `INR ${minLpa}-${maxLpa} LPA`;

const buildPackageChoices = (role, companyTier) => {
  const [baseMin, baseMax] = ROLE_BASE_PACKAGE[role] || [6, 12];
  const shift = Math.max(-1, Math.round(companyTier / 3));
  const firstMin = Math.max(3, baseMin + shift);
  const firstMax = baseMax + shift;

  return [
    formatLpaRange(firstMin, firstMax),
    formatLpaRange(firstMin + 2, firstMax + 4),
    formatLpaRange(firstMin + 4, firstMax + 7),
    formatLpaRange(firstMin + 7, firstMax + 11),
    formatLpaRange(firstMin + 10, firstMax + 15),
    formatLpaRange(firstMin + 14, firstMax + 20),
  ];
};

const COMPANY_ROLE_DATA = COMPANY_MARKET_IN_INDIA.reduce((acc, company) => {
  const roles = Object.keys(ROLE_SKILL_MAP).reduce((roleAcc, role) => {
    roleAcc[role] = {
      packages: buildPackageChoices(role, company.tier),
      requiredSkills: ROLE_SKILL_MAP[role],
    };
    return roleAcc;
  }, {});
  acc[company.name] = roles;
  return acc;
}, {});

const DEFAULT_COMPANY = COMPANY_MARKET_IN_INDIA[0].name;
const DEFAULT_ROLE = "Software Engineer";
const DEFAULT_PACKAGE = COMPANY_ROLE_DATA[DEFAULT_COMPANY][DEFAULT_ROLE].packages[0];

const COURSE_CATALOG = {
  "Deep Learning": ["Deep Learning Specialization", "Machine Learning Engineering for Production"],
  "Distributed Systems": ["Distributed Systems Basics", "Scalable Backend Design"],
  "Data Structures": ["Mastering Data Structures in Python", "Advanced Algorithms and Data Structures"],
  Cloud: ["Cloud Foundations (AWS/Azure)", "Cloud Deployment with Docker and Kubernetes"],
  SQL: ["SQL for Data Engineering", "Advanced SQL and Query Optimization"],
  Statistics: ["Statistics and Probability for Data Science", "Practical Statistical Inference"],
  TensorFlow: ["TensorFlow Developer Track", "Applied Deep Learning with TensorFlow"],
  Python: ["Python for Data Science", "Production Python for APIs"],
  Java: ["Java Programming Masterclass", "Modern Java for Backend Engineers"],
  "System Design": ["Grokking Modern System Design", "Scalable System Design Case Studies"],
  "REST APIs": ["REST API Design", "API Design and Microservices"],
  Git: ["Git and GitHub Essentials", "Version Control for Teams"],
  JavaScript: ["JavaScript: The Advanced Concepts", "Modern JavaScript from Scratch"],
  React: ["React Professional Path", "Advanced React Patterns"],
  "Node.js": ["Node.js API Development", "Node.js in Production"],
  "Spring Boot": ["Spring Boot for Java Developers", "Spring Microservices in Practice"],
  Microservices: ["Microservices Architecture", "Building Resilient Microservices"],
  Docker: ["Docker Essentials", "Containerization for Developers"],
  Kubernetes: ["Kubernetes Fundamentals", "Kubernetes for Production Workloads"],
  AWS: ["AWS Solutions Architect Associate", "AWS for Application Engineers"],
  Azure: ["Azure Fundamentals", "Designing Cloud Solutions on Azure"],
  GCP: ["Google Cloud Fundamentals", "Google Cloud for Engineers"],
  MLOps: ["MLOps Fundamentals", "Production ML Systems"],
  Pandas: ["Pandas for Data Analysis", "Real-World Data Wrangling with Pandas"],
  NumPy: ["NumPy for Data Science", "Numerical Computing with NumPy"],
  Tableau: ["Tableau Data Visualization", "Tableau Dashboards and Storytelling"],
  "Power BI": ["Power BI End-to-End", "Advanced Power BI and DAX"],
  Selenium: ["Selenium Automation Testing", "Selenium with Java Frameworks"],
  Postman: ["Postman API Testing", "API Test Automation with Postman"],
  Jenkins: ["Jenkins CI/CD Pipeline", "Jenkins for DevOps Teams"],
  Linux: ["Linux for Developers", "Linux Administration Essentials"],
  Security: ["Application Security Fundamentals", "Cloud Security Essentials"],
};

const STRETCH_SKILLS_BY_ROLE = {
  "Software Engineer": ["System Design", "Distributed Systems", "Cloud"],
  "Machine Learning Engineer": ["MLOps", "Deep Learning", "Cloud"],
  "Data Scientist": ["Machine Learning", "Deep Learning", "Statistics"],
  "Full Stack Developer": ["System Design", "Cloud", "Microservices"],
  "DevOps Engineer": ["Kubernetes", "Cloud", "Security"],
  "Data Analyst": ["Statistics", "Python", "Power BI"],
  "Backend Developer": ["System Design", "Microservices", "Distributed Systems"],
  "Frontend Developer": ["React", "TypeScript", "Testing"],
  "Cloud Engineer": ["Kubernetes", "Security", "Terraform"],
  "Cybersecurity Analyst": ["Security", "Threat Detection", "Incident Response"],
  "Business Analyst": ["Power BI", "SQL", "Stakeholder Management"],
  "QA Automation Engineer": ["Selenium", "API Testing", "CI/CD"],
};

const COMPANY_TIER_LOOKUP = COMPANY_MARKET_IN_INDIA.reduce((acc, company) => {
  acc[company.name] = company.tier;
  return acc;
}, {});

const parsePackageRange = (packageText) => {
  const match = String(packageText || "").match(/(\d+)\s*-\s*(\d+)/);
  if (!match) {
    return { min: 0, max: 0, midpoint: 0 };
  }

  const min = Number(match[1]);
  const max = Number(match[2]);
  return {
    min,
    max,
    midpoint: Math.round((min + max) / 2),
  };
};

const computeTargetSkillThreshold = (packageText, companyTier) => {
  const { midpoint } = parsePackageRange(packageText);
  const packageBoost = midpoint >= 30 ? 20 : midpoint >= 24 ? 15 : midpoint >= 18 ? 10 : midpoint >= 14 ? 6 : 2;
  const tierBoost = companyTier >= 10 ? 8 : companyTier >= 8 ? 5 : companyTier >= 6 ? 3 : 1;
  return Math.max(55, Math.min(88, 58 + packageBoost + tierBoost));
};

const getStretchSkills = (role, packageText, companyTier) => {
  const roleSkills = STRETCH_SKILLS_BY_ROLE[role] || [];
  const { midpoint } = parsePackageRange(packageText);

  if (midpoint >= 28 || companyTier >= 10) {
    return roleSkills.slice(0, 3);
  }
  if (midpoint >= 20 || companyTier >= 8) {
    return roleSkills.slice(0, 2);
  }
  return roleSkills.slice(0, 1);
};

const buildCoursePlatformUrl = (provider, courseTitle, skill) => {
  const query = encodeURIComponent(`${courseTitle} ${skill}`.trim());

  if (provider === "Coursera") {
    return `https://www.coursera.org/search?query=${query}`;
  }
  if (provider === "edX") {
    return `https://www.edx.org/search?q=${query}`;
  }
  if (provider === "Udemy") {
    return `https://www.udemy.com/courses/search/?q=${query}`;
  }
  if (provider === "NPTEL") {
    return `https://nptel.ac.in/courses?searchQuery=${query}`;
  }
  if (provider === "Pluralsight") {
    return `https://www.pluralsight.com/search?q=${query}`;
  }
  if (provider === "Great Learning") {
    return `https://www.mygreatlearning.com/search?query=${query}`;
  }

  return `https://www.google.com/search?q=${query}`;
};

const FALLBACK_INTERNSHIP_DATA = {
  Google: [
    {
      position: "Software Engineer Intern",
      match: 85,
      salaryMin: 20000,
      salaryMax: 35000,
      currency: "INR",
      period: "month",
      demand: "High Demand",
      demandLevel: 8,
      requiredSkills: ["Python", "Data Structures", "Algorithms"],
    },
    {
      position: "Data Science Intern",
      match: 85,
      salaryMin: 20000,
      salaryMax: 35000,
      currency: "INR",
      period: "month",
      demand: "High Demand",
      demandLevel: 8,
      requiredSkills: ["Python", "Statistics", "SQL"],
    },
  ],
  Microsoft: [
    {
      position: "Software Engineer Intern",
      match: 85,
      salaryMin: 20000,
      salaryMax: 35000,
      currency: "INR",
      period: "month",
      demand: "High Demand",
      demandLevel: 8,
      requiredSkills: ["C++", "Java", "Data Structures"],
    },
    {
      position: "Data Science Intern",
      match: 85,
      salaryMin: 20000,
      salaryMax: 35000,
      currency: "INR",
      period: "month",
      demand: "High Demand",
      demandLevel: 8,
      requiredSkills: ["Python", "Machine Learning", "SQL"],
    },
  ],
  Amazon: [
    {
      position: "Machine Learning Engineer Intern",
      match: 85,
      salaryMin: 20000,
      salaryMax: 35000,
      currency: "INR",
      period: "month",
      demand: "High Demand",
      demandLevel: 8,
      requiredSkills: ["Python", "Deep Learning", "AWS"],
    },
  ],
  NVIDIA: [
    {
      position: "Machine Learning Engineer Intern",
      match: 65,
      salaryMin: 25000,
      salaryMax: 45000,
      currency: "INR",
      period: "month",
      demand: "High Demand",
      demandLevel: 7,
      requiredSkills: ["CUDA", "C++", "Deep Learning"],
    },
  ],
};

function Dashboard({ username, onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(DEFAULT_COMPANY);
  const [selectedRole, setSelectedRole] = useState(DEFAULT_ROLE);
  const [selectedPackage, setSelectedPackage] = useState(DEFAULT_PACKAGE);
  const [internshipFilters, setInternshipFilters] = useState({
    selectedCompanies: ["Google", "Microsoft", "Amazon"],
    sortBy: "Match",
  });
  const [applicationStatus] = useState([
    { company: "Google", position: "Software Engineer Intern", status: "Reviewed" },
    { company: "Amazon", position: "Machine Learning Engineer Intern", status: "Applied" },
    { company: "Amazon", position: "Software Engineer Intern", status: "Applied" },
  ]);
  const [liveInternships, setLiveInternships] = useState([]);
  const [internshipMeta, setInternshipMeta] = useState({
    lastUpdated: null,
    cacheAgeSeconds: -1,
    sources: [],
  });
  const [internshipLoadError, setInternshipLoadError] = useState("");
  const [mentorInput, setMentorInput] = useState("");
  const [mentorMessages, setMentorMessages] = useState([
    {
      role: "bot",
      text: "Hi! I am your CareerLens Mentor Bot. Ask me about skills, courses, internships, or interview prep.",
    },
  ]);
  const [mentorContext, setMentorContext] = useState({
    role: selectedRole,
    provider: "",
    lastIntent: "",
  });
  const fileInputRef = useRef(null);

  const homeCards = [
    { title: "View Dashboard", icon: "meter", targetTab: "dashboard" },
    { title: "Explore Careers", icon: "search" },
    { title: "Build Yourself", icon: "profile", targetTab: "build" },
    { title: "Your Choice", icon: "choice", targetTab: "choice" },
    { title: "Internships", icon: "internships", targetTab: "internships" },
    { title: "Profile", icon: "user", targetTab: "profile" },
    { title: "Skill Lab", icon: "choice" },
    { title: "Assessments", icon: "internships" },
    { title: "Mentors", icon: "user", targetTab: "mentor-chat" },
  ];

  const statusClassMap = {
    missing: "status-missing",
    "needs improvement": "status-needs-improvement",
    sufficient: "status-sufficient",
  };

  const topSkillRows = useMemo(() => {
    if (!analysis?.detectedSkills?.length) {
      return [];
    }
    return [...analysis.detectedSkills]
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, 8);
  }, [analysis]);


  const normalizedSkillScores = useMemo(() => {
    const map = new Map();
    const extractedText = (analysis?.extractedText || "").toLowerCase();
    const detected = analysis?.detectedSkills || [];

    detected.forEach((item) => {
      map.set(item.skill.toLowerCase(), item.score || 0);
    });

    const keywordBoost = [
      "python",
      "java",
      "sql",
      "data structures",
      "distributed systems",
      "cloud",
      "machine learning",
      "deep learning",
      "pytorch",
      "tensorflow",
      "git",
      "rest",
      "apis",
      "statistics",
      "pandas",
      "numpy",
      "system design",
      "aws",
      "azure",
    ];

    keywordBoost.forEach((keyword) => {
      if (extractedText.includes(keyword) && !map.has(keyword)) {
        map.set(keyword, 65);
      }
    });

    return map;
  }, [analysis]);

  const certificateStrength = useMemo(() => {
    const certSignals = [
      { name: "Google Data Analytics", weight: 0.2, keywords: ["google data analytics"] },
      { name: "AWS ML Specialty", weight: 0.25, keywords: ["aws certified", "machine learning specialty"] },
      { name: "TensorFlow Developer", weight: 0.2, keywords: ["tensorflow developer"] },
      { name: "Coursera/edX/Udemy", weight: 0.15, keywords: ["coursera", "edx", "udemy"] },
      { name: "Cloud Certification", weight: 0.2, keywords: ["azure", "gcp", "cloud practitioner"] },
    ];

    const text = (analysis?.extractedText || "").toLowerCase();
    const baseCertificationScore = analysis?.evaluationScores?.certificationScore || 60;

    const weighted = certSignals.map((signal) => {
      const hasCert = signal.keywords.some((keyword) => text.includes(keyword));
      const predicted = hasCert ? Math.min(95, baseCertificationScore + 18) : Math.max(35, baseCertificationScore - 20);
      return {
        name: signal.name,
        weightPercent: Math.round(signal.weight * 100),
        predicted,
      };
    });

    const average = Math.round(
      weighted.reduce((sum, item) => sum + item.predicted * (item.weightPercent / 100), 0)
    );

    return { weighted, average };
  }, [analysis]);

  const selectedRoleInfo = useMemo(() => {
    return COMPANY_ROLE_DATA[selectedCompany]?.[selectedRole] || null;
  }, [selectedCompany, selectedRole]);

  const availableCompanyCount = useMemo(() => Object.keys(COMPANY_ROLE_DATA).length, []);

  const requiredSkillRows = useMemo(() => {
    if (!selectedRoleInfo) {
      return [];
    }

    return selectedRoleInfo.requiredSkills.map((skill) => {
      const lower = skill.toLowerCase();
      const direct = normalizedSkillScores.get(lower);
      const fuzzy = Array.from(normalizedSkillScores.entries()).find(([key]) => key.includes(lower) || lower.includes(key));
      const score = direct ?? fuzzy?.[1] ?? 35;
      return {
        skill,
        score: Math.max(25, Math.min(96, score)),
      };
    });
  }, [selectedRoleInfo, normalizedSkillScores]);

  const overallEligibility = useMemo(() => {
    if (!requiredSkillRows.length) {
      return 0;
    }

    const skillAverage = requiredSkillRows.reduce((sum, row) => sum + row.score, 0) / requiredSkillRows.length;
    return Math.round(skillAverage * 0.75 + certificateStrength.average * 0.25);
  }, [requiredSkillRows, certificateStrength]);

  const selectedCompanyTier = useMemo(() => {
    return COMPANY_TIER_LOOKUP[selectedCompany] || 5;
  }, [selectedCompany]);

  const targetSkillThreshold = useMemo(() => {
    return computeTargetSkillThreshold(selectedPackage, selectedCompanyTier);
  }, [selectedPackage, selectedCompanyTier]);

  const skillsYouHave = useMemo(() => {
    return requiredSkillRows.filter((row) => row.score >= targetSkillThreshold);
  }, [requiredSkillRows, targetSkillThreshold]);

  const skillsMissing = useMemo(() => {
    return requiredSkillRows.filter((row) => row.score < targetSkillThreshold);
  }, [requiredSkillRows, targetSkillThreshold]);

  const chanceByCompany = useMemo(() => {
    return Object.entries(COMPANY_ROLE_DATA)
      .map(([company, roles]) => {
        const roleInfo = roles[selectedRole] || roles["Software Engineer"];
        const requirementRows = roleInfo.requiredSkills.map((skill) => {
          const lower = skill.toLowerCase();
          const direct = normalizedSkillScores.get(lower);
          const fuzzy = Array.from(normalizedSkillScores.entries()).find(([key]) => key.includes(lower) || lower.includes(key));
          return direct ?? fuzzy?.[1] ?? 35;
        });
        const score = Math.round(requirementRows.reduce((a, b) => a + b, 0) / requirementRows.length);
        return {
          company,
          score,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [selectedRole, normalizedSkillScores]);

  const radarMetrics = useMemo(() => {
    const metricNames = ["Python", "SQL", "Statistics", "Deep Learning", "Cloud", "Data Visualization"];
    return metricNames.map((name) => {
      const lower = name.toLowerCase();
      const value = normalizedSkillScores.get(lower) || (analysis ? 40 : 25);
      return {
        label: name,
        userScore: Math.max(20, Math.min(95, value)),
        requiredScore: 78,
      };
    });
  }, [normalizedSkillScores, analysis]);

  const packagesForSelection = useMemo(() => {
    return selectedRoleInfo?.packages || ["INR 6-12 LPA", "INR 8-16 LPA", "INR 10-20 LPA"];
  }, [selectedRoleInfo]);

  const missingFocusSkills = useMemo(() => {
    const fromChoice = skillsMissing.map((item) => item.skill);
    const fromAnalysis = (analysis?.skillGap || [])
      .filter((item) => String(item.status || "").toLowerCase() !== "sufficient")
      .map((item) => item.skill);
    const fromStretchTrack = getStretchSkills(selectedRole, selectedPackage, selectedCompanyTier);

    const merged = [...fromChoice, ...fromAnalysis, ...fromStretchTrack].filter(Boolean);
    const unique = Array.from(new Set(merged));
    return unique.length ? unique.slice(0, 5) : ["Deep Learning", "Cloud", "Statistics", "TensorFlow", "Distributed Systems"];
  }, [skillsMissing, analysis, selectedRole, selectedPackage, selectedCompanyTier]);

  const buildRecommendationContext = useMemo(() => {
    const { min, max } = parsePackageRange(selectedPackage);
    return `${selectedRole} @ ${selectedCompany} | Target Package: INR ${min}-${max} LPA | Skill Target: ${targetSkillThreshold}%+`;
  }, [selectedRole, selectedCompany, selectedPackage, targetSkillThreshold]);

  const recommendedCourses = useMemo(() => {
    const providers = selectedCompanyTier >= 9
      ? ["Coursera", "edX", "NPTEL", "Pluralsight"]
      : ["Udemy", "Coursera", "NPTEL", "Great Learning"];

    const courses = missingFocusSkills.flatMap((skill, index) => {
      const options = COURSE_CATALOG[skill] || [`${skill} Essentials`, `${skill} Project-Based Bootcamp`];
      return options.slice(0, 1).map((name, innerIndex) => {
        const baseline = Math.max(0, targetSkillThreshold - 52);
        const progress = Math.max(0, Math.min(100, baseline + index * 10 + innerIndex * 6));
        return {
          skill,
          title: name,
          provider: providers[(index + innerIndex) % providers.length],
          proficiency: Math.max(1, Math.min(5, Math.round((targetSkillThreshold - progress + 35) / 18))),
          progress,
          url: buildCoursePlatformUrl(providers[(index + innerIndex) % providers.length], name, skill),
        };
      });
    });
    return courses.slice(0, 5);
  }, [missingFocusSkills, selectedCompanyTier, targetSkillThreshold]);

  const roadmapSteps = useMemo(() => {
    const fallback = ["Python for Data Science", "Statistics and Probability", "Linear Algebra", "Deep Learning Fundamentals", "ML Deployment and Cloud"];
    const base = recommendedCourses.length
      ? recommendedCourses.map((course) => course.title).slice(0, 5)
      : fallback;

    while (base.length < 5) {
      base.push(fallback[base.length]);
    }

    return base.map((title, index) => {
      const status = index < 2 ? "Completed" : index === 2 ? "In Progress" : index === 3 ? "Target" : "Locked";
      const progress = index < 2 ? 100 : index === 2 ? 60 : 0;
      return {
        title,
        status,
        progress,
      };
    });
  }, [recommendedCourses]);

  const learningProgressSeries = useMemo(() => {
    return {
      labels: ["Jan", "Mar", "Jun", "Jul", "Aug", "Nov", "Dec"],
      learning: [70, 130, 210, 260, 310, 370, 460],
      statistics: [50, 100, 160, 210, 245, 300, 360],
      deployment: [30, 65, 105, 125, 148, 165, 180],
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInternships = async () => {
      try {
        const feed = await fetchLiveInternships();
        if (cancelled) {
          return;
        }
        setLiveInternships(feed?.internships || []);
        setInternshipMeta({
          lastUpdated: feed?.lastUpdated || null,
          cacheAgeSeconds: feed?.cacheAgeSeconds ?? -1,
          sources: feed?.sources || [],
        });
        setInternshipLoadError("");
      } catch (err) {
        if (!cancelled) {
          setInternshipLoadError(err?.message || "Unable to load live internships right now.");
        }
      }
    };

    loadInternships();
    const timer = setInterval(loadInternships, 300000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const matchedInternships = useMemo(() => {
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    const mapLivePosting = (item) => {
      const blob = `${item?.title || ""} ${(item?.tags || []).join(" ")} ${item?.company || ""}`.toLowerCase();
      const skillBoost = Array.from(normalizedSkillScores.entries()).reduce((score, [skill, strength]) => {
        if (blob.includes(skill.toLowerCase())) {
          return score + Math.round(strength / 18);
        }
        return score;
      }, 0);

      const match = clamp(48 + skillBoost, 48, 95);
      return {
        company: item?.company || "Unknown Company",
        position: item?.title || "Internship Role",
        match,
        salaryText: item?.salaryText || "As per company standards",
        demand: match >= 75 ? "High Demand" : "Growing Demand",
        demandLevel: clamp(Math.round(match / 12), 5, 8),
        applyUrl: item?.applyUrl || "",
        source: item?.source || "Live Feed",
        location: item?.location || "Remote",
        postedAt: item?.postedAt || "",
      };
    };

    const mapFallbackPosting = () => {
      const fallbackRows = [];
      Object.entries(FALLBACK_INTERNSHIP_DATA).forEach(([company, positions]) => {
        positions.forEach((position) => {
          fallbackRows.push({
            company,
            position: position.position,
            match: position.match,
            salaryText: `Rs.${position.salaryMin.toLocaleString()} - Rs.${position.salaryMax.toLocaleString()} / ${position.period}`,
            demand: position.demand,
            demandLevel: position.demandLevel,
            applyUrl: "",
            source: "CareerLens Fallback",
            location: "India",
            postedAt: "",
          });
        });
      });
      return fallbackRows;
    };

    const sourceRows = (liveInternships || []).length
      ? liveInternships.map(mapLivePosting)
      : mapFallbackPosting();

    return [...sourceRows]
      .sort((a, b) => b.match - a.match)
      .slice(0, 6);
  }, [liveInternships, normalizedSkillScores]);

  const topCompaniesByMatch = useMemo(() => {
    const grouped = new Map();
    matchedInternships.forEach((item) => {
      const previous = grouped.get(item.company) || { total: 0, count: 0 };
      grouped.set(item.company, {
        total: previous.total + item.match,
        count: previous.count + 1,
      });
    });

    return Array.from(grouped.entries())
      .map(([company, values]) => ({
        company,
        matchPercent: Math.round(values.total / values.count),
      }))
      .sort((a, b) => b.matchPercent - a.matchPercent)
      .slice(0, 4);
  }, [matchedInternships]);

  const demandInsights = useMemo(() => {
    const avgDemand = Math.round(
      matchedInternships.reduce((sum, intern) => sum + intern.demandLevel, 0) / Math.max(1, matchedInternships.length) * 10
    );
    return {
      sparklineValue: 85,
      demandScore: 27,
      avgDemandPercent: avgDemand,
    };
  }, [matchedInternships]);

  const profileSkillMetrics = useMemo(() => {
    const metricNames = ["Python", "SQL", "Statistics", "Deep Learning", "Cloud", "Data Visualization"];
    return metricNames.map((name) => {
      const lower = name.toLowerCase();
      const userScore = normalizedSkillScores.get(lower) || (analysis ? 48 : 35);
      const requiredScore = 80;
      return {
        label: name,
        userScore: Math.max(20, Math.min(95, userScore)),
        requiredScore,
      };
    });
  }, [normalizedSkillScores, analysis]);

  const profileGoalProgress = useMemo(() => {
    if (!analysis) {
      return 35;
    }
    const weighted = Math.round(overallEligibility * 0.6 + certificateStrength.average * 0.4);
    return Math.max(30, Math.min(90, weighted));
  }, [analysis, overallEligibility, certificateStrength]);

  const profileEducationRows = useMemo(() => {
    return [
      { degree: "B.Tech Computer Science", university: "JNTU Hyderabad" },
      { degree: "AI/ML Specialization", university: "Coursera - DeepLearning.AI" },
      { degree: "Cloud Foundations", university: "AWS Academy" },
    ];
  }, []);

  const profileCertifications = useMemo(() => {
    return ["AWS", "TensorFlow", "TensorFlow"];
  }, []);

  const profileProjects = useMemo(() => {
    return [
      { title: "Resume Skill Intelligence", org: "CareerLens" },
      { title: "Job Match Predictor", org: "Capstone Project" },
      { title: "Course Recommender", org: "Academic Lab" },
    ];
  }, []);

  const getIcon = (type) => {
    if (type === "meter") {
      return (
        <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
          <path d="M12 5a9 9 0 0 0-9 9h2a7 7 0 1 1 14 0h2a9 9 0 0 0-9-9Zm0 4a1 1 0 0 0-.8.4l-3.1 4.2a1 1 0 0 0 1.6 1.2l2.5-3.4 3 1.2a1 1 0 1 0 .8-1.8l-3.4-1.4a1 1 0 0 0-.6-.2Z" />
        </svg>
      );
    }
    if (type === "search") {
      return (
        <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
          <path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.2 4.2-1.4 1.4-4.2-4.2A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z" />
        </svg>
      );
    }
    if (type === "profile") {
      return (
        <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
          <path d="M12 4a4 4 0 1 1-.001 8.001A4 4 0 0 1 12 4Zm0 10c3.6 0 6.6 2.1 7.6 5H18a4 4 0 0 1-8 0H4.4c1-2.9 4-5 7.6-5Zm9 5h-2v2h2v-2Z" />
        </svg>
      );
    }
    if (type === "choice") {
      return (
        <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
          <path d="M4 6h7v2H4V6Zm0 5h10v2H4v-2Zm0 5h7v2H4v-2Zm12.5-.2 3.1-3.1 1.4 1.4-4.5 4.5-2.5-2.5 1.4-1.4 1.1 1.1Z" />
        </svg>
      );
    }
    if (type === "internships") {
      return (
        <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h4V3h6v2h4a2 2 0 0 1 2 2v3H3V7Zm0 5h18v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7Zm8 2v2h2v-2h-2Z" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
        <path d="M12 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 12c4.4 0 8 2.2 8 5v1H4v-1c0-2.8 3.6-5 8-5Z" />
      </svg>
    );
  };

  const uploadFile = async (file) => {
    if (!file) {
      return;
    }

    setError("");
    setUploading(true);
    try {
      const result = await uploadResumeForAnalysis(file);
      setAnalysis(result);
    } catch (uploadError) {
      setError(uploadError.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    await uploadFile(file);
    event.target.value = "";
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer?.files?.[0];
    await uploadFile(file);
  };

  const getStatusClassName = (status = "") => {
    const key = String(status).toLowerCase();
    return statusClassMap[key] || "status-needs-improvement";
  };

  const handleTabClick = (event, tabName) => {
    event.preventDefault();
    setActiveTab(tabName);
  };

  const handleHomeCardClick = (targetTab) => {
    if (!targetTab) {
      return;
    }
    setActiveTab(targetTab);
  };

  const getRadarPolygonPoints = (scores, radius) => {
    const centerX = 170;
    const centerY = 145;
    return scores
      .map((score, index) => {
        const angle = (Math.PI * 2 * index) / scores.length - Math.PI / 2;
        const scaled = (radius * score) / 100;
        const x = centerX + Math.cos(angle) * scaled;
        const y = centerY + Math.sin(angle) * scaled;
        return `${x},${y}`;
      })
      .join(" ");
  };

  const handleCompanyChange = (event) => {
    const company = event.target.value;
    setSelectedCompany(company);
    const roleNames = Object.keys(COMPANY_ROLE_DATA[company] || {});
    const firstRole = roleNames[0] || "Software Engineer";
    setSelectedRole(firstRole);
    const nextPackages = COMPANY_ROLE_DATA[company]?.[firstRole]?.packages || [];
    setSelectedPackage(nextPackages[0] || DEFAULT_PACKAGE);
  };

  const handleRoleChange = (event) => {
    const role = event.target.value;
    setSelectedRole(role);
    const nextPackages = COMPANY_ROLE_DATA[selectedCompany]?.[role]?.packages || [];
    setSelectedPackage(nextPackages[0] || DEFAULT_PACKAGE);
  };

  const detectRoleFromMessage = (message) => {
    const text = message.toLowerCase();
    const aliasMap = {
      "full stack": "Full Stack Developer",
      "frontend": "Frontend Developer",
      "front end": "Frontend Developer",
      "backend": "Backend Developer",
      "back end": "Backend Developer",
      "data scientist": "Data Scientist",
      "data science": "Data Scientist",
      "machine learning": "Machine Learning Engineer",
      ml: "Machine Learning Engineer",
      devops: "DevOps Engineer",
      cybersecurity: "Cybersecurity Analyst",
      qa: "QA Automation Engineer",
      testing: "QA Automation Engineer",
      "cloud engineer": "Cloud Engineer",
      "business analyst": "Business Analyst",
      "data analyst": "Data Analyst",
      "software engineer": "Software Engineer",
    };

    const aliasMatch = Object.entries(aliasMap).find(([alias]) => text.includes(alias));
    if (aliasMatch) {
      return aliasMatch[1];
    }

    const exactRole = Object.keys(ROLE_SKILL_MAP).find((role) => text.includes(role.toLowerCase()));
    return exactRole || "";
  };

  const detectProviderFromMessage = (message) => {
    const text = message.toLowerCase();
    if (text.includes("coursera")) {
      return "Coursera";
    }
    if (text.includes("edx")) {
      return "edX";
    }
    if (text.includes("udemy")) {
      return "Udemy";
    }
    if (text.includes("nptel")) {
      return "NPTEL";
    }
    if (text.includes("pluralsight")) {
      return "Pluralsight";
    }
    if (text.includes("great learning")) {
      return "Great Learning";
    }
    return "";
  };

  const buildRoleCourseSuggestions = (roleName, providerName) => {
    const roleSkills = ROLE_SKILL_MAP[roleName] || [];
    const providersByTier = selectedCompanyTier >= 9
      ? ["Coursera", "edX", "NPTEL", "Pluralsight"]
      : ["Udemy", "Coursera", "NPTEL", "Great Learning"];

    const activeProvider = providerName || providersByTier[0];
    const curated = roleSkills
      .slice(0, 5)
      .map((skill, index) => {
        const courseTitle = (COURSE_CATALOG[skill] || [`${skill} Essentials`])[0];
        const provider = providerName || providersByTier[index % providersByTier.length];
        return {
          skill,
          title: courseTitle,
          provider,
          url: buildCoursePlatformUrl(provider, courseTitle, skill),
        };
      })
      .slice(0, 4);

    return {
      provider: activeProvider,
      courses: curated,
    };
  };

  const buildMentorReply = (message, context) => {
    const text = message.toLowerCase();
    const askedRole = detectRoleFromMessage(message) || context.role || selectedRole;
    const askedProvider = detectProviderFromMessage(message) || context.provider;

    const isCourseIntent = /course|learn|skill|syllabus|full stack|path|roadmap|available/.test(text);
    const isInternshipIntent = /internship|apply|opening|job/.test(text);
    const isInterviewIntent = /interview|question|round|prepare/.test(text);

    if (isCourseIntent) {
      const suggestions = buildRoleCourseSuggestions(askedRole, askedProvider);
      const providerSuffix = askedProvider ? ` on ${askedProvider}` : "";
      const intro = `Understood. You asked for ${askedRole} courses${providerSuffix}. Here are good options:`;
      const lines = suggestions.courses.map((item, index) => {
        return `${index + 1}. ${item.title} (${item.provider})\n   Link: ${item.url}`;
      });

      const close = `If you want, I can next give a 30-day study plan only for ${askedRole}.`;
      return {
        text: [intro, ...lines, close].join("\n\n"),
        nextContext: {
          role: askedRole,
          provider: askedProvider || suggestions.provider,
          lastIntent: "courses",
        },
      };
    }

    if (isInternshipIntent) {
      const picks = matchedInternships
        .slice(0, 3)
        .map((item, index) => `${index + 1}. ${item.position} at ${item.company} (${item.match}% match)`)
        .join("\n");
      return {
        text: `For ${askedRole}, these internships are currently better matches:\n${picks}\n\nI can also suggest resume bullet points to improve your shortlist chances.`,
        nextContext: {
          role: askedRole,
          provider: askedProvider,
          lastIntent: "internships",
        },
      };
    }

    if (isInterviewIntent) {
      return {
        text: `For ${askedRole} interview prep:\n1. Practice role-specific problems daily for 60 minutes.\n2. Prepare 2 project stories using problem -> action -> result.\n3. Revise core concepts and common interview questions for ${askedRole}.\n\nIf you want, I can generate a mock interview now.`,
        nextContext: {
          role: askedRole,
          provider: askedProvider,
          lastIntent: "interview",
        },
      };
    }

    return {
      text: `I want to answer correctly. Tell me one of these exactly: courses, internships, or interview prep.\n\nCurrent preference I am using: ${askedRole} @ ${selectedCompany}, ${selectedPackage}.`,
      nextContext: {
        role: askedRole,
        provider: askedProvider,
        lastIntent: context.lastIntent || "",
      },
    };
  };

  const handleMentorSend = () => {
    const message = mentorInput.trim();
    if (!message) {
      return;
    }

    const response = buildMentorReply(message, mentorContext);
    setMentorContext(response.nextContext);
    setMentorMessages((prev) => [
      ...prev,
      { role: "user", text: message },
      { role: "bot", text: response.text },
    ]);
    setMentorInput("");
  };

  return (
    <main className="dashboard-page">
      <div className="dashboard-overlay" aria-hidden="true" />
      <div className="dashboard-grid-lines" aria-hidden="true" />

      <header className="dashboard-header">
        <div className="logo-wrap">
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" role="img" aria-hidden="true">
              <circle cx="11" cy="12" r="2.2" />
              <circle cx="20" cy="8" r="2" />
              <circle cx="29" cy="13" r="2.2" />
              <circle cx="30" cy="24" r="2.2" />
              <circle cx="20" cy="30" r="2.2" />
              <circle cx="10" cy="25" r="2.2" />
              <path d="M11 12 20 8 29 13 30 24 20 30 10 25 11 12Z" fill="none" />
              <path d="M20 8 20 30" fill="none" />
              <path d="M10 25 30 24" fill="none" />
            </svg>
          </span>
          <h1>
            Career<span>Lens</span>
          </h1>
        </div>

        <nav>
          <a
            href="#home"
            className={activeTab === "home" ? "active-tab" : ""}
            onClick={(event) => handleTabClick(event, "home")}
          >
            Home
          </a>
          <a
            href="#dashboard"
            className={activeTab === "dashboard" ? "active-tab" : ""}
            onClick={(event) => handleTabClick(event, "dashboard")}
          >
            Dashboard
          </a>
          <a
            href="#choice"
            className={activeTab === "choice" ? "active-tab" : ""}
            onClick={(event) => handleTabClick(event, "choice")}
          >
            Your Choice
          </a>
          <a
            href="#build"
            className={activeTab === "build" ? "active-tab" : ""}
            onClick={(event) => handleTabClick(event, "build")}
          >
            Build Yourself
          </a>
          <a
            href="#internships"
            className={activeTab === "internships" ? "active-tab" : ""}
            onClick={(event) => handleTabClick(event, "internships")}
          >
            Internships
          </a>
          <a
            href="#profile"
            className={activeTab === "profile" ? "active-tab" : ""}
            onClick={(event) => handleTabClick(event, "profile")}
          >
            Profile
          </a>
          <a href="#settings">Settings</a>
        </nav>

        <button type="button" className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </header>

      {activeTab === "home" ? (
        <section className="home-workspace">
          <section className="hero-card">
            <h2>
              Hi, {username || "Chennu"} <span aria-hidden="true">👋</span>
            </h2>
            <p>
              Your future is created by what you
              <br />
              learn and build today.
            </p>
          </section>

          <div className="connector-lines" aria-hidden="true">
            <svg className="connector-svg" viewBox="0 0 1000 200" preserveAspectRatio="none">
              <defs>
                <filter id="connectorGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <line x1="500" y1="0" x2="500" y2="108" className="connector-line connector-line-core" />
              <line x1="220" y1="108" x2="780" y2="108" className="connector-line connector-line-core" />
              <path d="M500 0 C435 0 360 20 300 108" className="connector-line connector-line-branch" />
              <path d="M500 0 C565 0 640 20 700 108" className="connector-line connector-line-branch" />

              <line x1="500" y1="0" x2="500" y2="108" className="connector-line connector-line-glow" filter="url(#connectorGlow)" />
              <line x1="220" y1="108" x2="780" y2="108" className="connector-line connector-line-glow" filter="url(#connectorGlow)" />
              <path d="M500 0 C435 0 360 20 300 108" className="connector-line connector-line-glow" filter="url(#connectorGlow)" />
              <path d="M500 0 C565 0 640 20 700 108" className="connector-line connector-line-glow" filter="url(#connectorGlow)" />
            </svg>
          </div>

          <section className="home-body" aria-label="Home Actions">
            <div className="action-row action-row-primary">
              {homeCards.slice(0, 3).map((card) => (
                <article
                  key={card.title}
                  className={`action-item ${card.targetTab ? "clickable-item" : ""}`}
                  role={card.targetTab ? "button" : undefined}
                  tabIndex={card.targetTab ? 0 : undefined}
                  onClick={() => handleHomeCardClick(card.targetTab)}
                  onKeyDown={(event) => {
                    if (card.targetTab && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      handleHomeCardClick(card.targetTab);
                    }
                  }}
                >
                  <div className="icon-box">{getIcon(card.icon)}</div>
                  <p>{card.title}</p>
                </article>
              ))}
            </div>

            <div className="action-row action-row-secondary">
              {homeCards.slice(3, 6).map((card) => (
                <article
                  key={card.title}
                  className={`action-item ${card.targetTab ? "clickable-item" : ""}`}
                  role={card.targetTab ? "button" : undefined}
                  tabIndex={card.targetTab ? 0 : undefined}
                  onClick={() => handleHomeCardClick(card.targetTab)}
                  onKeyDown={(event) => {
                    if (card.targetTab && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      handleHomeCardClick(card.targetTab);
                    }
                  }}
                >
                  <div className="icon-box">{getIcon(card.icon)}</div>
                  <p>{card.title}</p>
                </article>
              ))}
            </div>

            <div className="action-row action-row-tertiary">
              {homeCards.slice(6).map((card) => (
                <article
                  key={card.title}
                  className={`action-item ${card.targetTab ? "clickable-item" : ""}`}
                  role={card.targetTab ? "button" : undefined}
                  tabIndex={card.targetTab ? 0 : undefined}
                  onClick={() => handleHomeCardClick(card.targetTab)}
                  onKeyDown={(event) => {
                    if (card.targetTab && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      handleHomeCardClick(card.targetTab);
                    }
                  }}
                >
                  <div className="icon-box">{getIcon(card.icon)}</div>
                  <p>{card.title}</p>
                </article>
              ))}
            </div>
          </section>
        </section>
      ) : activeTab === "choice" ? (
        <section className="choice-workspace">
          <h2 className="workspace-title">
            Career Options and <span>Explorer</span>
          </h2>

          <section className="choice-grid">
            <article className="choice-card controls-card">
              <label htmlFor="companySelect">Select Company</label>
              <small className="choice-helper">Top companies hiring in India available: {availableCompanyCount}</small>
              <select id="companySelect" value={selectedCompany} onChange={handleCompanyChange}>
                {Object.keys(COMPANY_ROLE_DATA).map((company) => (
                  <option key={company} value={company}>
                    {company}
                  </option>
                ))}
              </select>

              <label htmlFor="roleSelect">Select Your Choice</label>
              <select id="roleSelect" value={selectedRole} onChange={handleRoleChange}>
                {Object.keys(COMPANY_ROLE_DATA[selectedCompany] || {}).map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>

              <label htmlFor="packageSelect">Select Expected Package</label>
              <select id="packageSelect" value={selectedPackage} onChange={(event) => setSelectedPackage(event.target.value)}>
                {packagesForSelection.map((pkg) => (
                  <option key={pkg} value={pkg}>
                    {pkg}
                  </option>
                ))}
              </select>

              <div className="choice-note">
                {analysis
                  ? "Profile loaded from uploaded resume."
                  : "Upload resume in Dashboard for more accurate role matching."}
              </div>
            </article>

            <article className="choice-card radar-card">
              <h3>Skill Spans: Your Profile vs. {selectedRole}</h3>
              <svg viewBox="0 0 340 290" className="radar-svg" aria-label="Skill radar chart">
                {[30, 60, 90, 120].map((radius) => (
                  <circle key={radius} cx="170" cy="145" r={radius} className="radar-ring" />
                ))}
                {radarMetrics.map((metric, index) => {
                  const angle = (Math.PI * 2 * index) / radarMetrics.length - Math.PI / 2;
                  const x = 170 + Math.cos(angle) * 120;
                  const y = 145 + Math.sin(angle) * 120;
                  const tx = 170 + Math.cos(angle) * 136;
                  const ty = 145 + Math.sin(angle) * 136;
                  return (
                    <g key={metric.label}>
                      <line x1="170" y1="145" x2={x} y2={y} className="radar-axis" />
                      <text x={tx} y={ty} className="radar-label" textAnchor="middle">
                        {metric.label}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={getRadarPolygonPoints(radarMetrics.map((item) => item.requiredScore), 120)}
                  className="radar-required"
                />
                <polygon
                  points={getRadarPolygonPoints(radarMetrics.map((item) => item.userScore), 120)}
                  className="radar-user"
                />
              </svg>

              <div className="eligibility-overview">
                <div>
                  <small>Your Eligibility Percentage</small>
                  <strong>{overallEligibility}%</strong>
                </div>
                <div>
                  <small>Certification Strength</small>
                  <strong>{certificateStrength.average}%</strong>
                </div>
              </div>

              <div className="mini-bars">
                <h4>Skills You Have</h4>
                {skillsYouHave.slice(0, 4).map((row) => (
                  <div key={row.skill} className="mini-bar-row">
                    <span>{row.skill}</span>
                    <div className="mini-track">
                      <div className="mini-fill have-fill" style={{ width: `${row.score}%` }} />
                    </div>
                  </div>
                ))}

                <h4>Skills You Are Missing</h4>
                {skillsMissing.slice(0, 4).map((row) => (
                  <div key={row.skill} className="mini-bar-row">
                    <span>{row.skill}</span>
                    <div className="mini-track">
                      <div className="mini-fill missing-fill" style={{ width: `${Math.max(10, row.score)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="choice-card chances-card">
              <h3>Companies with Higher Chances</h3>
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Match %</th>
                  </tr>
                </thead>
                <tbody>
                  {chanceByCompany.map((item) => (
                    <tr key={item.company}>
                      <td>{item.company}</td>
                      <td>{item.score}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          </section>

          <section className="choice-lower-grid">
            <article className="choice-card required-skills-card">
              <div className="required-title-row">
                <h3>Required Skills for {selectedRole} @ {selectedCompany}</h3>
                <span>{selectedPackage}</span>
              </div>
              {requiredSkillRows.map((row) => (
                <div key={row.skill} className="required-row">
                  <p>{row.skill}</p>
                  <div className="required-meter-wrap">
                    <div className="required-meter">
                      <div className="required-meter-fill" style={{ width: `${row.score}%` }} />
                    </div>
                    <strong>{row.score}%</strong>
                  </div>
                </div>
              ))}
            </article>

            <article className="choice-card cert-card">
              <h3>Certificate Importance and Predicted Scores</h3>
              {certificateStrength.weighted.map((item) => (
                <div key={item.name} className="cert-row">
                  <p>{item.name}</p>
                  <div>
                    <span>{item.weightPercent}% weight</span>
                    <strong>{item.predicted}%</strong>
                  </div>
                </div>
              ))}
              <div className="cert-total">
                <span>Final Certification Strength</span>
                <strong>{certificateStrength.average}%</strong>
              </div>
            </article>
          </section>
        </section>
      ) : activeTab === "build" ? (
        <section className="build-workspace">
          <h2 className="workspace-title">
            Build Yourself: <span>Personalized Learning Roadmap</span>
          </h2>

          <section className="build-grid">
            <article className="build-card courses-card">
              <h3>Recommended Courses (Gap Bridge)</h3>
              <p className="choice-helper">Suggestions automatically follow your selections in Your Choice.</p>
              <p className="choice-helper">{buildRecommendationContext}</p>
              <div className="course-list">
                {recommendedCourses.map((course) => (
                  <div key={`${course.provider}-${course.title}`} className="course-item">
                    <div className="course-provider">{course.provider}</div>
                    <div className="course-content">
                      <h4>{course.title}</h4>
                      <p>
                        Skill Focus: {course.skill} | Proficiency: {course.proficiency}
                      </p>
                      <div className="course-progress-row">
                        <div className="course-progress-track">
                          <div className="course-progress-fill" style={{ width: `${course.progress}%` }} />
                        </div>
                        <span>{course.progress}%</span>
                      </div>
                      <a
                        className="start-learning-btn"
                        href={course.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Start Learning
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="build-card timeline-card">
              <h3>Skill Development Roadmap (Timeline)</h3>
              <div className="timeline-row">
                {roadmapSteps.map((step, index) => (
                  <div key={`${step.title}-${index}`} className="timeline-step">
                    <p>{index + 1}. {step.title}</p>
                    <span className={`timeline-status timeline-${step.status.toLowerCase().replace(/\s+/g, "-")}`}>{step.status}</span>
                    <div className="timeline-circle">{step.status === "Completed" ? "✓" : step.status === "In Progress" ? "⚙" : step.status === "Target" ? "◎" : "🔒"}</div>
                    <strong>{step.progress}%</strong>
                  </div>
                ))}
              </div>
            </article>

            <article className="build-card skills-card">
              <h3>Completed Acquisitions vs. Identified Deficiencies</h3>
              <table>
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Status</th>
                    <th>Gap Skill</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.max(skillsYouHave.length, skillsMissing.length, 3) }).map((_, index) => {
                    const have = skillsYouHave[index];
                    const miss = skillsMissing[index] || { skill: missingFocusSkills[index], score: 0 };
                    return (
                      <tr key={`gap-row-${index}`}>
                        <td>{have?.skill || "-"}</td>
                        <td className="skill-good">{have ? "Completed" : "-"}</td>
                        <td>{miss?.skill || "-"}</td>
                        <td className="skill-missing">{miss ? "Missing" : "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </article>

            <article className="build-card progress-card">
              <h3>Learning Progress</h3>
              <svg viewBox="0 0 460 240" className="progress-svg" aria-label="Learning progress chart">
                {[0, 100, 200, 300, 400, 500].map((tick) => (
                  <g key={tick}>
                    <line x1="45" y1={200 - tick * 0.3} x2="430" y2={200 - tick * 0.3} className="progress-grid-line" />
                    <text x="8" y={204 - tick * 0.3} className="progress-tick-text">{tick}</text>
                  </g>
                ))}
                {learningProgressSeries.labels.map((label, index) => (
                  <text key={label} x={45 + index * 62} y="222" className="progress-label">{label}</text>
                ))}

                <polyline
                  points={learningProgressSeries.learning.map((value, index) => `${45 + index * 62},${200 - value * 0.3}`).join(" ")}
                  className="line-learning"
                />
                <polyline
                  points={learningProgressSeries.statistics.map((value, index) => `${45 + index * 62},${200 - value * 0.3}`).join(" ")}
                  className="line-statistics"
                />
                <polyline
                  points={learningProgressSeries.deployment.map((value, index) => `${45 + index * 62},${200 - value * 0.3}`).join(" ")}
                  className="line-deployment"
                />
              </svg>
              <div className="chart-legend">
                <span><i className="dot learning-dot" />Learning</span>
                <span><i className="dot stats-dot" />Statistics</span>
                <span><i className="dot deployment-dot" />Deployment</span>
              </div>
            </article>
          </section>
        </section>
      ) : activeTab === "mentor-chat" ? (
        <section className="mentor-chat-workspace">
          <h2 className="workspace-title">
            Mentor <span>ChatBot</span>
          </h2>
          <p className="workspace-subtitle">Ask questions and get guidance based on your current career preferences.</p>

          <section className="mentor-chat-card">
            <div className="mentor-context-pill">
              Current Focus: {selectedRole} @ {selectedCompany} | {selectedPackage}
            </div>

            <div className="mentor-messages" aria-label="Mentor chatbot messages">
              {mentorMessages.map((item, index) => (
                <div key={`${item.role}-${index}`} className={`mentor-message mentor-${item.role}`}>
                  {item.text}
                </div>
              ))}
            </div>

            <div className="mentor-input-row">
              <input
                type="text"
                value={mentorInput}
                onChange={(event) => setMentorInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleMentorSend();
                  }
                }}
                placeholder="Ask about courses, interview prep, internships..."
                aria-label="Ask Mentor chatbot"
              />
              <button type="button" onClick={handleMentorSend}>Send</button>
            </div>
          </section>
        </section>
      ) : activeTab === "profile" ? (
        <section className="profile-workspace">
          <div className="profile-header-row">
            <h2 className="workspace-title">
              Personal <span>Information</span>
            </h2>
            <button type="button" className="share-profile-btn">Share Profile</button>
          </div>

          <section className="profile-grid">
            <article className="profile-card personal-info-card">
              <h3>Personal Information</h3>
              <div className="profile-avatar-wrap" aria-hidden="true">
                <div className="profile-avatar-circle">{(username || "Chennu").charAt(0).toUpperCase()}</div>
              </div>
              <h4 className="profile-name">{username || "Chennu"}</h4>
              <p className="profile-field">Name: {username || "Chennu"}</p>
              <p className="profile-field">Email: {String((username || "chennu")).toLowerCase()}@example.com</p>

              <div className="profile-subsection-title">Resume</div>
              <div className="resume-actions-row">
                <button type="button" className="profile-action-btn">View</button>
                <button type="button" className="profile-action-btn">Update Resume</button>
              </div>
              <button type="button" className="edit-profile-btn">Edit Profile Details</button>
            </article>

            <article className="profile-card synthesized-profile-card">
              <h3>Synthesized Skill Profile: {(username || "Chennu")} vs. Target Career (AI Engineer)</h3>
              <div className="profile-radar-wrap">
                <svg viewBox="0 0 340 290" className="radar-svg profile-radar" aria-label="Profile radar chart">
                  {[22, 44, 66, 88, 110].map((radius) => (
                    <circle key={`profile-ring-${radius}`} cx="170" cy="145" r={radius} className="radar-ring" />
                  ))}
                  {profileSkillMetrics.map((metric, index) => {
                    const angle = (Math.PI * 2 * index) / profileSkillMetrics.length - Math.PI / 2;
                    const x = 170 + Math.cos(angle) * 110;
                    const y = 145 + Math.sin(angle) * 110;
                    const tx = 170 + Math.cos(angle) * 130;
                    const ty = 145 + Math.sin(angle) * 130;
                    return (
                      <g key={metric.label}>
                        <line x1="170" y1="145" x2={x} y2={y} className="radar-axis" />
                        <text x={tx} y={ty} className="radar-label" textAnchor="middle">
                          {metric.label}
                        </text>
                      </g>
                    );
                  })}
                  <polygon
                    points={getRadarPolygonPoints(profileSkillMetrics.map((item) => item.userScore), 110)}
                    className="radar-user"
                  />
                  <polygon
                    points={getRadarPolygonPoints(profileSkillMetrics.map((item) => item.requiredScore), 110)}
                    className="radar-required"
                  />
                </svg>
              </div>

              <div className="profile-skill-bars">
                {profileSkillMetrics.map((metric) => (
                  <div key={`profile-skill-${metric.label}`} className="profile-skill-row">
                    <span className={metric.userScore < 60 ? "profile-missing-skill" : ""}>
                      {metric.label}
                      {metric.userScore < 60 ? " (Missing)" : ""}
                    </span>
                    <div className="profile-skill-track">
                      <div className="profile-skill-fill" style={{ width: `${metric.userScore}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <section className="profile-side-column">
              <article className="profile-card side-card">
                <h3>Career Goal & Progress</h3>
                <p className="goal-title">Target Career: <strong>AI Engineer</strong></p>
                <div className="goal-progress-track">
                  <div className="goal-progress-fill" style={{ width: `${profileGoalProgress}%` }} />
                </div>
                <div className="goal-meta-row">
                  <span>Milestones Progress</span>
                  <strong>{profileGoalProgress}%</strong>
                </div>
              </article>

              <article className="profile-card side-card">
                <h3>Education</h3>
                {profileEducationRows.map((row) => (
                  <div key={row.degree} className="side-list-row">
                    <span>{row.degree}</span>
                    <span>{row.university}</span>
                  </div>
                ))}
              </article>

              <article className="profile-card side-card">
                <h3>Verified Certifications</h3>
                <div className="cert-badges-row">
                  {profileCertifications.map((cert, index) => (
                    <div key={`${cert}-${index}`} className="cert-badge-item">
                      <span>{cert.charAt(0)}</span>
                      <small>{cert}</small>
                    </div>
                  ))}
                </div>
              </article>

              <article className="profile-card side-card">
                <h3>Academic Projects</h3>
                {profileProjects.map((project) => (
                  <div key={project.title} className="side-list-row">
                    <span>{project.title}</span>
                    <span>{project.org}</span>
                  </div>
                ))}
              </article>
            </section>
          </section>
        </section>
      ) : activeTab === "internships" ? (
        <section className="internship-workspace">
          <h2 className="workspace-title">
            Matched Internship <span>Openings</span>
          </h2>
          <p className="workspace-subtitle internship-meta-row">
            {internshipMeta.lastUpdated
              ? `Live feed updated: ${new Date(internshipMeta.lastUpdated).toLocaleString()}`
              : "Live internship feed is warming up..."}
            {internshipMeta.sources?.length ? ` | Sources: ${internshipMeta.sources.join(", ")}` : ""}
          </p>
          {internshipLoadError && <p className="internship-load-error">{internshipLoadError}</p>}

          <section className="internship-main-grid">
            <article className="internship-big-card openings-card">
              <h3>Matched Internship Openings</h3>
              <div className="internship-grid">
                {matchedInternships.map((internship, index) => (
                  <div key={`${internship.company}-${index}`} className="internship-item">
                    <div className="internship-header">
                      <div className="company-logo-badge">{internship.company.substring(0, 1)}</div>
                      <div>
                        <h4>{internship.position}</h4>
                        <span className="match-badge">{internship.match}% Match</span>
                      </div>
                    </div>
                    <p className="salary-text">
                      {internship.salaryText}
                    </p>
                    <p className="internship-source-line">{internship.source} | {internship.location}</p>
                    <div className="demand-bar-group">
                      <span>Demand for Role</span>
                      <div className="demand-bar-container">
                        <div className="demand-bar" style={{ width: `${internship.demandLevel * 12.5}%` }} />
                      </div>
                      <small>{internship.demand}</small>
                    </div>
                    {internship.applyUrl && (
                      <a className="internship-apply-link" href={internship.applyUrl} target="_blank" rel="noreferrer">
                        Apply Now
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </article>

            <article className="internship-card top-companies-card">
              <h3>Top Companies Hiring</h3>
              <table className="companies-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Match %</th>
                  </tr>
                </thead>
                <tbody>
                  {topCompaniesByMatch.map((item) => (
                    <tr key={item.company}>
                      <td className="company-cell">
                        <span className="company-initial">{item.company.substring(0, 1)}</span>
                        {item.company}
                      </td>
                      <td className="match-cell">{item.matchPercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          </section>

          <section className="internship-lower-grid">
            <article className="internship-card applications-card">
              <h3>Recent Application Status</h3>
              <div className="application-list">
                {applicationStatus.map((app, index) => (
                  <div key={`${app.company}-${index}`} className="application-item">
                    <div>
                      <span className="app-company-badge">{app.company.substring(0, 1)}</span>
                      <div>
                        <p className="app-company">{app.company}</p>
                        <small>{app.position}</small>
                      </div>
                    </div>
                    <span className={`app-status status-${app.status.toLowerCase()}`}>{app.status}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="internship-card filters-card">
              <h3>Filter & Matching</h3>
              <div className="filter-group">
                <label>Sort by</label>
                <div className="filter-row">
                  <select defaultValue="Match" onChange={(e) => setInternshipFilters({ ...internshipFilters, sortBy: e.target.value })}>
                    <option>Match</option>
                    <option>Salary (Low-High)</option>
                    <option>Salary (High-Low)</option>
                  </select>
                  <select defaultValue="Python">
                    <option>Python</option>
                    <option>Java</option>
                    <option>SQL</option>
                    <option>Machine Learning</option>
                  </select>
                </div>
              </div>

              <div className="filter-group">
                <label>Location/Company</label>
                <select defaultValue="All">
                  <option>All</option>
                  <option>Google</option>
                  <option>Microsoft</option>
                  <option>Amazon</option>
                  <option>NVIDIA</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Stipend</label>
                <select defaultValue="All">
                  <option>All</option>
                  <option>₹15k-₹25k</option>
                  <option>₹25k-₹35k</option>
                  <option>₹35k-₹50k</option>
                </select>
              </div>
            </article>

            <article className="internship-card insights-card">
              <h3>Demand Insights</h3>
              <div className="insights-content">
                <div className="insight-item">
                  <span className="insight-label">Market Sparklines</span>
                  <div className="sparkline-graph">
                    <svg viewBox="0 0 100 40" className="sparkline-svg">
                      <polyline points="5,35 15,20 25,25 35,10 45,15 55,8 65,12 75,5 85,18 95,10" className="sparkline-line" />
                    </svg>
                    <strong className="insight-value">{demandInsights.sparklineValue}%</strong>
                  </div>
                </div>
                <div className="insight-item">
                  <span className="insight-label">Demand Score</span>
                  <strong className="insight-value">{demandInsights.demandScore}%</strong>
                </div>
              </div>
            </article>
          </section>
        </section>
      ) : (
        <section className="dashboard-workspace">
          <h2 className="workspace-title">AI Resume Analysis and Skill Gap Map</h2>
          <p className="workspace-subtitle">Hi {username || "Chennu"}, upload your resume to extract text and analyze categorized skills.</p>

          <div
            className={`upload-zone ${dragActive ? "drag-active" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              className="hidden-file-input"
              type="file"
              accept=".pdf,.doc,.docx,.txt,.rtf,.md,.csv"
              onChange={handleFileChange}
            />

            <div className="upload-icon" aria-hidden="true">
              {getIcon("internships")}
            </div>
            <h3>Upload Your Resume</h3>
            <p>Drag and drop or click to upload.</p>
            <small>Supported: PDF, DOC, DOCX, TXT, RTF, MD, CSV</small>
            {uploading && <strong className="uploading-text">Analyzing resume...</strong>}
            {error && <strong className="upload-error">{error}</strong>}
            {analysis?.analysisSource && <strong className="upload-source">Analysis Source: {analysis.analysisSource}</strong>}
          </div>

          {analysis && (
            <>
              <section className="analysis-grid">
                <article className="data-card">
                  <h3>Detected Skills from Resume</h3>
                  <div className="skill-table-wrap">
                    <table className="skill-table">
                      <thead>
                        <tr>
                          <th>Skill</th>
                          <th>Level</th>
                          <th>Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topSkillRows.map((row) => (
                          <tr key={`${row.skill}-${row.level}`}>
                            <td>{row.skill}</td>
                            <td>{row.level}</td>
                            <td>{row.score}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>

              <article className="data-card">
                <h3>Skill Categories</h3>
                <div className="categories-wrap">
                  {Object.entries(analysis.categorizedSkills || {}).map(([category, values]) => (
                    <section key={category} className="category-block">
                      <h4>{category}</h4>
                      <div className="chip-row">
                        {(values || []).length ? (
                          values.map((value) => (
                            <span key={`${category}-${value}`} className="skill-chip">
                              {value}
                            </span>
                          ))
                        ) : (
                          <span className="skill-chip muted-chip">No skills extracted</span>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              </article>

              <article className="data-card">
                <h3>Strong Areas</h3>
                <div className="bar-list">
                  {(analysis.strongAreas || []).map((area) => (
                    <div key={area.area} className="bar-item">
                      <div className="bar-label-row">
                        <span>{area.area}</span>
                        <span>{area.score}%</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill strong-fill" style={{ width: `${area.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <h3 className="subheading">Areas for Improvement</h3>
                <div className="bar-list">
                  {(analysis.improvementAreas || []).map((area) => (
                    <div key={area.area} className="bar-item">
                      <div className="bar-label-row">
                        <span>{area.area}</span>
                        <span>{area.score}%</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill improve-fill" style={{ width: `${area.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="analysis-grid analysis-grid-bottom">
              <article className="data-card">
                <h3>Recommended Career Roles</h3>
                <div className="role-list">
                  {(analysis.recommendedRoles || []).map((role) => (
                    <div key={role.role} className="role-item">
                      <div>
                        <h4>{role.role}</h4>
                        <p>{role.note}</p>
                      </div>
                      <span className="score-pill">{role.match}%</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="data-card">
                <h3>Skill Gap Analysis</h3>
                <div className="skill-gap-table-wrap">
                  <table className="skill-table">
                    <thead>
                      <tr>
                        <th>Skill</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(analysis.skillGap || []).map((item) => (
                        <tr key={item.skill}>
                          <td>{item.skill}</td>
                          <td>
                            <span className={`status-pill ${getStatusClassName(item.status)}`}>{item.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="data-card score-summary-card">
                <h3>Evaluation and Scoring</h3>
                <div className="score-badges">
                  {Object.entries(analysis.evaluationScores || {}).map(([metric, score]) => (
                    <div key={metric} className="metric-badge">
                      <div className="metric-ring">{score}%</div>
                      <p>{metric.replace(/([A-Z])/g, " $1").replace(/^./, (ch) => ch.toUpperCase())}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

              <article className="data-card extracted-card">
                <h3>Extracted Resume Content</h3>
                <pre>{analysis.extractedText}</pre>
              </article>
            </>
          )}
        </section>
      )}

      <span className="corner-star" aria-hidden="true">
        ✦
      </span>
    </main>
  );
}

export default Dashboard;
