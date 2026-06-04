// ┌──────────────────────────────────────────────────────────────────┐
// │  MockData.js — Mock Database Layer                               │
// │  Simulates backend data: candidates, employer profiles.          │
// │  Each candidate has `alreadyLikedJob` to simulate mutual match.  │
// └──────────────────────────────────────────────────────────────────┘

/**
 * Mock candidate pool.
 * `alreadyLikedJob`: true = candidate already swiped right on this company
 *                    from the applicant portal → enables mutual match.
 * `salaryNumeric`:   numeric salary (midpoint) for tie-breaker sorting.
 */
export const CANDIDATES = [
  {
    id: 1,
    name: "Hoàng Thị Mai",
    avatar: "HM",
    university: "RMIT Vietnam",
    expectedSalary: "$45tr-65tr VND",
    salaryNumeric: 55,
    experience: "5 năm",
    skills: ["Python", "Machine Learning", "NLP", "SQL", "TensorFlow", "Docker"],
    alreadyLikedJob: true
  },
  {
    id: 2,
    name: "Nguyễn Văn An",
    avatar: "NA",
    university: "ĐH Bách Khoa TP.HCM",
    expectedSalary: "$35tr-50tr VND",
    salaryNumeric: 42,
    experience: "3 năm",
    skills: ["Python", "TensorFlow", "SQL", "Machine Learning"],
    alreadyLikedJob: true
  },
  {
    id: 3,
    name: "Lê Hoàng Dũng",
    avatar: "LD",
    university: "ĐH Công nghệ Thông tin",
    expectedSalary: "$40tr-55tr VND",
    salaryNumeric: 47,
    experience: "4 năm",
    skills: ["Python", "SQL", "Spark", "Machine Learning", "Deep Learning"],
    alreadyLikedJob: true
  },
  {
    id: 4,
    name: "Trần Thị Bích",
    avatar: "TB",
    university: "ĐH Khoa học Tự nhiên",
    expectedSalary: "$30tr-45tr VND",
    salaryNumeric: 37,
    experience: "2 năm",
    skills: ["Python", "R", "Statistics", "Data Visualization"],
    alreadyLikedJob: false
  },
  {
    id: 5,
    name: "Phạm Minh Châu",
    avatar: "MC",
    university: "ĐH FPT",
    expectedSalary: "$25tr-35tr VND",
    salaryNumeric: 30,
    experience: "1 năm",
    skills: ["JavaScript", "React", "Node.js", "MongoDB"],
    alreadyLikedJob: false
  },
  {
    id: 6,
    name: "Đặng Quỳnh Anh",
    avatar: "QA",
    university: "ĐH Ngoại thương",
    expectedSalary: "$28tr-38tr VND",
    salaryNumeric: 33,
    experience: "2 năm",
    skills: ["Python", "Statistics", "Excel", "Power BI"],
    alreadyLikedJob: true
  },
  {
    id: 7,
    name: "Võ Đức Thắng",
    avatar: "VT",
    university: "ĐH Bách Khoa Hà Nội",
    expectedSalary: "$30tr-40tr VND",
    salaryNumeric: 35,
    experience: "2 năm",
    skills: ["Java", "Spring Boot", "SQL", "Kubernetes"],
    alreadyLikedJob: false
  },
  {
    id: 8,
    name: "Bùi Thanh Tùng",
    avatar: "BT",
    university: "ĐH Sư phạm Kỹ thuật",
    expectedSalary: "$20tr-30tr VND",
    salaryNumeric: 25,
    experience: "Fresher",
    skills: ["C++", "Algorithms", "Data Structures", "Python"],
    alreadyLikedJob: false
  },
  {
    id: 9,
    name: "Ngô Minh Khôi",
    avatar: "MK",
    university: "ĐH Quốc tế (ĐHQG)",
    expectedSalary: "$38tr-52tr VND",
    salaryNumeric: 45,
    experience: "3 năm",
    skills: ["Python", "SQL", "Machine Learning", "Pandas", "Tableau"],
    alreadyLikedJob: true
  },
  {
    id: 10,
    name: "Lý Thị Hương",
    avatar: "LH",
    university: "ĐH Cần Thơ",
    expectedSalary: "$22tr-32tr VND",
    salaryNumeric: 27,
    experience: "1 năm",
    skills: ["Python", "SQL", "Excel", "Statistics"],
    alreadyLikedJob: false
  },
  {
    id: 11,
    name: "Trịnh Đức Anh",
    avatar: "DA",
    university: "ĐH Bách Khoa Đà Nẵng",
    expectedSalary: "$42tr-58tr VND",
    salaryNumeric: 50,
    experience: "4 năm",
    skills: ["Python", "TensorFlow", "Machine Learning", "Computer Vision", "OpenCV"],
    alreadyLikedJob: true
  },
  {
    id: 12,
    name: "Huỳnh Ngọc Trâm",
    avatar: "NT",
    university: "ĐH RMIT",
    expectedSalary: "$50tr-70tr VND",
    salaryNumeric: 60,
    experience: "5 năm",
    skills: ["Python", "SQL", "Machine Learning", "TensorFlow", "Keras", "MLOps"],
    alreadyLikedJob: true
  },
  {
    id: 13,
    name: "Phan Văn Hậu",
    avatar: "VH",
    university: "ĐH Tôn Đức Thắng",
    expectedSalary: "$26tr-36tr VND",
    salaryNumeric: 31,
    experience: "2 năm",
    skills: ["Python", "Django", "PostgreSQL", "REST API"],
    alreadyLikedJob: false
  },
  {
    id: 14,
    name: "Mai Anh Thư",
    avatar: "AT",
    university: "ĐH Kinh tế TP.HCM",
    expectedSalary: "$32tr-45tr VND",
    salaryNumeric: 38,
    experience: "3 năm",
    skills: ["Python", "Statistics", "SQL", "R", "Machine Learning"],
    alreadyLikedJob: true
  },
  {
    id: 15,
    name: "Cao Hữu Nghĩa",
    avatar: "HN",
    university: "ĐH Công nghệ (ĐHQG HN)",
    expectedSalary: "$35tr-48tr VND",
    salaryNumeric: 41,
    experience: "3 năm",
    skills: ["Python", "Deep Learning", "TensorFlow", "NLP", "SQL"],
    alreadyLikedJob: false
  }
];

/**
 * Employer profiles — HashMap for O(1) lookup by ID.
 */
export const EMPLOYERS = {
  "emp_001": {
    id: "emp_001",
    companyName: "TechNova Solutions",
    industry: "SaaS",
    initials: "TN",
    hrName: "Trần Minh Tú"
  }
};

/**
 * Gradient palette for candidate card headers.
 */
export const CARD_GRADIENTS = [
  "from-violet-600 via-purple-500 to-fuchsia-400",
  "from-primary-600 via-primary-500 to-blue-400",
  "from-emerald-600 via-teal-500 to-cyan-400",
  "from-orange-500 via-amber-500 to-yellow-400",
  "from-rose-600 via-pink-500 to-red-400",
  "from-blue-700 via-indigo-500 to-sky-400",
  "from-lime-600 via-green-500 to-emerald-400",
  "from-cyan-600 via-sky-500 to-blue-400"
];
