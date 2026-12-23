// Made-up people, roles, follows, tags, posts and replies that make the demo feel lived in.
// Nothing here is real: every person, link and post is invented. seed.mjs reads this file,
// so change the demo's content here and keep seed.mjs for how the tables fit together.

// ---------- roles for the first ten people (seed.mjs lists them) ----------
// title and subtitle show on profiles and hover cards; availability drives "Open to projects"
export const roles = {
  maya: { title: 'Product Designer', subtitle: 'Design systems · Prototyping', availability: { status: 'available', hours: '5-10 hrs/week' } },
  diego: { title: 'Frontend Developer', subtitle: 'React · Next.js', availability: { status: 'available', hours: '10-15 hrs/week' } },
  priya: { title: 'Backend Engineer', subtitle: 'Databases · APIs', availability: { status: 'busy' } },
  jordan: { title: 'Full-stack Developer', subtitle: 'Student · Looking for a team', availability: { status: 'available', hours: '15-20 hrs/week' } },
  amara: { title: 'UX Researcher', subtitle: 'Interviews · Usability testing', availability: { status: 'available', hours: '5 hrs/week' } },
  leo: { title: 'Game Developer', subtitle: '3D · Unity', availability: { status: 'busy' } },
  sofia: { title: 'Brand Designer', subtitle: 'Motion · Illustration', availability: { status: 'available', hours: '8 hrs/week' } },
  ethan: { title: 'Mobile Developer', subtitle: 'iOS · React Native', availability: { status: 'available', hours: '10 hrs/week' } },
  hana: { title: 'Data Scientist', subtitle: 'Machine learning · SQL', availability: { status: 'busy' } },
  noah: { title: 'CS Student', subtitle: 'Learning web development', availability: { status: 'available', hours: '20 hrs/week' } },
};

// ---------- more people ----------
// [key, username, full name, bio, skills, title, subtitle, availability]
export const morePeople = [
  ['kai', 'kaimoreno', 'Kai Moreno', 'Mobile product designer. I sketch on paper first, then Figma, then I bug the developers.', ['Figma', 'Mobile Design', 'Interaction Design', 'Prototyping'], 'Product Designer', 'Mobile apps', { status: 'available', hours: '6-8 hrs/week' }],
  ['zoe', 'zoe.writes', 'Zoe Lambert', 'UX writer. Buttons, empty states and error messages people actually read.', ['UX Writing', 'Content Design', 'Research'], 'UX Writer', 'Content design', { status: 'available', hours: '4 hrs/week' }],
  ['arjun', 'arjunbuilds', 'Arjun Mehta', 'Full-stack developer and weekend indie hacker. Shipped 4 side projects, 1 of them made money.', ['TypeScript', 'Next.js', 'PostgreSQL', 'Stripe'], 'Full-stack Developer', 'Indie hacker', { status: 'available', hours: '10 hrs/week' }],
  ['lena', 'lenafischer', 'Lena Fischer', 'Illustrator and visual designer. Mascots, spot illustrations and app icons.', ['Illustration', 'Procreate', 'Icon Design', 'Branding'], 'Illustrator', 'Visual design', { status: 'available', hours: '5 hrs/week' }],
  ['marcus', 'marcusj', 'Marcus Johnson', 'DevOps engineer. I make deploys boring, which is the goal.', ['Docker', 'AWS', 'CI/CD', 'Go'], 'DevOps Engineer', 'Cloud · CI/CD', { status: 'busy' }],
  ['yuki', 'yukitanaka', 'Yuki Tanaka', 'Motion designer who prototypes in Framer. Small animations that explain big ideas.', ['Framer', 'After Effects', 'Motion Design', 'Rive'], 'Motion Designer', 'Framer · Rive', { status: 'available', hours: '8 hrs/week' }],
  ['olivia', 'oliviabrooks', 'Olivia Brooks', 'Product manager. Turning "wouldn\'t it be cool if" into a plan with dates.', ['Product Management', 'Roadmaps', 'User Stories'], 'Product Manager', 'Roadmaps · Discovery', { status: 'available', hours: '5 hrs/week' }],
  ['samuel', 'samokoye', 'Samuel Okoye', 'Android developer. Kotlin, Jetpack Compose and far too many emulators.', ['Kotlin', 'Jetpack Compose', 'Android', 'Firebase'], 'Android Developer', 'Kotlin · Compose', { status: 'available', hours: '12 hrs/week' }],
  ['nina', 'ninarossi', 'Nina Rossi', 'Accessibility specialist. If a screen reader can\'t use it, it isn\'t done.', ['Accessibility', 'WCAG', 'HTML', 'Design QA'], 'Accessibility Specialist', 'WCAG · Design QA', { status: 'available', hours: '4 hrs/week' }],
  ['tomas', 'tomas.dev', 'Tomás Silva', 'Game designer making cozy games in Godot. Looking for a pixel artist.', ['Godot', 'Game Design', 'GDScript', 'Pixel Art'], 'Game Designer', 'Godot · Cozy games', { status: 'available', hours: '10 hrs/week' }],
  ['grace', 'gracekim', 'Grace Kim', 'Data visualization designer. Charts that answer one question well.', ['D3.js', 'Data Visualization', 'Figma', 'Observable'], 'Data Viz Designer', 'D3 · Dashboards', { status: 'busy' }],
  ['ben', 'bencarter', 'Ben Carter', 'Design student learning to code. Currently: why does my div not center.', ['Figma', 'HTML', 'CSS', 'UI Design'], 'Design Student', 'Learning to code', { status: 'available', hours: '15 hrs/week' }],
];

