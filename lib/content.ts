export const departmentUrl =
  "https://www.uncp.edu/academics/colleges-and-schools/college-of-arts-and-sciences/mathematics-and-computer-science/index.html";

// Illustrative content, deliberately separated from verified chapter information.
// Change these records here when the chapter supplies its actual event calendar.
export const events = [
  {
    id: "web-workshop",
    title: "From idea to your first website",
    category: "Workshop",
    date: "2027-01-21T22:30:00Z",
    end: "2027-01-22T00:00:00Z",
    location: "Demo location · Computing lab",
    level: "Beginner friendly",
    description:
      "Turn a blank page into something you can share. Explore HTML, CSS, and JavaScript in a guided, hands-on build session.",
    takeaways: [
      "Structure a page with semantic HTML",
      "Style a responsive layout",
      "Add your first JavaScript interaction",
    ],
    art: "web",
  },
  {
    id: "career-lab",
    title: "Make your next opportunity",
    category: "Career",
    date: "2027-02-04T22:30:00Z",
    end: "2027-02-05T00:00:00Z",
    location: "Demo location · Student collaboration space",
    level: "All experience levels",
    description:
      "Bring a résumé, a project idea, or a question. Practice explaining your work and make a practical plan for your next application.",
    takeaways: [
      "Give and receive résumé feedback",
      "Practice a technical interview conversation",
      "Choose a project for your portfolio",
    ],
    art: "career",
  },
  {
    id: "build-night",
    title: "Good ideas deserve a build night",
    category: "Build night",
    date: "2027-02-18T22:30:00Z",
    end: "2027-02-19T00:30:00Z",
    location: "Demo location · Computing lab",
    level: "Bring your curiosity",
    description:
      "Find a teammate, pick a small problem, and make progress. Bring your own project or try a friendly coding challenge with the group.",
    takeaways: [
      "Meet a potential project collaborator",
      "Break a problem into achievable steps",
      "Share a working demo or what you learned",
    ],
    art: "build",
  },
  {
    id: "community-meetup",
    title: "Meet your computing community",
    category: "Community",
    date: "2027-03-04T22:30:00Z",
    end: "2027-03-04T23:30:00Z",
    location: "Demo location · Student collaboration space",
    level: "Everyone welcome",
    description:
      "An informal introduction to the chapter. Talk about your interests, exchange learning resources, and help shape ideas for future activities.",
    takeaways: [
      "Get to know other students",
      "Share what you want to learn",
      "Suggest a future chapter activity",
    ],
    art: "community",
  },
] as const;
export type ChapterEvent = (typeof events)[number];

export const resources = [
  {
    id: "mdn",
    title: "Build your web foundations",
    category: "Development",
    source: "MDN Web Docs",
    description:
      "Learn HTML, CSS, and JavaScript with practical guides and exercises.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    icon: "code",
  },
  {
    id: "github",
    title: "Get comfortable with Git",
    category: "Development",
    source: "GitHub Skills",
    description:
      "Practice version control and collaboration through interactive courses.",
    url: "https://learn.github.com/skills",
    icon: "git",
  },
  {
    id: "acm-learning",
    title: "Keep exploring computing",
    category: "Community",
    source: "ACM Learning Center",
    description:
      "Explore talks, learning collections, and professional development resources.",
    url: "https://learning.acm.org/",
    icon: "book",
  },
  {
    id: "career",
    title: "Plan your next step",
    category: "Career",
    source: "UNCP Career Center",
    description:
      "Find university career support, preparation resources, and opportunities.",
    url: "https://www.uncp.edu/academics/career-center/index.html",
    icon: "briefcase",
  },
  {
    id: "security",
    title: "Think like a security tester",
    category: "Development",
    source: "OWASP",
    description:
      "Read the Web Security Testing Guide and practice only in authorized environments.",
    url: "https://owasp.org/www-project-web-security-testing-guide/",
    icon: "shield",
  },
  {
    id: "department",
    title: "Stay connected at UNCP",
    category: "Community",
    source: "Mathematics & Computer Science",
    description:
      "Find academic programs, chapter contacts, and department information.",
    url: departmentUrl,
    icon: "users",
  },
] as const;

export function eventDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {},
) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    ...options,
  }).format(new Date(value));
}
