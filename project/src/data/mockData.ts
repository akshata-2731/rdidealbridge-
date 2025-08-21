import { Project } from '../types';

export const mockProjects: Project[] = [
  {
    id: '1',
    title: 'AI-Powered Healthcare Assistant',
    industry: 'Healthcare',
    description: 'An intelligent healthcare assistant that uses machine learning to provide preliminary health assessments and connect patients with appropriate medical professionals. The platform integrates with wearable devices and provides 24/7 health monitoring.',
    shortDescription: 'AI-driven healthcare assistant for preliminary health assessments and 24/7 monitoring.',
    mvpStatus: 'prototype',
    fundingAsk: 2500000,
    stage: 'prototype',
    entrepreneurId: '1',
    entrepreneurName: 'Dr. Rajesh Kumar',
    createdDate: '2024-01-15',
    lastUpdated: '2024-01-20',
    tags: ['AI', 'Healthcare', 'Machine Learning', 'Telemedicine'],
    marketAnalysis: 'The global AI in healthcare market is projected to reach $45 billion by 2026.',
    financialProjections: 'Expected to reach break-even by year 2 with projected revenue of $5M in year 3.',
    teamSize: 8,
    evaluationScore: 85
  },
  {
    id: '2',
    title: 'Smart Agriculture IoT Platform',
    industry: 'Agriculture',
    description: 'IoT-based precision farming solution that helps farmers optimize crop yield through real-time soil monitoring, weather prediction, and automated irrigation systems. Includes mobile app for remote monitoring.',
    shortDescription: 'IoT solution for precision farming with automated irrigation and crop monitoring.',
    mvpStatus: 'beta',
    fundingAsk: 1800000,
    stage: 'mvp',
    entrepreneurId: '2',
    entrepreneurName: 'Priya Sharma',
    createdDate: '2024-02-01',
    lastUpdated: '2024-02-15',
    tags: ['IoT', 'Agriculture', 'Sensors', 'Sustainability'],
    marketAnalysis: 'Smart agriculture market expected to grow at 12.8% CAGR reaching $22 billion by 2025.',
    financialProjections: 'Conservative estimate of $2M revenue by year 2 with 40% gross margins.',
    teamSize: 6,
    evaluationScore: 78
  },
  {
    id: '3',
    title: 'EdTech AR Learning Platform',
    industry: 'Education',
    description: 'Augmented Reality platform that makes learning interactive and engaging for K-12 students. Features 3D visualizations of complex concepts in science, mathematics, and history with gamified learning experiences.',
    shortDescription: 'AR-powered educational platform for immersive K-12 learning experiences.',
    mvpStatus: 'concept',
    fundingAsk: 3200000,
    stage: 'idea',
    entrepreneurId: '3',
    entrepreneurName: 'Arjun Patel',
    createdDate: '2024-01-28',
    lastUpdated: '2024-02-10',
    tags: ['EdTech', 'AR', 'K-12', 'Gamification'],
    marketAnalysis: 'Global AR in education market projected to reach $5.3 billion by 2025.',
    financialProjections: 'B2B2C model targeting 1000+ schools in first 3 years.',
    teamSize: 4,
    evaluationScore: 72
  },
  {
    id: '4',
    title: 'Sustainable Packaging Solutions',
    industry: 'Environment',
    description: 'Biodegradable packaging materials made from agricultural waste. Our innovative process converts rice husks and wheat straw into durable, eco-friendly packaging that decomposes within 90 days.',
    shortDescription: 'Biodegradable packaging from agricultural waste, decomposing in 90 days.',
    mvpStatus: 'launched',
    fundingAsk: 5000000,
    stage: 'growth',
    entrepreneurId: '4',
    entrepreneurName: 'Meera Gupta',
    createdDate: '2024-01-05',
    lastUpdated: '2024-02-12',
    tags: ['Sustainability', 'Environment', 'Manufacturing', 'B2B'],
    marketAnalysis: 'Sustainable packaging market growing at 7.7% CAGR, reaching $440 billion by 2025.',
    financialProjections: 'Already generating $500K monthly revenue, seeking growth capital.',
    teamSize: 12,
    evaluationScore: 91
  },
  {
    id: '5',
    title: 'Fintech Micro-Investment App',
    industry: 'Fintech',
    description: 'Mobile-first investment platform enabling users to invest spare change from daily transactions into diversified portfolios. Features automated round-up investments and AI-driven portfolio optimization.',
    shortDescription: 'Spare change investment app with AI-driven portfolio optimization.',
    mvpStatus: 'beta',
    fundingAsk: 4500000,
    stage: 'mvp',
    entrepreneurId: '5',
    entrepreneurName: 'Vikram Singh',
    createdDate: '2024-02-03',
    lastUpdated: '2024-02-18',
    tags: ['Fintech', 'Mobile', 'AI', 'Investment'],
    marketAnalysis: 'Micro-investment market in India expected to grow 25% annually.',
    financialProjections: 'Targeting 100K users by year 1 with subscription model.',
    teamSize: 7,
    evaluationScore: 83
  },
  {
    id: '6',
    title: 'Clean Energy Storage System',
    industry: 'Energy',
    description: 'Next-generation battery technology using proprietary materials to store renewable energy more efficiently. Our system provides 40% longer storage capacity compared to traditional lithium-ion batteries.',
    shortDescription: 'Advanced battery technology for efficient renewable energy storage.',
    mvpStatus: 'prototype',
    fundingAsk: 8000000,
    stage: 'prototype',
    entrepreneurId: '6',
    entrepreneurName: 'Dr. Amit Verma',
    createdDate: '2024-01-12',
    lastUpdated: '2024-02-08',
    tags: ['CleanTech', 'Energy', 'Battery', 'Innovation'],
    marketAnalysis: 'Energy storage market projected to reach $120 billion by 2026.',
    financialProjections: 'Seeking Series A for manufacturing scale-up and pilot deployments.',
    teamSize: 15,
    evaluationScore: 88
  }
];

export const industries = [
  'All Industries',
  'Technology',
  'Healthcare',
  'Education',
  'Fintech',
  'Agriculture',
  'Environment',
  'Energy',
  'Manufacturing',
  'Retail'
];

export const stages = [
  'All Stages',
  'idea',
  'prototype',
  'mvp',
  'growth'
];

export const mvpStatuses = [
  'All Statuses',
  'concept',
  'prototype',
  'beta',
  'launched'
];