// ---------- follows ----------
// Who follows whom, beyond the hand-written ones in seed.mjs. Steady (not random) so every restart matches.
export function followPairs(keys) {
  const pairs = [];
  const h = s => [...s].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);
  for (const a of keys) for (const b of keys) if (a !== b && h(`${a}>${b}`) % 100 < 24) pairs.push([a, b]);
  return pairs;
}
// people who follow Shiny without Shiny following back (they show "Follow back")
export const followShiny = ['kai', 'zoe', 'arjun', 'lena', 'yuki', 'olivia', 'samuel', 'nina', 'tomas', 'ben'];
// people Shiny follows from the new group
export const shinyFollows = ['kai', 'yuki', 'nina', 'grace'];

// ---------- tags ----------
// [name, all-time posts]; the first ten are in seed.mjs
export const moreTags = [
  ['Mobile', 58], ['Accessibility', 54], ['Motion', 49], ['Backend', 47], ['TypeScript', 45],
  ['Looking for Team', 44], ['Illustration', 38], ['Data Viz', 31], ['Side Projects', 29], ['DevOps', 22],
];

// ---------- posts ----------
// [who, title, type, body, tags, days ago]; more text and replies follow below
export const morePosts = [
  ['arjun', 'Looking for a designer for a habit tracker (paid in pizza and credit)', 'Discussion', 'I have the backend and a rough app working. It looks like a spreadsheet had a bad day. Looking for a product designer for about 4 weeks, 5 hours a week. You get full credit, the case study, and a say in what we build.', ['Looking for Team', 'Side Projects', 'Design'], 0],
  ['nina', 'Three accessibility checks you can do in 5 minutes', 'Tips & Tricks', '1. Tab through the page. Can you see where you are the whole time?\n\n2. Zoom to 200%. Does anything overlap or disappear?\n\n3. Turn on a screen reader and click your main button. Does it say what it does?\n\nIf all three pass, you are ahead of most apps I test.', ['Accessibility', 'UI/UX'], 1],
  ['tomas', 'Cozy farming game needs a pixel artist', 'Discussion', 'We have a working prototype in Godot: planting, watering, a tiny town. The art is all placeholder squares. Looking for someone who loves 16x16 tiles. Remote, any timezone.', ['Game Dev', 'Looking for Team', 'Illustration'], 1],
  ['yuki', 'Loading animations that feel faster', 'Showcase', 'Same 2 second wait, three versions. The one that shows progress in steps tested as "faster" with 8 of 10 people. Rive file in the replies if you want it.', ['Motion', 'UI/UX'], 2],
  ['kai', 'Paper sketches before Figma: still worth it?', 'Question', 'My team says sketching is slow and we should go straight to Figma. I find I explore more ideas on paper. How do you work?', ['Design', 'Figma'], 2],
  ['marcus', 'Your side project does not need Kubernetes', 'Tips & Tricks', 'One server, one database, a backup that you have actually restored once. That covers your first 10,000 users. Spend the saved weekends on the product.', ['DevOps', 'Side Projects', 'Backend'], 3],
  ['grace', 'Redesigned a carbon dashboard: before and after', 'Critique Help', 'EcoTrack showed 14 charts on one screen. I cut it to one question: "Am I better than last week?" Would love feedback on whether the single chart hides too much.', ['Data Viz', 'Feedback', 'Design'], 4],
  ['zoe', 'Error messages: say what happened and what to do next', 'Tips & Tricks', 'Not "Something went wrong." Try "Your photo didn\'t upload. Check your connection and try again." Two parts: what happened, what to do. That\'s it.', ['UI/UX', 'Design'], 4],
  ['samuel', 'Jetpack Compose vs React Native for a student project?', 'Question', 'Our team has 2 web developers and me (Android). We want iOS too, eventually. Do we go cross-platform from day one?', ['Mobile', 'React'], 5],
  ['olivia', 'How we run a 15 minute weekly check-in for side projects', 'Tips & Tricks', 'Three questions each: What did you finish? What is stuck? What is next? No status slides. Teams that do this ship; teams that skip it fade out by week 6.', ['Career', 'Side Projects'], 6],
  ['lena', 'Mascot sketches for a study app', 'Showcase', 'A sleepy owl that wakes up as you finish tasks. Still deciding between round and pointy ears. Thoughts?', ['Illustration', 'Design'], 7],
  ['ben', 'Finally understood flexbox (I think)', 'Discussion', 'justify-content is the main direction, align-items is the other one. That one sentence took me two weeks. What was your "click" moment?', ['UI/UX'], 8],
  ['diego', 'TypeScript tip: let the server types flow to the client', 'Tips & Tricks', 'Generate types from your database once, import them in both places. My bug count on forms dropped noticeably after we stopped retyping shapes by hand.', ['TypeScript', 'Next.js'], 10],
  ['maya', 'PixelPantry is looking for an ML engineer', 'Discussion', 'We have a working camera flow and 200 labeled fridge photos. We need someone who can turn that into "3 recipe ideas" in under 2 seconds. About 6 hours a week.', ['Looking for Team', 'Python', 'Mobile'], 12],
];

