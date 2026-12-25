/**
 * Everything the page says about you. English is here, Arabic is in
 * profile.ar.ts, and what both share comes first.
 *
 * Text in [square brackets] is a gap only you can fill. The page shows it
 * highlighted so none gets published by accident.
 */

/** Your public addresses, shared by both languages. */
export const LINKS = {
  email: 'ibrahimmahmoudelghandour@gmail.com',
  github: 'https://github.com/ibmael',
  linkedin: 'https://www.linkedin.com/in/ibrahimelghandour',
  portfolio: 'https://ibrahimmahmoud.vercel.app',
  cv: '/IbrahimElghandourCV.pdf',
};

/**
 * Where the contact form posts its JSON. While this is empty the form opens
 * the visitor's own mail app instead, with the message written to LINKS.email.
 */
export const CONTACT_ENDPOINT = '';

export interface Skill {
  title: string;
  body: string;
  detail: string;
  /** Artwork behind the glass, from PATTERNS in print.ts. */
  pattern: string;
  /** Index into SHAPES in glass-shapes.ts. */
  shape: number;
}

export type ArtKind = 'stack' | 'network';
export type ProjectId = 'teacher' | 'feloos' | 'medical' | 'nexus';

/** The parts of each project that need no translating. */
export const PROJECTS: Record<
  ProjectId,
  {
    title: string;
    image: string;
    width: number;
    height: number;
    code: string;
    live?: string;
    /** A drawing that answers a press, shown above the screenshot. */
    art?: ArtKind;
  }
> = {
  teacher: {
    title: 'Teacher Assistant',
    image: '/projects/teacher-assistant.webp',
    width: 1440,
    height: 1100,
    live: 'https://teachmate-six.vercel.app',
    code: 'https://github.com/ibmael/teachmate',
    art: 'stack',
  },
  feloos: {
    title: 'Feloos',
    image: '/projects/feloos.webp',
    width: 1920,
    height: 941,
    code: 'https://github.com/ibmael/feloos',
    art: 'network',
  },
  medical: {
    title: 'AM Medical',
    image: '/projects/am-medical.webp',
    width: 1200,
    height: 588,
    live: 'https://am-medical.vercel.app/',
    code: 'https://github.com/ibmael/AM-Medical',
  },
  nexus: {
    title: 'Nexus Store',
    image: '/projects/nexus-store.webp',
    width: 1200,
    height: 579,
    live: 'https://e-commerce-iti-react.vercel.app/',
    code: 'https://github.com/ibmael/e-commerce-iti-react',
  },
};

export interface Project {
  id: ProjectId;
  description: string;
  /** What it was built with. */
  made: string;
  notes: readonly string[];
  /** Describes the screenshot to people who can't see it. */
  alt: string;
  /** Says what pressing the drawing does. */
  hint?: string;
}

export interface FormText {
  name: { label: string; error: string };
  email: { label: string; error: string };
  message: { label: string; error: string };
  send: string;
  sending: string;
  sent: string;
  failed: string;
  /** Shown after the visitor's mail app was asked to open. */
  mail: string;
}

export interface Profile {
  lang: 'en' | 'ar';
  dir: 'ltr' | 'rtl';
  /** Browser tab and search results. */
  title: string;
  summary: string;
  /** The giant headline, one entry per line. */
  name: readonly [string, string];
  intro: string;
  /** Says what this page is, next to a link to the real portfolio. */
  practice: string;
  portfolio: string;
  /** Runs across the screen, separated by commas. */
  tools: string;
  statement: string;
  facts: readonly { label: string; value: string }[];
  skills: readonly Skill[];
  projects: readonly Project[];
  process: readonly { title: string; body: string }[];
  questions: readonly { q: string; a: string }[];
  contactIntro: string;
  contactLinks: readonly { name: string; text: string; url: string }[];
  ui: {
    nav: { label: string; about: string; work: string; play: string; contact: string };
    seeWork: string;
    live: string;
    code: string;
    toolsLabel: string;
    skillsLabel: string;
    playTitle: string;
    playBody: string;
    shape: string;
    /** In the order of SHAPES in glass-shapes.ts. */
    shapes: readonly string[];
    bend: string;
    spread: string;
    spin: string;
    processTitle: string;
    questionsTitle: string;
    /** The giant headline over the form, and the greeting that replaces it. */
    say: readonly [string, string];
    greet: string;
    toTop: string;
  };
  form: FormText;
}

