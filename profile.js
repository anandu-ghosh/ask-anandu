// Public replies, based on the resume. Each English reply has a male-voice recording in audio/replies/
// (regenerate with: cd tools && npm install && npm run voices). If a recording cannot play,
// the browser reads the text aloud instead, preferring a male voice.
const profile = {
  name: {
    text: 'My name is Anandu.',
    audio: 'audio/replies/name.mp3',
  },
  bio: {
    text: 'I’m Anandu, a senior software developer with more than ten years of experience building scalable web applications, product configurators, and SaaS solutions for clients around the world. I’ve delivered over fifteen projects from start to finish. My core strengths are PHP, Laravel, REST APIs, database design, application security, and performance. Outside software, I enjoy filmmaking, photography, travelling, meditation, and reading.',
    audio: 'audio/replies/bio.mp3',
  },
  experience: {
    text: 'I have more than ten years of experience in software development, since 2016. In that time I’ve delivered over fifteen full-lifecycle projects, from requirements and architecture to development, testing, and deployment.',
    audio: 'audio/replies/experience.mp3',
  },
  current: {
    text: 'I’m a Senior PHP Developer at EvolutionCo Digital and Interactive Consultancy in Mumbai, where I’ve worked since February 2023. I build web applications and product configurators with PHP, Laravel, JavaScript, and MySQL, and I take part in architecture decisions, code reviews, and security testing.',
    audio: 'audio/replies/current.mp3',
  },
  career: {
    text: 'I started in 2016 as a web developer at Cyberia Softwares in Kollam. From 2018 to 2021 I was a web developer at Rootle Technologies, also in Kollam. I then joined Techversant Infotech in Trivandrum as a Senior Software Engineer, and since 2023 I’ve been a Senior PHP Developer at EvolutionCo in Mumbai.',
    audio: 'audio/replies/career.mp3',
  },
  work: {
    text: 'I design, build, and maintain web applications across the full product lifecycle. That includes architecture and technical design, backend and API development, integrations, code reviews, deployments, and production support.',
    audio: 'audio/replies/work.mp3',
  },
  architecture: {
    text: 'I’m interested in software architecture and research how to build robust products. I look at how to divide an application into components, how it behaves under load or when parts fail, and how to keep it maintainable as it grows.',
    audio: 'audio/replies/architecture.mp3',
  },
  technologies: {
    text: 'On the backend I use PHP, Laravel, CodeIgniter, Yii2, Node.js, and NestJS. On the frontend, JavaScript, React, HTML, SCSS, and Bootstrap. For data I use MySQL, MongoDB, SQLite, and Redis, and I work with AWS S3, Google Cloud, Git, and CI/CD. I test and document APIs with Postman and Swagger.',
    audio: 'audio/replies/technologies.mp3',
  },
  backend: {
    text: 'Backend is my specialty. I mostly work with PHP and Laravel, and I’ve also used CodeIgniter, Yii2, ColdFusion, Node.js, and NestJS. I build REST APIs secured with OAuth and JWT, and I integrate third-party services.',
    audio: 'audio/replies/backend.mp3',
  },
  frontend: {
    text: 'On the frontend I work with JavaScript, React, HTML, CSS, SCSS, and Bootstrap, and I use Webpack and Gulp as build tools.',
    audio: 'audio/replies/frontend.mp3',
  },
  databases: {
    text: 'I work mainly with MySQL, and also with MongoDB and SQLite. I use Redis for caching. I design database structures and optimize queries so applications stay fast as data grows.',
    audio: 'audio/replies/databases.mp3',
  },
  security: {
    text: 'Yes. I take part in Vulnerability Assessment and Penetration Testing, or VAPT. I analyze the issues found, fix the vulnerabilities, work with the security team, and follow secure coding practices.',
    audio: 'audio/replies/security.mp3',
  },
  cloud: {
    text: 'I use AWS S3 and Google Cloud for storage and integrations, Git for version control, and CI/CD workflows for deployments. I also handle production troubleshooting and performance tuning.',
    audio: 'audio/replies/cloud.mp3',
  },
  ai: {
    text: 'Yes. I use GitHub Copilot and AI-assisted workflows in my daily development, and I’ve experimented with Model Context Protocol, or MCP, integration using Google Gemini.',
    audio: 'audio/replies/ai.mp3',
  },
  integrations: {
    text: 'I’ve integrated payment gateways like PayPal, Metrilo for customer analytics, HRMS APIs for employee data, product information systems with scheduled sync jobs, and services for authentication, image generation, and purchasing.',
    audio: 'audio/replies/integrations.mp3',
  },
  leadership: {
    text: 'I coordinate development work, review code, and support teammates in building solutions and keeping code quality high. Earlier in my career I trained new developers in PHP frameworks and coding standards.',
    audio: 'audio/replies/leadership.mp3',
  },
  education: {
    text: 'I have a Bachelor of Computer Applications, a BCA, from Rabindranath Tagore University.',
    audio: 'audio/replies/education.mp3',
  },
  projects: {
    text: 'My main projects are a switchboard configuration platform, an employee engagement platform, a construction management system, an automotive e-commerce store, a cloud billing system for multiple stores, and a custom CMS with Amazon S3 asset storage. Across my career I’ve delivered more than fifteen full-lifecycle projects.',
    audio: 'audio/replies/projects.mp3',
  },
  switchboard: {
    text: 'The switchboard configurator lets customers design electrical switchboards: choose brands and components, arrange modules, pick colors, and generate a bill of quantities. I built backend services and APIs for it, integrated product data, image generation, authentication, and purchasing, and set up scheduled jobs to keep product data in sync.',
    audio: 'audio/replies/switchboard.mp3',
  },
  billing: {
    text: 'I built a cloud billing system that serves multiple stores at the same time. Store owners manage billing for all their stores from one place and monitor how each store is doing.',
    audio: 'audio/replies/billing.mp3',
  },
  cms: {
    text: 'I built a custom content management system where each page is managed section by section. All the assets, such as images, videos, and files, are stored in Amazon S3 and connected to the sections that use them.',
    audio: 'audio/replies/cms.mp3',
  },
  construction: {
    text: 'The builder management system is a construction management platform with separate interfaces for administrators and engineers. It handles fund allocation, inventory, staff, equipment, and contractors, and tracks each project’s expenses, profit, and loss.',
    audio: 'audio/replies/construction.mp3',
  },
  engagement: {
    text: 'The employee engagement platform is an internal recognition app. It tracks employee activities and achievement points, supports award nominations, pulls employee data from the HR system through APIs, and sends notifications for birthdays, work anniversaries, and new joiners.',
    audio: 'audio/replies/engagement.mp3',
  },
  automotive: {
    text: 'The automotive e-commerce platform sells car parts online. I built new features and fixed issues, integrated PayPal for payments and Metrilo for customer analytics, and set up cron jobs that keep currency exchange rates up to date for international buyers.',
    audio: 'audio/replies/automotive.mp3',
  },
  strengths: {
    text: 'My strengths are backend development with PHP and Laravel, clean and reliable APIs, security-minded coding, and calmly solving production problems. I also communicate well with clients and help teammates get unstuck.',
    audio: 'audio/replies/strengths.mp3',
  },
  weaknesses: {
    text: 'I sometimes spend too long polishing details. For example, I added a glowing 3D pond to my portfolio. I’ve learned to timebox the polish and ship first.',
    audio: 'audio/replies/weaknesses.mp3',
  },
  quality: {
    text: 'I test APIs with Postman and Swagger and review code before it ships. For bugs and slow pages, I reproduce the problem, check the logs, and profile the slow queries and code paths, then fix the root cause rather than the symptom.',
    audio: 'audio/replies/quality.mp3',
  },
  othertech: {
    text: 'That isn’t part of my main stack. I work mostly with PHP, Laravel, JavaScript, React, Node.js, and MySQL, and I pick up new tools quickly when a project needs them.',
    audio: 'audio/replies/othertech.mp3',
  },
  achievements: {
    text: 'I’ve delivered more than fifteen full-lifecycle projects over ten years, from product configurators to SaaS platforms, and I’ve helped train new developers along the way. I don’t list formal certifications here.',
    audio: 'audio/replies/achievements.mp3',
  },
  hire: {
    text: 'I’m always happy to hear about interesting projects and roles. Please reach out through the place where you found this page, and we can talk about the details there.',
    audio: 'audio/replies/hire.mp3',
  },
  contact: {
    text: 'I keep my phone number and email off this page. Please get in touch through the place where you found this site.',
    audio: 'audio/replies/contact.mp3',
  },
  languages: {
    text: 'I speak Malayalam and English. If you ask me something confusing twice, you might hear the Malayalam.',
    audio: 'audio/replies/languages.mp3',
  },
  site: {
    text: 'I built this site for fun in my free time, in about fifteen minutes with Codex and Claude Code. There is no backend: your question is matched to an answer right here in the browser.',
    audio: 'audio/replies/site.mp3',
  },
  bot: {
    text: 'I’m a small script that answers in Anandu’s own words. The real Anandu is probably meditating, travelling, or fixing a bug.',
    audio: 'audio/replies/bot.mp3',
  },
  joke: {
    text: 'Why do programmers prefer dark mode? Because light attracts bugs. For more jokes, try the terminal in the footer.',
    audio: 'audio/replies/joke.mp3',
  },
  greeting: {
    text: 'Hi, thanks for stopping by! I’m doing well. Ask me about my work, my projects, or my hobbies.',
    audio: 'audio/replies/greeting.mp3',
  },
  thanks: {
    text: 'You’re welcome! Before you go, try the virtual pond at the bottom of the page.',
    audio: 'audio/replies/thanks.mp3',
  },
  pond: {
    text: 'Scroll to the end of this page to find my virtual pond. Touch the water at night to see it glow, watch the koi by day, and wait for the rain.',
    audio: 'audio/replies/pond.mp3',
  },
  hometown: {
    text: 'I haven’t shared my hometown here.',
    audio: 'audio/replies/hometown.mp3',
  },
  interests: {
    text: 'Outside software, I’m interested in filmmaking and photography. I also enjoy travelling, meditation, and reading.',
    audio: 'audio/replies/interests.mp3',
  },
  privacy: {
    text: 'I keep that private, but you can ask me about my work.',
    audio: 'audio/replies/privacy.mp3',
  },
  boundary: {
    text: 'Let’s keep it respectful. I’m happy to talk about my projects.',
    audio: 'audio/replies/boundary.mp3',
  },
  unknown: {
    text: 'I didn’t catch that. Could you ask another way?',
    audio: 'audio/replies/unknown.mp3',
  },
  repeatedUnknown: {
    text: 'എടാ… കുറച്ചൊക്കെ അന്തസ്സ് വേണം. നിങ്ങളോട് പറഞ്ഞല്ലോ… വേറെ ചോദിക്കാൻ',
    audio: 'audio/replay.mp3',
    lang: 'ml-IN',
  },
};