// [post index in morePosts (0-based) or an existing post id, who, reply, days ago]
export const moreReplies = [
  [0, 'kai', 'Sent you a message! I have been wanting a habit app for my portfolio.', 0],
  [0, 'ben', 'Is this open to students? I would love to help, even with small screens.', 0],
  [0, 'olivia', 'Happy to help scope the 4 weeks if you want a second pair of eyes.', 0],
  [1, 'maya', 'Number 2 catches so many layout bugs. Adding this to our checklist.', 1],
  [1, 'diego', 'Did the tab test on our app just now. We fail. Fixing it today.', 0],
  [2, 'lena', 'I love 16x16. Do you have a mood board?', 1],
  [2, 'leo', 'Godot gang. If you need a hand with shaders later, ping me.', 1],
  [3, 'sofia', 'The stepped one is so much calmer. Please share the Rive file!', 2],
  [3, 'shiny', 'Steps that say what is happening beat a spinner every time. Great test.', 1],
  [4, 'amara', 'Paper for going wide, Figma for going deep. Both have a place.', 2],
  [4, 'shiny', 'I still sketch flows on paper first. It stops me from polishing the wrong idea.', 2],
  [5, 'priya', 'And restore that backup once a month. Ask me how I know.', 3],
  [6, 'hana', 'As the EcoTrack data person: this is so much clearer. Maybe a small "see details" link under it?', 3],
  [7, 'nina', 'And make sure the message is announced to screen readers, not only shown in red.', 4],
  [8, 'ethan', 'React Native from day one if iOS matters. Expo makes the start painless.', 4],
  [8, 'samuel', 'Thanks! Leaning that way now.', 4],
  [9, 'jordan', 'We started this on StudySync last month. It really works.', 5],
  [10, 'maya', 'Round ears. The pointy ones look a bit too awake for a sleepy owl.', 6],
  [11, 'noah', 'Same! Mine was when someone said "flex is one row, grid is the whole table".', 7],
  [12, 'arjun', 'Also catches renamed columns before they hit production. Huge.', 9],
  [13, 'hana', 'Interested! I trained a small food classifier last year. Messaging you.', 11],
];

// ---------- projects ----------
// [name, owner, description, tags, looking for, members]
export const moreProjects = [
  ['Hearth', 'tomas', 'A cozy farming game with a tiny town that remembers what you plant.', ['Games', 'Godot', 'Pixel Art'], ['Pixel Artist', 'Sound Designer'], 'leo ben'],
  ['Habitude', 'arjun', 'A habit tracker that celebrates streaks without guilt trips.', ['Mobile', 'Health', 'Productivity'], ['Product Designer'], 'olivia zoe'],
  ['OpenAlt', 'nina', 'A browser extension that suggests alt text and flags missing labels while you design.', ['Accessibility', 'Open Source', 'AI'], ['Frontend Developer', 'ML Engineer'], 'grace marcus kai'],
];