export const EN: Profile = {
  lang: 'en',
  dir: 'ltr',
  title: 'Ibrahim Elghandour, front-end developer in Riyadh',
  summary:
    'Ibrahim Elghandour is a front-end developer in Riyadh who builds Angular and React apps in Arabic and English.',
  name: ['Ibrahim', 'Elghandour'],
  intro:
    'I’m a front-end developer in Riyadh. I build Angular and React apps that feel at home in both Arabic and English.',
  practice: 'This page isn’t my portfolio. It’s a project for learning Three.js and GSAP.',
  portfolio: 'See my portfolio',
  tools: 'Angular, TypeScript, React, Next.js, React Native, Flutter',
  statement:
    'I build interfaces that read properly in two directions. I work in Angular, React and Next.js, take the same care to mobile with React Native and Flutter, and I enjoy making a page answer when you touch it.',
  facts: [
    { label: 'Based in', value: 'Riyadh, authorized to work in Saudi Arabia' },
    { label: 'Right now', value: 'Open to front-end roles in Riyadh' },
    { label: 'Training', value: 'Elevate Tech since July 2026, ITI in 2025' },
    { label: 'Degree', value: 'B.Sc. in Information Technology, Damanhour University, 2024' },
  ],
  skills: [
    {
      title: 'Angular',
      body: 'My main tool. I build with Signals and lazy routes, and keep the data layer apart from the screens.',
      detail: 'Signals, RxJS, NgRx and Signal Store, Nx, Reactive Forms, SSR',
      pattern: 'dots',
      shape: 2,
    },
    {
      title: 'React and Next.js',
      body: 'Storefronts, forms and a full-stack task manager with its own sign-in and database.',
      detail: 'React 19, App Router, Redux Toolkit, React Hook Form with Yup',
      pattern: 'grid',
      shape: 1,
    },
    {
      title: 'Mobile apps',
      body: 'The same ideas in your pocket, down to native Kotlin modules when the app needs them.',
      detail: 'React Native with Expo, Flutter with Bloc and Dio',
      pattern: 'rings',
      shape: 0,
    },
    {
      title: 'Arabic and English',
      body: 'Layouts that truly turn around, not just translated words. Switch this page to Arabic to see it.',
      detail: 'RTL and LTR, responsive design, accessibility',
      pattern: 'sun',
      shape: 3,
    },
  ],
  projects: [
    {
      id: 'teacher',
      description:
        'A workspace for a private science tutor in the UAE, built from a working tutor’s real requirements.',
      made: 'Angular 22, Signals, Tailwind CSS, Vitest',
      notes: [
        'A weekly schedule with UAE and Egypt time side by side',
        'Payments, monthly reports, a question bank and worksheets',
        'Arabic first with a full English version, and over 100 unit tests',
      ],
      alt: 'The Teacher Assistant dashboard in Arabic, with today’s lessons, payments and quick actions.',
      hint: 'Click a window to bring it to the front.',
    },
    {
      id: 'feloos',
      description:
        'An Android budget app that turns bank and InstaPay notifications into draft expenses you review before they count.',
      made: 'React Native, Expo, TypeScript, Kotlin',
      notes: [
        'Add an expense by typing, voice or a photo of the receipt',
        'Budgets, savings goals and a home screen widget',
        'Android builds made on GitHub Actions',
      ],
      alt: 'Four Feloos screens: home, adding an expense, choosing a currency, and home in dark mode.',
      hint: 'Click the network to send a notification through it.',
    },
    {
      id: 'medical',
      description:
        'A bilingual catalog for browsing medical equipment and comparing it side by side.',
      made: 'Angular, Signals, Tailwind CSS',
      notes: [
        'Arabic and English, with the whole layout switching direction',
        'Filters by category and brand',
      ],
      alt: 'The AM Medical home page in Arabic, showing an incubator for newborns.',
    },
    {
      id: 'nexus',
      description: 'A storefront with its own hand-written design system and no UI library.',
      made: 'React 19, Redux Toolkit, React Hook Form',
      notes: [
        'Cart, favourites and catalog in Redux Toolkit slices',
        'Protected routes, validated forms, dark and light themes',
      ],
      alt: 'The Nexus Store home page, with search and product categories.',
    },
  ],
  process: [
    {
      title: 'Start from the real need',
      body: 'I begin with the person who will use it. Teacher Assistant came from what a working tutor needed every week.',
    },
    {
      title: 'Plan before the code',
      body: 'I write down the roadmap and the structure first, so the project stays easy to change later.',
    },
    {
      title: 'Build in two directions',
      body: 'Small components, typed data and layouts that work in Arabic and English from the first screen.',
    },
    {
      title: 'Test it and put it online',
      body: 'Unit tests with Vitest, builds on GitHub Actions, and a live link you can open yourself.',
    },
  ],
  questions: [
    {
      q: 'Are you available for work?',
      a: 'Yes. I live in Riyadh, I’m authorized to work in Saudi Arabia, and I’m open to front-end roles.',
    },
    {
      q: 'Angular or React?',
      a: 'Both. Angular is my main focus, and I have built storefronts and full-stack apps with React and Next.js.',
    },
    {
      q: 'Have you worked in a team?',
      a: 'Yes. I built features for Rose App, a team store in a shared Nx monorepo at Elevate Tech, and delivered Scrum projects at ITI.',
    },
    {
      q: 'Can I see your code?',
      a: 'Yes. Every project above links to its code on GitHub, and most of them have a live version too.',
    },
    {
      q: 'How is this page made?',
      a: 'It’s my practice project for Three.js and GSAP, inside Angular. Three.js draws the glass, which bends the real headlines, and GSAP inks in the text as you scroll. My portfolio is a separate site.',
    },
  ],
  contactIntro:
    'Have a project, a role or just a question? Tell me about it and I’ll reply by email.',
  contactLinks: [
    { name: 'Email', text: LINKS.email, url: `mailto:${LINKS.email}` },
    { name: 'CV', text: 'Open my CV (PDF)', url: LINKS.cv },
    { name: 'GitHub', text: 'github.com/ibmael', url: LINKS.github },
    { name: 'LinkedIn', text: 'in/ibrahimelghandour', url: LINKS.linkedin },
    { name: 'Portfolio', text: 'ibrahimmahmoud.vercel.app', url: LINKS.portfolio },
  ],
  ui: {
    nav: { label: 'Page', about: 'About', work: 'Work', play: 'Play', contact: 'Contact' },
    seeWork: 'See my work',
    live: 'Open it live',
    code: 'Code on GitHub',
    toolsLabel: 'Tools I use',
    skillsLabel: 'What I do',
    playTitle: 'Bend the light yourself',
    playBody:
      'Grab the glass and throw it, change what it’s made of, or keep pressing until it breaks.',
    shape: 'Shape',
    shapes: ['Loop', 'Knot', 'Flower', 'Pebble'],
    bend: 'Bend',
    spread: 'Colour spread',
    spin: 'Spin',
    processTitle: 'How I work',
    questionsTitle: 'Good questions',
    say: ['Say', 'hello'],
    greet: 'Hi',
    toTop: 'Back to top',
  },
  form: {
    name: { label: 'Name', error: 'Enter your name.' },
    email: { label: 'Email', error: 'Enter an email like name@example.com.' },
    message: { label: 'Message', error: 'Write a sentence or two.' },
    send: 'Send message',
    sending: 'Sending',
    sent: 'Message sent. I’ll reply by email.',
    failed: 'The message didn’t go through. Check your connection and send it again.',
    mail: `Your mail app should open with the message ready to send. If it didn’t, write to ${LINKS.email}.`,
  },
};
