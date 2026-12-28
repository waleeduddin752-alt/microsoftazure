export interface CourseInfo {
  name: string;
  icon: string;
  description: string;
  duration: string;
  level: string;
}

export const COURSES: CourseInfo[] = [
  {
    name: 'Web Development',
    icon: '💻',
    description:
      'Build modern, responsive websites with HTML, CSS, JavaScript and Angular. Learn by creating real projects from scratch.',
    duration: '6 Months',
    level: 'Beginner to Advanced',
  },
  {
    name: 'Graphic Designing',
    icon: '🎨',
    description:
      'Master Photoshop, Illustrator and branding fundamentals to create stunning visuals, posters and digital assets.',
    duration: '4 Months',
    level: 'Beginner Friendly',
  },
  {
    name: 'Python Programming',
    icon: '🐍',
    description:
      'Learn Python from basics to advanced concepts including automation, data handling and problem solving.',
    duration: '5 Months',
    level: 'Beginner to Advanced',
  },
  {
    name: 'Digital Marketing',
    icon: '📱',
    description:
      'Grow brands with SEO, social media marketing, content strategy and paid advertising campaigns.',
    duration: '3 Months',
    level: 'All Levels',
  },
  {
    name: 'UI/UX Designing',
    icon: '🖌️',
    description:
      'Design user-friendly interfaces and experiences using Figma, wireframing and usability principles.',
    duration: '4 Months',
    level: 'Beginner to Intermediate',
  },
  {
    name: 'Database Management',
    icon: '🗄️',
    description:
      'Understand SQL, database design, normalization and manage data efficiently with real-world queries.',
    duration: '4 Months',
    level: 'Beginner to Advanced',
  },
];
