'use strict';

/**
 * Initial catalog seed for Mohd Saqib's Udemy-style course platform.
 *
 * NOTE: Paid lecture videoUrl values should be configured in Admin Studio
 * (courses/admin.html) or directly in MongoDB (`lms_courses`). Public API
 * responses ALWAYS strip videoUrl & resources from non-preview lectures.
 */

const SEED_COURSES = [
  {
    id: 'generative-ai-agentic-ai-rag',
    slug: 'generative-ai-agentic-ai-rag',
    title: 'Complete Generative AI, Agentic AI & RAG Bootcamp',
    shortTitle: 'GenAI, Agentic AI & RAG Bootcamp',
    subtitle: 'Master LLMs, Prompt Engineering, Vector Databases, RAG Pipelines, Tool Calling, and Multi-Agent Systems with real production apps.',
    description: 'A complete practical bootcamp covering Generative AI, Large Language Models, RAG, Agentic AI, AI automation and modern LLM applications.',
    fullDescription:
      'Build production-grade Generative AI and Agentic AI systems from first principles.\n\n' +
      'This hands-on bootcamp takes you from LLM fundamentals and structured prompt engineering to building full Retrieval-Augmented Generation (RAG) pipelines, semantic vector search, autonomous AI agents with tool calling, multi-agent orchestration, evaluation, and deployment.\n\n' +
      'Every section pairs crisp conceptual explanations with practical projects you can showcase in your portfolio. You also get lifetime access, future lecture updates, downloadable starter templates, and a certificate of completion.',
    category: 'Generative AI',
    level: 'Beginner to Advanced',
    language: 'English',
    lectures: 160,
    duration: '30+ Hours',
    price: 999,
    originalPrice: 2999,
    currency: 'INR',
    isFree: false,
    featured: true,
    bestseller: true,
    status: 'Published',
    rating: 4.9,
    reviewCount: 412,
    enrollmentCount: 2480,
    thumbnail: '../images/course-genai.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
    tags: ['Generative AI', 'LLMs', 'RAG', 'Agentic AI', 'AI Agents', 'Automation', 'Vector DB'],
    learningOutcomes: [
      'Architect end-to-end Generative AI & LLM applications from scratch',
      'Build accurate Retrieval-Augmented Generation (RAG) systems with vector search',
      'Design autonomous AI agents with tool calling, memory, and planning loops',
      'Apply advanced prompt engineering, structured JSON outputs, and guardrails',
      'Evaluate latency, hallucinations, grounding quality, and inference costs',
      'Deploy production AI backends and full-stack portfolio projects'
    ],
    requirements: [
      'Basic Python familiarity is helpful (we include a fast refresher)',
      'A computer with internet access and curiosity to build real AI apps',
      'No prior Machine Learning or Deep Learning degree required'
    ],
    updatedAtLabel: 'December 2026',
    curriculum: [
      {
        id: 'sec-genai-1',
        title: 'Foundations of Generative AI & Modern LLMs',
        lectures: [
          {
            id: 'lec-genai-1-1',
            title: 'Course Trailer & Full AI Roadmap',
            duration: '08:40',
            type: 'video',
            isPreview: true,
            videoUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
            summary: 'Overview of the entire bootcamp, real projects you will build, and how to get the most out of this course.',
            resources: [
              { title: 'Bootcamp Roadmap PDF', url: 'https://mohd-saqib-portfolio.vercel.app/blog/llm-automation.html' }
            ]
          },
          {
            id: 'lec-genai-1-2',
            title: 'How Transformers, Tokens & Attention Actually Work',
            duration: '18:25',
            type: 'video',
            isPreview: true,
            videoUrl: 'https://www.youtube.com/watch?v=wjZofJX0v4M',
            summary: 'Visual intuition behind tokens, embeddings, self-attention, and context windows.',
            resources: []
          },
          {
            id: 'lec-genai-1-3',
            title: 'Temperature, Top-P, System Prompts & Structured Outputs',
            duration: '15:10',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Controlling reliability and deterministic JSON schemas for production APIs.',
            resources: [
              { title: 'Prompt Templates Pack', url: '' }
            ]
          }
        ]
      },
      {
        id: 'sec-genai-2',
        title: 'Embeddings, Vector Databases & Production RAG',
        lectures: [
          {
            id: 'lec-genai-2-1',
            title: 'Chunking Strategies & Semantic Embeddings Deep Dive',
            duration: '22:15',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Recursive splitting, overlap trade-offs, and cosine similarity retrieval.',
            resources: []
          },
          {
            id: 'lec-genai-2-2',
            title: 'Building a Citation-Grounded Document Q&A Engine',
            duration: '31:40',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'End-to-end RAG ingestion, hybrid search, reranking, and source citations.',
            resources: []
          },
          {
            id: 'lec-genai-2-3',
            title: 'Evaluating RAG Accuracy & Preventing Hallucinations',
            duration: '19:50',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Automated faithfulness checks, recall metrics, and debugging bad retrievals.',
            resources: []
          }
        ]
      },
      {
        id: 'sec-genai-3',
        title: 'Agentic AI, Tool Calling & Multi-Agent Workflows',
        lectures: [
          {
            id: 'lec-genai-3-1',
            title: 'ReAct Loop, Function Calling & Safe Tool Execution',
            duration: '26:05',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Wiring LLM reasoning to real REST APIs, databases, and code execution tools.',
            resources: []
          },
          {
            id: 'lec-genai-3-2',
            title: 'Orchestrating Multi-Agent Research & Coding Teams',
            duration: '34:20',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Supervisor/worker patterns, state persistence, human-in-the-loop approvals.',
            resources: []
          },
          {
            id: 'lec-genai-3-3',
            title: 'Capstone Deployment: Shipping Your AI Agent to Production',
            duration: '28:15',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Streaming UX, rate limiting, secret hygiene, monitoring, and Vercel/Cloud deployment.',
            resources: []
          }
        ]
      }
    ]
  },
  {
    id: 'mysql-sql-crash-course',
    slug: 'mysql-sql-crash-course',
    title: 'SQL & MySQL Crash Course for Beginners',
    shortTitle: 'SQL & MySQL Crash Course',
    subtitle: 'Free hands-on guide to relational databases, SELECT queries, JOINs, aggregations, indexing, and real interview problems.',
    description: 'Start free! Master SQL queries, joins, subqueries, database design, and MySQL essentials through practical examples.',
    fullDescription:
      'A completely free, practical introduction to SQL and MySQL designed for students, aspiring data analysts, and backend developers.\n\n' +
      'You will write real queries from the very first module—filtering rows, aggregating metrics, connecting tables with INNER/LEFT/RIGHT JOINs, writing subqueries and window functions, and designing clean normalized schemas.\n\n' +
      'Sign in with Google or email to enroll for ₹0, track your progress across every lesson, save personal notes, and earn a verified certificate of completion.',
    category: 'SQL & Databases',
    level: 'Beginner',
    language: 'English',
    lectures: 24,
    duration: '3+ Hours',
    price: 0,
    originalPrice: 799,
    currency: 'INR',
    isFree: true,
    featured: true,
    bestseller: false,
    status: 'Published',
    rating: 4.8,
    reviewCount: 286,
    enrollmentCount: 1520,
    thumbnail: '../images/course-mysql.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
    tags: ['SQL', 'MySQL', 'Databases', 'Free Course', 'Backend', 'Analytics'],
    learningOutcomes: [
      'Write clean SELECT, WHERE, ORDER BY, GROUP BY, and HAVING queries',
      'Master INNER, LEFT, RIGHT, and SELF JOINs across normalized tables',
      'Use subqueries, CTEs, and common aggregate functions confidently',
      'Design relational schemas with primary keys, foreign keys, and indexes',
      'Solve real SQL interview questions for data and software engineering roles'
    ],
    requirements: [
      'Zero prior database or programming experience required',
      'A computer with internet access'
    ],
    updatedAtLabel: 'December 2026',
    curriculum: [
      {
        id: 'sec-sql-1',
        title: 'Relational Databases & Your First Queries',
        lectures: [
          {
            id: 'lec-sql-1-1',
            title: 'Welcome & SQL Course Overview',
            duration: '06:15',
            type: 'video',
            isPreview: true,
            videoUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
            summary: 'Why SQL powers nearly every backend and analytics system, and how to practice alongside the course.',
            resources: [
              { title: 'SQL Cheat Sheet & Notes', url: 'https://mohd-saqib-portfolio.vercel.app/blog/data-science-resources.html' }
            ]
          },
          {
            id: 'lec-sql-1-2',
            title: 'SELECT, Filtering with WHERE & Sorting Results',
            duration: '14:30',
            type: 'video',
            isPreview: true,
            videoUrl: 'https://www.youtube.com/watch?v=7S_tz1z_5bA',
            summary: 'Hands-on querying with comparisons, LIKE patterns, BETWEEN, IN, and ORDER BY.',
            resources: []
          }
        ]
      },
      {
        id: 'sec-sql-2',
        title: 'Joins, Aggregations & Schema Design',
        lectures: [
          {
            id: 'lec-sql-2-1',
            title: 'GROUP BY, HAVING & Business Metric Aggregations',
            duration: '16:20',
            type: 'video',
            isPreview: false,
            videoUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
            summary: 'Computing revenue, counts, averages, and cohorts directly in SQL.',
            resources: []
          },
          {
            id: 'lec-sql-2-2',
            title: 'Mastering INNER JOIN, LEFT JOIN & Multi-Table Queries',
            duration: '19:45',
            type: 'video',
            isPreview: false,
            videoUrl: 'https://www.youtube.com/watch?v=7S_tz1z_5bA',
            summary: 'Combining orders, customers, and products cleanly without duplicate row bugs.',
            resources: []
          },
          {
            id: 'lec-sql-2-3',
            title: 'Indexes, Constraints & Interview Practice Walkthrough',
            duration: '18:10',
            type: 'video',
            isPreview: false,
            videoUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
            summary: 'Performance tips and step-by-step walkthroughs of top SQL interview queries.',
            resources: []
          }
        ]
      }
    ]
  },
  {
    id: 'python-absolute-beginners',
    slug: 'python-absolute-beginners',
    title: 'Python for Absolute Beginners',
    shortTitle: 'Python for Absolute Beginners',
    subtitle: 'Go from zero coding experience to writing clean, confident Python programs, functions, and mini-projects.',
    description: 'Learn Python from the ground up with beginner-friendly explanations, examples and hands-on programming.',
    fullDescription:
      'Designed specifically for total beginners, this course breaks Python down into bite-sized, crystal-clear lessons.\n\n' +
      'You will master variables, conditionals, loops, lists, dictionaries, functions, file handling, and error handling—then apply everything to practical mini-projects that cement your confidence.',
    category: 'Python',
    level: 'Beginner',
    language: 'English',
    lectures: 30,
    duration: '2+ Hours',
    price: 299,
    originalPrice: 999,
    currency: 'INR',
    isFree: false,
    featured: false,
    bestseller: false,
    status: 'Published',
    rating: 4.8,
    reviewCount: 164,
    enrollmentCount: 640,
    thumbnail: '../images/course-python.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=kqtD5dpn9C8',
    tags: ['Python', 'Programming', 'Beginner', 'Coding'],
    learningOutcomes: [
      'Write clean Python code using variables, types, and operators',
      'Control program flow with if/else statements and for/while loops',
      'Organize logic using reusable functions, lists, tuples, and dictionaries',
      'Handle user input, files, and runtime exceptions cleanly',
      'Build real beginner-friendly automation and CLI mini-projects'
    ],
    requirements: [
      'No prior programming experience required',
      'A laptop or desktop with internet access'
    ],
    updatedAtLabel: 'November 2026',
    curriculum: [
      {
        id: 'sec-py-1',
        title: 'Getting Started with Python',
        lectures: [
          {
            id: 'lec-py-1-1',
            title: 'Course Intro & Setting Up Your Python Environment',
            duration: '07:50',
            type: 'video',
            isPreview: true,
            videoUrl: 'https://www.youtube.com/watch?v=kqtD5dpn9C8',
            summary: 'Install Python and VS Code, and run your very first script.',
            resources: []
          },
          {
            id: 'lec-py-1-2',
            title: 'Variables, Data Types & Type Conversion',
            duration: '12:30',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Strings, numbers, booleans, and clean formatting with f-strings.',
            resources: []
          }
        ]
      },
      {
        id: 'sec-py-2',
        title: 'Control Flow, Data Structures & Mini-Projects',
        lectures: [
          {
            id: 'lec-py-2-1',
            title: 'Conditionals, Loops & List Comprehensions',
            duration: '16:40',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Writing expressive, readable iteration and branching logic.',
            resources: []
          },
          {
            id: 'lec-py-2-2',
            title: 'Functions, Dictionaries & Building a Expense Tracker',
            duration: '21:15',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Combine everything into a complete working command-line app.',
            resources: []
          }
        ]
      }
    ]
  },
  {
    id: 'machine-learning-beginners',
    slug: 'machine-learning-beginners',
    title: 'Complete Machine Learning for Absolute Beginners',
    shortTitle: 'Machine Learning for Beginners',
    subtitle: 'Understand regression, classification, clustering, feature engineering, and model evaluation with hands-on Scikit-Learn.',
    description: 'A beginner-friendly introduction to machine learning concepts, algorithms, data preparation and practical implementation.',
    fullDescription:
      'Demystify Machine Learning with intuitive explanations and real Python code.\n\n' +
      'You will explore supervised vs. unsupervised learning, train/test splits, feature scaling, linear and logistic regression, decision trees, random forests, clustering, and evaluation metrics like precision, recall, F1, and ROC-AUC.',
    category: 'Machine Learning',
    level: 'Beginner',
    language: 'English',
    lectures: 40,
    duration: '5+ Hours',
    price: 499,
    originalPrice: 1499,
    currency: 'INR',
    isFree: false,
    featured: false,
    bestseller: true,
    status: 'Published',
    rating: 4.9,
    reviewCount: 198,
    enrollmentCount: 829,
    thumbnail: '../images/course-ml.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
    tags: ['Machine Learning', 'Python', 'Scikit-Learn', 'ML Algorithms', 'Data Science'],
    learningOutcomes: [
      'Understand core supervised & unsupervised ML algorithms intuitively',
      'Clean datasets, encode categorical variables, and prevent data leakage',
      'Train and tune regression, classification, and clustering models in Scikit-Learn',
      'Interpret accuracy, precision, recall, F1-score, and confusion matrices',
      'Build portfolio-ready end-to-end machine learning notebooks'
    ],
    requirements: [
      'Basic Python knowledge is recommended',
      'High-school level math intuition is plenty'
    ],
    updatedAtLabel: 'December 2026',
    curriculum: [
      {
        id: 'sec-ml-1',
        title: 'ML Intuition & Data Preparation',
        lectures: [
          {
            id: 'lec-ml-1-1',
            title: 'What Is Machine Learning? Real-World Examples',
            duration: '10:20',
            type: 'video',
            isPreview: true,
            videoUrl: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
            summary: 'How models learn patterns from data and where ML beats traditional code.',
            resources: []
          },
          {
            id: 'lec-ml-1-2',
            title: 'Feature Engineering, Train/Test Splits & Leakage Prevention',
            duration: '18:45',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Preparing reliable datasets using Pandas and Scikit-Learn Pipelines.',
            resources: []
          }
        ]
      },
      {
        id: 'sec-ml-2',
        title: 'Core Algorithms & Evaluation',
        lectures: [
          {
            id: 'lec-ml-2-1',
            title: 'Linear & Logistic Regression Hands-On',
            duration: '24:10',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Predicting prices and binary outcomes with visual diagnostics.',
            resources: []
          },
          {
            id: 'lec-ml-2-2',
            title: 'Decision Trees, Random Forests & Hyperparameter Tuning',
            duration: '27:30',
            type: 'video',
            isPreview: false,
            videoUrl: '',
            summary: 'Cross-validation, overfitting control, and model comparison.',
            resources: []
          }
        ]
      }
    ]
  },
  {
    id: 'python-data-science',
    slug: 'python-data-science',
    title: 'Python for Data Science for Absolute Beginners',
    shortTitle: 'Python for Data Science',
    subtitle: 'Master NumPy, Pandas, data cleaning, exploratory data analysis, and visual storytelling with real datasets.',
    description: 'Learn the foundations of Python for data science with practical programming, data handling and analysis.',
    fullDescription:
      'Turn raw CSVs and messy business tables into compelling insights using Python.\n\n' +
      'This upcoming course walks step-by-step through NumPy arrays, Pandas DataFrames, missing-value handling, groupby analytics, Matplotlib & Seaborn visualizations, and a guided EDA capstone project.',
    category: 'Data Science',
    level: 'Beginner',
    language: 'English',
    lectures: 50,
    duration: '6+ Hours',
    price: 599,
    originalPrice: 1999,
    currency: 'INR',
    isFree: false,
    featured: false,
    bestseller: false,
    status: 'Coming Soon',
    rating: 0,
    reviewCount: 0,
    enrollmentCount: 0,
    thumbnail: '../images/course-data-science.jpg',
    trailerUrl: '',
    tags: ['Python', 'Data Science', 'NumPy', 'Pandas', 'EDA', 'Visualization'],
    learningOutcomes: [
      'Manipulate numerical arrays efficiently with NumPy',
      'Clean, filter, merge, and aggregate real datasets using Pandas',
      'Create publication-ready charts and exploratory dashboards',
      'Deliver a complete end-to-end exploratory data analysis report'
    ],
    requirements: [
      'Basic Python familiarity is helpful',
      'Interest in analyzing real-world data'
    ],
    updatedAtLabel: 'Coming Soon',
    curriculum: [
      {
        id: 'sec-ds-1',
        title: 'NumPy & Pandas Essentials',
        lectures: [
          {
            id: 'lec-ds-1-1',
            title: 'Course Sneak Peek & Dataset Tour',
            duration: '05:45',
            type: 'video',
            isPreview: true,
            videoUrl: '',
            summary: 'Preview of the real datasets and visualizations covered in the course.',
            resources: []
          }
        ]
      }
    ]
  }
];

const SEED_COUPONS = [
  {
    code: 'WELCOME20',
    discountType: 'percent',
    discountValue: 20,
    minAmount: 199,
    maxUses: 500,
    usedCount: 0,
    active: true,
    description: '20% off your first course purchase'
  },
  {
    code: 'SAQIB100',
    discountType: 'flat',
    discountValue: 100,
    minAmount: 299,
    maxUses: 200,
    usedCount: 0,
    active: true,
    description: '₹100 instant launch discount'
  }
];

module.exports = { SEED_COURSES, SEED_COUPONS };
