import type { SyllabusOutcome, DayColorTheme } from '../types/syllabus';

export interface TemplateDay {
  day_number: number;
  title: string;
  subtitle: string;
  color_theme: DayColorTheme;
  duration_hours: number;
  learning_objectives: string[];
  key_content: string[];
  activities: {
    activity_number: number;
    title: string;
    duration_minutes: number;
    description: string;
    materials: string[];
    outcome: string;
    workbook_sections: { number: number; title: string; placeholder: string }[];
  }[];
}

export const FIVE_DAY_SPRINT_OUTCOMES: SyllabusOutcome[] = [
  { number: '01', title: 'Validated AI Problem & Solution', description: 'A clearly defined problem statement and validated AI solution approach.' },
  { number: '02', title: 'Tested AI Prototype', description: 'A working, user-tested prototype demonstrating your AI product concept.' },
  { number: '03', title: 'Prompt & System Logic', description: 'Refined prompts and AI interaction flows ready for development.' },
  { number: '04', title: 'User Insights', description: 'Real feedback and usability data from live user testing sessions.' },
  { number: '05', title: '90-Day Execution Roadmap', description: 'A clear action plan with milestones to take your AI product to launch.' },
];

export const FIVE_DAY_SPRINT_TEMPLATE: {
  name: string;
  subtitle: string;
  description: string;
  badge_label: string;
  outcomes: SyllabusOutcome[];
  days: TemplateDay[];
} = {
  name: '5-Day AI Venture Sprint',
  subtitle: 'AI Design Sprint Curriculum',
  description: 'An intensive 5-day journey from problem discovery to launch-ready AI product. Each day builds on the previous with hands-on exercises, real deliverables, and interactive workbook canvases.',
  badge_label: '5-DAY SPRINT',
  outcomes: FIVE_DAY_SPRINT_OUTCOMES,
  days: [
    {
      day_number: 1,
      title: 'Problem & AI Opportunity',
      subtitle: 'Frame the challenge and identify high-leverage AI use cases',
      color_theme: 'blue',
      duration_hours: 6.5,
      learning_objectives: [
        'Define a clear, testable problem statement using the Problem Canvas framework.',
        'Map complete user journeys and identify key pain points with AI opportunity zones.',
        'Score and prioritize AI opportunities using the Impact-Feasibility matrix.',
        'Align team on the primary AI use case to pursue during the sprint.',
      ],
      key_content: [
        'Problem framing techniques (5 Whys, Problem Canvas)',
        'User journey mapping with pain point identification',
        'AI opportunity assessment framework',
        'High-leverage use case identification and scoring',
        'Stakeholder alignment exercises',
      ],
      activities: [
        {
          activity_number: 1,
          title: 'Welcome & Sprint Overview',
          duration_minutes: 30,
          description: 'Set the stage for the 5-day sprint. Introduce the team, explain the sprint structure, and align on goals and expectations.',
          materials: ['Sprint agenda', 'Team introductions template', 'Sprint rules poster'],
          outcome: 'Team aligned on sprint goals, rules, and expectations',
          workbook_sections: [
            { number: 1, title: 'Our Sprint Goal', placeholder: 'What is the one thing we want to achieve by Day 5?' },
            { number: 2, title: 'Team Members & Roles', placeholder: 'List each team member and their primary role in the sprint...' },
            { number: 3, title: 'Sprint Rules We Agree On', placeholder: 'e.g. No HiPPO, embrace uncertainty, ship > perfect...' },
            { number: 4, title: 'Success Looks Like...', placeholder: 'How will we know if we succeeded by Day 5?' },
          ],
        },
        {
          activity_number: 2,
          title: 'Problem Framing Workshop',
          duration_minutes: 120,
          description: 'Define the core problem using structured frameworks. Use the 5 Whys technique to get to root causes, then frame the problem using the Problem Canvas.',
          materials: ['Problem Canvas (A1 poster)', '5 Whys worksheet', 'Stakeholder map template', 'Sticky notes', 'Markers'],
          outcome: 'Clear problem statement with defined success criteria and stakeholder map',
          workbook_sections: [
            { number: 1, title: 'Problem Statement', placeholder: 'Write your core problem statement in one sentence...' },
            { number: 2, title: '5 Whys Analysis', placeholder: 'Document your 5 Whys chain to root cause...' },
            { number: 3, title: 'Who Is Affected?', placeholder: 'List stakeholders and how they experience this problem...' },
          ],
        },
        {
          activity_number: 3,
          title: 'User Mapping Session',
          duration_minutes: 120,
          description: 'Map comprehensive user journeys and identify key pain points and opportunities. Create detailed personas and journey maps that highlight where AI could add the most value.',
          materials: ['User journey template (A0 poster)', 'Persona cards', 'Pain point cards (red)', 'Opportunity cards (green)', 'Emotion curve template'],
          outcome: 'Detailed user journey with AI opportunity zones marked and prioritized',
          workbook_sections: [
            { number: 1, title: 'Primary User Persona', placeholder: 'Describe your primary user: demographics, goals, frustrations...' },
            { number: 2, title: 'Journey Pain Points', placeholder: 'List the top 5 pain points in the user journey...' },
            { number: 3, title: 'AI Opportunity Zones', placeholder: 'Where could AI add the most value in this journey?' },
          ],
        },
        {
          activity_number: 4,
          title: 'AI Opportunity Scoring',
          duration_minutes: 90,
          description: 'Evaluate and prioritize AI use cases based on impact and feasibility. Use structured scoring to select the top opportunity for the sprint.',
          materials: ['AI opportunity matrix (Impact vs Feasibility)', 'Scoring rubric', 'Voting dots', 'Opportunity cards from earlier session'],
          outcome: 'Prioritized list of AI opportunities with clear rationale for top choice',
          workbook_sections: [
            { number: 1, title: 'Top AI Opportunities', placeholder: 'List 3-5 AI use cases you identified...' },
            { number: 2, title: 'Impact vs Feasibility Scores', placeholder: 'Score each opportunity on impact (1-10) and feasibility (1-10)...' },
            { number: 3, title: 'Selected Primary Opportunity', placeholder: 'Which AI use case will you pursue? Why?' },
          ],
        },
        {
          activity_number: 5,
          title: 'Day 1 Wrap-up & Preview',
          duration_minutes: 30,
          description: 'Synthesize the day\'s work, ensure team alignment on the chosen opportunity, and preview Day 2\'s agenda.',
          materials: ['Summary template', 'Day 2 preview slides'],
          outcome: 'Team aligned on AI opportunity with clear documentation',
          workbook_sections: [
            { number: 1, title: 'Day 1 Key Takeaways', placeholder: 'What are the 3 most important insights from today?' },
            { number: 2, title: 'Open Questions for Day 2', placeholder: 'What do we still need to figure out?' },
          ],
        },
      ],
    },
    {
      day_number: 2,
      title: 'Ideation & AI System Design',
      subtitle: 'Generate solutions and design the AI architecture',
      color_theme: 'purple',
      duration_hours: 6.5,
      learning_objectives: [
        'Generate multiple solution concepts through structured ideation.',
        'Design the AI system architecture and data flow.',
        'Define the core AI capabilities and interaction model.',
      ],
      key_content: [
        'Brainstorming and ideation techniques',
        'AI system architecture patterns',
        'Data requirements and model selection',
        'User interaction design for AI products',
      ],
      activities: [
        {
          activity_number: 1,
          title: 'Solution Brainstorming',
          duration_minutes: 90,
          description: 'Generate multiple solution concepts using structured ideation techniques. Focus on AI-native approaches.',
          materials: ['Ideation canvas', 'Crazy 8s template', 'Solution cards'],
          outcome: '3-5 viable solution concepts documented',
          workbook_sections: [
            { number: 1, title: 'Solution Concepts', placeholder: 'Describe your top 3 solution ideas...' },
            { number: 2, title: 'Why AI?', placeholder: 'Why does each solution need AI vs traditional software?' },
          ],
        },
        {
          activity_number: 2,
          title: 'AI System Architecture',
          duration_minutes: 120,
          description: 'Design the technical architecture for your AI product including data flow, model selection, and integration points.',
          materials: ['Architecture diagram template', 'Tech stack cards', 'Data flow canvas'],
          outcome: 'Documented AI system architecture with data flow diagram',
          workbook_sections: [
            { number: 1, title: 'System Components', placeholder: 'List the main components of your AI system...' },
            { number: 2, title: 'Data Requirements', placeholder: 'What data does your AI need? Where does it come from?' },
            { number: 3, title: 'Model Selection', placeholder: 'Which AI models/approaches will you use and why?' },
          ],
        },
        {
          activity_number: 3,
          title: 'Solution Selection & Refinement',
          duration_minutes: 90,
          description: 'Evaluate solution concepts against criteria and select the best approach for prototyping.',
          materials: ['Decision matrix', 'Evaluation criteria sheet'],
          outcome: 'Selected solution with refinement plan',
          workbook_sections: [
            { number: 1, title: 'Selected Solution', placeholder: 'Describe your chosen solution in detail...' },
            { number: 2, title: 'Key Assumptions', placeholder: 'What assumptions are you making about this solution?' },
          ],
        },
      ],
    },
    {
      day_number: 3,
      title: 'Prototype & Prompt Engineering',
      subtitle: 'Build a functional AI prototype with effective prompts',
      color_theme: 'green',
      duration_hours: 6.5,
      learning_objectives: [
        'Build a working AI prototype using no-code/low-code tools.',
        'Develop and refine effective prompts for your use case.',
        'Test core AI interactions with real inputs.',
      ],
      key_content: [
        'Rapid prototyping with AI tools',
        'Prompt engineering best practices',
        'Testing and iteration methodology',
        'Demo preparation techniques',
      ],
      activities: [
        {
          activity_number: 1,
          title: 'Prototype Build Session',
          duration_minutes: 180,
          description: 'Build a functional prototype of your AI product using available tools and frameworks.',
          materials: ['Prototype checklist', 'Tool access guide', 'Demo script template'],
          outcome: 'Working AI prototype demonstrating core value proposition',
          workbook_sections: [
            { number: 1, title: 'Prototype Description', placeholder: 'What does your prototype do? How does it work?' },
            { number: 2, title: 'Tools Used', placeholder: 'List the tools and technologies you used...' },
            { number: 3, title: 'Demo Script', placeholder: 'Write a 2-minute demo script for your prototype...' },
          ],
        },
        {
          activity_number: 2,
          title: 'Prompt Engineering Lab',
          duration_minutes: 120,
          description: 'Develop, test, and refine the prompts that power your AI product\'s core interactions.',
          materials: ['Prompt template library', 'Testing rubric', 'Iteration log'],
          outcome: 'Refined prompt library with tested variations',
          workbook_sections: [
            { number: 1, title: 'Core Prompts', placeholder: 'Document your main system and user prompts...' },
            { number: 2, title: 'Prompt Test Results', placeholder: 'What worked? What didn\'t? What did you change?' },
          ],
        },
      ],
    },
    {
      day_number: 4,
      title: 'User Testing & Validation',
      subtitle: 'Test with real users and synthesize insights',
      color_theme: 'orange',
      duration_hours: 6.5,
      learning_objectives: [
        'Conduct structured user testing sessions with your prototype.',
        'Synthesize feedback into actionable insights.',
        'Validate or invalidate key assumptions.',
      ],
      key_content: [
        'User testing protocols',
        'Interview and observation techniques',
        'Feedback synthesis methods',
        'Pivot vs persevere decision framework',
      ],
      activities: [
        {
          activity_number: 1,
          title: 'User Testing Sessions',
          duration_minutes: 180,
          description: 'Run structured user testing sessions with your prototype. Observe, interview, and document reactions.',
          materials: ['Testing protocol', 'Observation sheet', 'Consent form template'],
          outcome: 'Completed user tests with documented observations',
          workbook_sections: [
            { number: 1, title: 'Test Participants', placeholder: 'Who did you test with? How many sessions?' },
            { number: 2, title: 'Key Observations', placeholder: 'What did users do, say, and struggle with?' },
            { number: 3, title: 'Surprising Insights', placeholder: 'What surprised you during testing?' },
          ],
        },
        {
          activity_number: 2,
          title: 'Insights Synthesis',
          duration_minutes: 90,
          description: 'Synthesize all user feedback into themes, insights, and recommended next steps.',
          materials: ['Affinity mapping template', 'Insight cards', 'Action priority matrix'],
          outcome: 'Prioritized insights with recommended product changes',
          workbook_sections: [
            { number: 1, title: 'Top Insights', placeholder: 'List your top 5 insights from user testing...' },
            { number: 2, title: 'Validated Assumptions', placeholder: 'Which assumptions were confirmed?' },
            { number: 3, title: 'Invalidated Assumptions', placeholder: 'Which assumptions were wrong? What will you change?' },
          ],
        },
      ],
    },
    {
      day_number: 5,
      title: 'Pitch & Launch Roadmap',
      subtitle: 'Present your AI product and plan the next 90 days',
      color_theme: 'red',
      duration_hours: 6.5,
      learning_objectives: [
        'Craft a compelling pitch for your AI product.',
        'Build a 90-day execution roadmap.',
        'Present to peers and receive feedback.',
      ],
      key_content: [
        'Pitch deck structure for AI products',
        '90-day roadmap planning',
        'Go-to-market basics',
        'Feedback incorporation techniques',
      ],
      activities: [
        {
          activity_number: 1,
          title: 'Pitch Preparation',
          duration_minutes: 120,
          description: 'Prepare your final pitch deck and demo incorporating all sprint learnings.',
          materials: ['Pitch deck template', 'Demo checklist', 'Timing guide'],
          outcome: 'Complete pitch deck and polished demo ready for presentation',
          workbook_sections: [
            { number: 1, title: 'Problem (1 slide)', placeholder: 'Summarize the problem you\'re solving...' },
            { number: 2, title: 'Solution (1 slide)', placeholder: 'Describe your AI solution...' },
            { number: 3, title: 'Traction & Validation', placeholder: 'What evidence do you have that this works?' },
            { number: 4, title: 'The Ask', placeholder: 'What do you need to move forward?' },
          ],
        },
        {
          activity_number: 2,
          title: '90-Day Roadmap',
          duration_minutes: 90,
          description: 'Create a detailed 90-day execution plan with milestones, metrics, and resource needs.',
          materials: ['Roadmap template', 'Milestone tracker', 'Resource planning sheet'],
          outcome: '90-day execution roadmap with clear milestones',
          workbook_sections: [
            { number: 1, title: 'Month 1 Milestones', placeholder: 'What will you achieve in the first 30 days?' },
            { number: 2, title: 'Month 2 Milestones', placeholder: 'What will you achieve in days 31-60?' },
            { number: 3, title: 'Month 3 Milestones', placeholder: 'What will you achieve in days 61-90?' },
          ],
        },
        {
          activity_number: 3,
          title: 'Final Presentations',
          duration_minutes: 120,
          description: 'Present your AI product pitch to the cohort. Receive feedback and celebrate sprint completion.',
          materials: ['Presentation timer', 'Feedback forms', 'Certificate template'],
          outcome: 'Completed pitch with peer feedback incorporated',
          workbook_sections: [
            { number: 1, title: 'Feedback Received', placeholder: 'What feedback did you receive on your pitch?' },
            { number: 2, title: 'Next Steps', placeholder: 'What are your immediate next steps after the sprint?' },
          ],
        },
      ],
    },
  ],
};