// ---------- what each tag is about ----------
// [description, followers]; shown on a tag's search page and in tag hover cards
export const tagInfo = {
  'Design': ['Visual and product design: layouts, color, type and the reasons behind them.', 156],
  'UI/UX': ['Interfaces and the experience of using them. Flows, usability and research.', 143],
  'React': ['The JavaScript library for building interfaces out of components.', 131],
  'Next.js': ['The React framework for full-stack web apps: routing, server actions and more.', 80],
  'Career': ['Portfolios, interviews, first jobs and growing as a designer or developer.', 110],
  'Figma': ['Files, components, variables and plugins. Tips for working faster in Figma.', 98],
  'Feedback': ['Share your work and ask for honest critique. Be kind, be specific.', 64],
  'Open Source': ['Projects anyone can read, use and help with. Find one to contribute to.', 55],
  'Python': ['Scripts, data, machine learning and the backend in Python.', 70],
  'Game Dev': ['Making games: engines, design, art, sound and shipping.', 49],
  'Mobile': ['iOS, Android and cross-platform apps.', 45],
  'Accessibility': ['Making products everyone can use: screen readers, contrast, keyboard and more.', 36],
  'Motion': ['Animation and transitions that explain, guide and delight.', 32],
  'Backend': ['APIs, databases, auth and the parts users never see.', 42],
  'TypeScript': ['JavaScript with types. Catch bugs before your users do.', 61],
  'Looking for Team': ['Projects looking for people, and people looking for projects.', 88],
  'Illustration': ['Drawings, mascots, icons and spot art.', 27],
  'Data Viz': ['Charts, dashboards and telling stories with data.', 24],
  'Side Projects': ['What you build after hours. Ideas, progress and launches.', 58],
  'DevOps': ['Deploys, CI/CD, cloud and keeping things running.', 22],
};
// tags Shiny follows
export const shinyTags = ['Design', 'UI/UX', 'Figma', 'React'];

// ---------- joining a project ----------
// what each owner asks people who want to join: [message from the owner, three questions]
export const questionnaires = {
  StudySync: ['We are four students building the planner we wish we had. We meet on Sundays at 7pm Eastern and ship something every two weeks.', ['What would you like to work on here, and why StudySync?', 'Tell us about something you built or designed that you are proud of.', 'How many hours a week can you give us for the next two months?']],
  TrailMate: ['Small team, big trails. We test the app on real hikes, so expect to go outside now and then.', ['Have you worked with maps or location before?', 'Show us a mobile app or screen you like and tell us why.', 'How many hours a week can you give us?']],
  PixelPantry: ['We want cooking at home to feel easy. Be ready to try a lot of weird fridge photos.', ['What part of PixelPantry would you take on?', 'Tell us about a time you turned messy data or a messy idea into something simple.', 'How many hours a week can you give us?']],
  Beatboard: ['Producers and developers making music tools together. Headphones recommended.', ['What do you make: music, code, or both?', 'Share a track, a tool or a project you worked on.', 'How many hours a week can you give us?']],
  CampusMarket: ['Built by students, for students. Safety and trust come first.', ['What would you like to build or design here?', 'How would you make buying from a stranger feel safe?', 'How many hours a week can you give us?']],
  EcoTrack: ['Small daily check-ins, big change over a year. We care about clear charts and kind words.', ['What would you work on first?', 'Tell us about a chart or a habit app you think gets it right.', 'How many hours a week can you give us?']],
  'Lumen Notes': ['Open source, so everything you do is public and yours to show.', ['What would you like to work on?', 'Have you contributed to open source before? Where?', 'How many hours a week can you give us?']],
  Hearth: ['We are making a cozy game we would play ourselves. Art and sound matter as much as code.', ['Which part of Hearth would you take on?', 'Show us pixel art, sound or a game you made.', 'How many hours a week can you give us?']],
  Habitude: ['No guilt trips, only gentle nudges. We want designers who care about tone as much as layout.', ['What would you design or build first?', 'How would you make a missed day feel okay?', 'How many hours a week can you give us?']],
  OpenAlt: ['Accessibility for everyone, open source from day one.', ['What would you work on?', 'Tell us about an accessibility problem you have run into.', 'How many hours a week can you give us?']],
};
// people waiting to join Shiny's project, so the owner's side has something to review: [who, role, answers, days ago]
export const pendingRequests = [
  ['ethan', 'Frontend Developer', ['The mobile layouts. I build iOS apps and want to make StudySync great on phones.', 'TrailMate: I built its map screen in MapKit with offline trails.', 'About 8 hours a week.'], 1],
  ['ben', 'UX Researcher', ['I would love to help with research: interviews with students about how they plan group study.', 'A class project: I redesigned our campus library booking page and tested it with 6 classmates.', 'About 15 hours a week until May.'], 1],
  ['samuel', 'Frontend Developer', ['The rooms and scheduling screens. I have built calendar views before in Compose and want to try React.', 'An Android app for my running club that 40 people use every week.', '10 to 12 hours a week.'], 2],
];
