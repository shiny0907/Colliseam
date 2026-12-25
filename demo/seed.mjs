// Made-up data for the Colliseam demo. Everyone here is fictional except Shiny0907.
// The extra people, posts, replies, tags and follows live in fake-data.mjs.
import { roles as personRoles, morePeople, followPairs, followShiny, shinyFollows, moreTags, morePosts, moreReplies, moreProjects, tagInfo, shinyTags, questionnaires, pendingRequests } from './fake-data.mjs';
const day = 86400000;
const now = Date.now();
const ago = (d, h = 0) => new Date(now - d * day - h * 3600000).toISOString();
const later = d => new Date(now + d * day).toISOString();
let uid = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++uid).padStart(12, '0')}`;

// ---------- people ----------
export const DEMO_USER = { id: 'aaaaaaaa-0000-4000-8000-000000000907', username: 'Shiny0907', full_name: 'Shining Yu', email: 'shiny@colliseam.demo', avatar_url: 'shiny.jpg' };
const people = [
  ['maya', 'mayachen', 'Maya Chen', 'Product designer who loves design systems and tiny details.', ['Figma', 'UI Design', 'Prototyping', 'Design Systems']],
  ['diego', 'diego.dev', 'Diego Ramirez', 'Frontend developer. React, Next.js and too much coffee.', ['React', 'Next.js', 'TypeScript', 'Tailwind']],
  ['priya', 'priyacodes', 'Priya Natarajan', 'Backend engineer, databases and APIs. Building things that scale.', ['PostgreSQL', 'Node.js', 'Supabase', 'APIs']],
  ['jordan', 'jordanblake', 'Jordan Blake', 'Full-stack student developer looking for a first real team.', ['JavaScript', 'Python', 'Firebase']],
  ['amara', 'amaraux', 'Amara Okafor', 'UX researcher. Interviews, journeys and usability tests.', ['UX Research', 'Usability Testing', 'Figma']],
  ['leo', 'leonovak', 'Leo Novak', 'Game developer and 3D artist.', ['Unity', 'Blender', 'C#', 'Three.js']],
  ['sofia', 'sofiamarin', 'Sofia Marin', 'Brand and motion designer.', ['Branding', 'After Effects', 'Illustration']],
  ['ethan', 'ethanpark', 'Ethan Park', 'Mobile developer. Swift and React Native.', ['Swift', 'React Native', 'iOS']],
  ['hana', 'hanasato', 'Hana Sato', 'Data and ML enthusiast. Turning messy data into answers.', ['Python', 'Machine Learning', 'SQL']],
  ['noah', 'noahwilliams', 'Noah Williams', 'Computer science student learning web development.', ['HTML', 'CSS', 'JavaScript']],
  ...morePeople.map(([key, username, full_name, bio, skills]) => [key, username, full_name, bio, skills]),
];
const personRole = { ...personRoles, ...Object.fromEntries(morePeople.map(p => [p[0], { title: p[5], subtitle: p[6], availability: p[7] }])) };
const U = { shiny: DEMO_USER.id };
const profiles = [{
  id: DEMO_USER.id, username: DEMO_USER.username, full_name: DEMO_USER.full_name, display_name: DEMO_USER.full_name,
  avatar_url: DEMO_USER.avatar_url, banner_url: 'shiny-banner.png', setup: true, admin: true, points: 1840, uemail: DEMO_USER.email,
  aboutme: { title: 'Lead Designer', subtitle: 'UI/UX and Product', bio: 'Lead designer on Colliseam. I design products where people find each other and build things together.' },
  skills: ['UI/UX Design', 'Figma', 'Design Systems', 'Prototyping', 'Product Management', 'React'],
  website: 'https://shiningyu.com', availability: { status: 'available', hours: '10-20 hrs/week' },
  connections: [{ name: 'Portfolio', url: 'https://shiningyu.com' }, { name: 'GitHub', url: 'https://github.com/shiny0907' }], posts_saved: [], comments_saved: [], list_posts: [], list_comments: [],
  created_at: ago(400), updated_at: ago(2),
}];
for (const [key, username, full_name, bio, skills] of people) {
  U[key] = uuid();
  profiles.push({
    id: U[key], username, full_name, display_name: full_name, avatar_url: `${key}.svg`, banner_url: `${key}-banner.png`, setup: true, admin: false,
    points: 200 + Math.floor((username.length * 137) % 1500), uemail: `${username.replace('.', '')}@example.com`, aboutme: { title: personRole[key]?.title || '', subtitle: personRole[key]?.subtitle || '', bio }, skills,
    website: null, availability: personRole[key]?.availability || { status: 'available' },
    // made-up links; example.com so they never point at a real person
    connections: username.length % 2 ? [{ name: 'Portfolio', url: `https://example.com/${username}` }] : [{ name: 'GitHub', url: `https://example.com/gh/${username}` }, { name: 'LinkedIn', url: `https://example.com/in/${username}` }], posts_saved: [], comments_saved: [], list_posts: [], list_comments: [],
    created_at: ago(380 - username.length * 9), updated_at: ago(5),
  });
}
const P = Object.fromEntries(profiles.map(p => [p.id, p]));
// project alerts (Settings > Notifications): roles people watch
const watch = (username, alerts) => { const p = profiles.find(x => x.username === username); if (p) p.settings = { ...(p.settings || {}), alerts }; };
watch(DEMO_USER.username, ['Product Designer', 'Data Visualization']);
watch('bencarter', ['UX Researcher', 'Product Designer']);
const users = profiles.map(p => ({ id: p.id, username: p.username, email: p.uemail, status: 'active', subscription: p.id === U.shiny ? 'pro' : 'free', num_prompts: 0, total_tokens_used: '0', estimated_costs: '0', role_id: p.admin ? 'role-admin' : 'role-user', metadata: {}, last_active: ago(0, 1), created_at: p.created_at, updated_at: p.updated_at }));
const roles = [
  { id: 'role-admin', name: 'admin', description: 'Administrator', permissions: { all: true }, created_at: ago(400), updated_at: ago(400) },
  { id: 'role-user', name: 'user', description: 'Member', permissions: {}, created_at: ago(400), updated_at: ago(400) },
];
const subscriptions = [{ user_id: U.shiny, tier: 'pro', status: 'active', payment_date: ago(10), next_billing_date: later(20) }];
const user_follows = [];
let fid = 1;
const follow = (a, b, d) => user_follows.push({ id: fid++, follower_id: U[a], followed_id: U[b], created_at: ago(d) });
['maya', 'diego', 'priya', 'amara', 'sofia', 'leo', 'hana'].forEach((k, i) => follow('shiny', k, 60 + i * 5));
['maya', 'diego', 'priya', 'jordan', 'amara', 'leo', 'sofia', 'ethan', 'hana', 'noah'].forEach((k, i) => follow(k, 'shiny', 50 + i * 4));
follow('maya', 'amara', 30); follow('diego', 'priya', 40); follow('jordan', 'diego', 12); follow('noah', 'maya', 8);
followShiny.forEach((k, i) => follow(k, 'shiny', 3 + i * 4));
shinyFollows.forEach((k, i) => follow('shiny', k, 2 + i * 6));
{
  const seen = new Set(user_follows.map(f => `${f.follower_id}>${f.followed_id}`));
  followPairs(Object.keys(U).filter(k => k !== 'shiny')).forEach(([a, b], i) => {
    if (seen.has(`${U[a]}>${U[b]}`)) return;
    seen.add(`${U[a]}>${U[b]}`);
    follow(a, b, 1 + (i % 90));
  });
}

// ---------- projects ----------
const projectDefs = [
  ['StudySync', 'shiny', 'A study-group planner for college students: match schedules, book rooms and keep notes in one place.', ['Education', 'Web App', 'Productivity'], ['Frontend Developer', 'UX Researcher'], 'maya diego priya amara jordan'],
  ['TrailMate', 'leo', 'Find hiking partners near you, plan routes together and share trail conditions in real time.', ['Mobile', 'Outdoors', 'Social'], ['iOS Developer', 'UI Designer'], 'shiny ethan sofia'],
  ['PixelPantry', 'maya', 'Turn what is in your fridge into recipes. Snap a photo, get three ideas and a shopping list.', ['AI', 'Food', 'Mobile'], ['ML Engineer', 'Backend Developer'], 'shiny hana priya'],
  ['Beatboard', 'sofia', 'A shared canvas where producers drop loops, comment on timing and build tracks together.', ['Music', 'Collaboration', 'Web Audio'], ['Audio Developer'], 'leo noah'],
  ['CampusMarket', 'diego', 'A safe marketplace for students to buy, sell and swap textbooks and dorm gear.', ['Marketplace', 'Students', 'Next.js'], ['Designer', 'QA Tester'], 'jordan priya noah'],
  ['EcoTrack', 'hana', 'Track your carbon footprint with simple daily check-ins and friendly team challenges.', ['Sustainability', 'Data', 'Health'], ['Data Visualization', 'Frontend Developer'], 'amara ethan'],
  ['Lumen Notes', 'priya', 'A markdown notes app that links ideas automatically, so your notes become a map.', ['Productivity', 'Open Source'], ['Rust Developer'], 'diego jordan shiny'],
  ...moreProjects,
];
const HOURS_NEEDED = ["Up to 5 hrs/week","5-10 hrs/week","10-20 hrs/week","20-30 hrs/week"];
const projects = [], project_members = [];
let pmid = 1;
projectDefs.forEach(([name, owner, description, tags, looking, members], i) => {
  const id = i + 1;
  projects.push({ id, name, description, owner: U[owner], owner_username: P[U[owner]].username, private: false, tags, looking_for: looking.map(role => ({ role, count: 1 })), avatar_url: `projects/${id}/avatar.png`, thumbnail_url: `projects/${id}/thumbnail.png`, on_github: i % 2 === 0, repo_id: null, repo_name: null, budget: null, bannedUsers: [], roles: [], status: 'recruiting', hours_needed: HOURS_NEEDED[i % HOURS_NEEDED.length], invite_code: { StudySync: 'study-k7f2', CampusMarket: 'campus-q8m1' }[name] || null, created_at: ago(300 - i * 30) });
  project_members.push({ id: pmid++, project_id: id, project_name: name, user_id: U[owner], role: 'owner', custom_role: null, created_at: ago(300 - i * 30) });
  members.split(' ').forEach((m, j) => project_members.push({ id: pmid++, project_id: id, project_name: name, user_id: U[m], role: j === 0 && owner === 'shiny' ? 'admin' : 'member', custom_role: null, created_at: ago(280 - i * 30 - j * 3) }));
});
// StudySync's custom roles (Project settings > Roles): a design lead who runs channels and announcements,
// and a tech lead who runs channels and reviews requests to join
projects[0].roles = [
  { id: 'r-design', name: 'Design lead', color: '#B794F6', perms: ['channels', 'announcements'] },
  { id: 'r-tech', name: 'Tech lead', color: '#68D391', perms: ['channels', 'requests'] },
];
project_members.find(m => m.project_id === 1 && m.user_id === U.amara).custom_role = 'r-design';
project_members.find(m => m.project_id === 1 && m.user_id === U.diego).custom_role = 'r-tech';
// a couple of projects that aren't taking people, so Discover's status filter has something to hide
projects[4].status = 'full';
projects[6].status = 'finished';

// "Worked with": teammates vouching for each other (profile > Worked with)
const endorsements = [
  { id: 1, from_id: U.maya, to_id: U.shiny, project_id: 1, project_name: 'StudySync', note: 'Shining turns a messy brief into a clear flow in a day. Every handoff came with specs I could build from without asking.', created_at: ago(12) },
  { id: 2, from_id: U.diego, to_id: U.shiny, project_id: 1, project_name: 'StudySync', note: 'Best designer I have shipped with. Fast feedback, and always open to what is hard to build.', created_at: ago(30) },
  { id: 3, from_id: U.shiny, to_id: U.maya, project_id: 1, project_name: 'StudySync', note: 'Maya keeps the whole team moving. Her design system work saved us weeks.', created_at: ago(20) },
];
const user_blocks = [];

// StudySync, the demo's own project, gets a full workspace
const project_categories = [
  { id: 1, project_id: 1, project_name: 'StudySync', category_name: 'General', category_id: 'cat-general', creator: U.shiny, created_at: ago(300) },
  { id: 2, project_id: 1, project_name: 'StudySync', category_name: 'Design', category_id: 'cat-design', creator: U.shiny, created_at: ago(299) },
  { id: 3, project_id: 1, project_name: 'StudySync', category_name: 'Development', category_id: 'cat-dev', creator: U.shiny, created_at: ago(299) },
];
const ch = (id, cat, name, type) => ({ id, project_id: 1, project_name: 'StudySync', channel_parent: cat, channel_name: name, channel_type: type, channel_id: `ch-${id}`, creator: U.shiny, created_at: ago(298), updated_at: ago(3) });
const project_channels = [
  // Dashboard, Announcements, Feed and Calendar are fixed links in the sidebar, not channels
  ch(3, 1, 'general', 'chat'),
  ch(4, 2, 'Moodboard', 'sticky notes'), ch(5, 2, 'design-feedback', 'chat'), ch(6, 2, 'Design Discussion', 'Discussion'),
  ch(7, 3, 'Sprint Board', 'Kanban'), ch(8, 3, 'dev-chat', 'chat'),
];
for (let i = 2; i <= projects.length; i++) {
  const n = projects[i - 1].name, base = i * 10;
  project_categories.push({ id: base, project_id: i, project_name: n, category_name: 'General', category_id: `cat-${i}`, creator: projects[i - 1].owner, created_at: ago(200) });
  project_channels.push({ id: base, project_id: i, project_name: n, channel_parent: base, channel_name: 'general', channel_type: 'chat', channel_id: `ch-${base}`, creator: projects[i - 1].owner, created_at: ago(200), updated_at: ago(4) });
  project_channels.push({ id: base + 1, project_id: i, project_name: n, channel_parent: base, channel_name: 'Tasks', channel_type: 'Kanban', channel_id: `ch-${base + 1}`, creator: projects[i - 1].owner, created_at: ago(200), updated_at: ago(4) });
}
const project_discussions = [
  { id: 1, project_id: 1, category_parent: 2, channel_parent: 'ch-6', discussion_id: 'disc-1', discussion_name: 'Onboarding flow: 3 steps or 5?', description: 'I mocked both versions. The 3-step one skips the schedule import. Which do we test first?', creator_id: U.shiny, chat_relation: 101, created_at: ago(12) },
  { id: 2, project_id: 1, category_parent: 2, channel_parent: 'ch-6', discussion_id: 'disc-2', discussion_name: 'Dark mode colors', description: 'Our blue fails contrast on the dark cards. Proposing #4178E6 for buttons and #8FB4FF for text links.', creator_id: U.maya, chat_relation: 102, created_at: ago(6) },
  { id: 3, project_id: 1, category_parent: 2, channel_parent: 'ch-6', discussion_id: 'disc-3', discussion_name: 'User interview takeaways', description: 'Notes from 8 interviews. Biggest pain: nobody knows when everyone is free.', creator_id: U.amara, chat_relation: 103, created_at: ago(20) },
];
const announcements = [
  { id: uuid(), project_id: 1, user_id: U.shiny, content: 'Design handoff for the Rooms page is in Figma. Devs, check the specs tab before you start.', created_at: ago(1, 3) },
  { id: uuid(), project_id: 1, user_id: U.shiny, content: 'Welcome Jordan to the team! He is joining on the frontend.', created_at: ago(9) },
  { id: uuid(), project_id: 1, user_id: U.diego, content: 'Sprint 6 is live. Demo day is Friday at 7pm.', created_at: ago(4) },
];

// sticky notes on the Moodboard
const notes = [
  ['Problem', 'Students waste a week every semester just finding a time everyone can meet.', 'purple', 40, 40],
  ['Goal', 'Make a study group in under 2 minutes, from invite to first booked room.', 'blue', 340, 40],
  ['Feeling', 'Calm, organized, friendly. Not another corporate calendar.', 'default', 640, 40],
  ['Colors', 'Dark base #0F0F10, brand blue #4178E6, soft blue #8FB4FF.', 'blue', 40, 300],
  ['Type', 'Outfit for headings, Inter for body. Big bold welcome text.', 'default', 340, 300],
  ['Idea', 'Show overlapping free time as a heat map on the week view.', 'red', 640, 300],
  ['Research', '6 of 8 students said they use group chats to plan, and hate it.', 'purple', 940, 40],
  ['To explore', 'Room booking API from the library? Ask Priya.', 'red', 940, 300],
  ['Inspiration', 'Calm planner layouts: https://dribbble.com/tags/study_planner', 'yellow', 1240, 40],
  ['', 'Ship the matching screen first. Rooms can wait.', 'green', 1240, 300],
];
const stickyText = { id: 100, channel_parent: 4, title: "", content: "StudySync moodboard", color: "sticky-white", style: { kind: "text", size: 32 }, x: 40, y: -40, width: 420, height: 48, is_pinned: false, is_edited: false, creator: U.shiny, created_at: ago(31) };
const project_stickynotes = notes.map(([title, content, c, x, y], i) => ({ id: i + 1, channel_parent: 4, title, content, color: `sticky-${c}`, header: `${c}-stickyheader`, hover: `${c}-stickyhover`, x, y, width: 260, height: 200, is_pinned: i < 2, is_edited: false, creator: [U.shiny, U.maya, U.amara][i % 3], created_at: ago(30 - i) })).concat(stickyText);

// kanban
const kanban_board = [{ id: 1, project_id: 1, channel_id: 7, title: 'Sprint Board', description: 'Sprint 6: rooms and scheduling', created_at: ago(40), updated_at: ago(1) }];
const kanban_column = [['To Do', '#6B7280'], ['In Progress', '#4178E6'], ['Review', '#F59E0B'], ['Done', '#22C55E']].map(([title, color], i) => ({ id: i + 1, board_id: 1, title, color, position: i, created_at: ago(40), updated_at: ago(1) }));
const kanban_tag = [['Design', '#A855F7'], ['Frontend', '#4178E6'], ['Backend', '#22C55E'], ['Research', '#F59E0B'], ['Bug', '#EF4444']].map(([name, color], i) => ({ id: i + 1, board_id: 1, name, color, created_at: ago(40) }));
const taskDefs = [
  ['Design the Rooms page', 'High-fidelity screens for browsing and booking study rooms, light and dark.', 2, 'high', [1], ['shiny', 'maya'], 2],
  ['Weekly availability heat map', 'Show when everyone in the group is free as a heat map on the week view.', 2, 'high', [1, 2], ['shiny', 'diego'], 4],
  ['Hook up room booking API', 'Connect to the library booking system and cache results.', 1, 'medium', [3], ['priya'], 6],
  ['Onboarding flow usability test', 'Test the 3-step and 5-step onboarding with 5 students each.', 1, 'medium', [4], ['amara', 'shiny'], 8],
  ['Group invite links', 'Shareable invite link that drops people straight into the group.', 0, 'medium', [2, 3], ['jordan'], 10],
  ['Notification settings screen', 'Let users pick which reminders they get.', 0, 'low', [1], ['maya'], 12],
  ['Fix timezone bug in calendar', 'Events shift by an hour for users outside Eastern time.', 2, 'high', [2, 5], ['diego'], 1],
  ['Design system: buttons and inputs', 'Finalize button, input and dropdown components with all states.', 3, 'medium', [1], ['shiny'], -5],
  ['Set up database tables', 'Groups, members, sessions and rooms with row level security.', 3, 'high', [3], ['priya'], -9],
  ['Landing page copy', 'Short, friendly copy for the landing page hero and features.', 3, 'low', [4], ['amara'], -12],
  ['Empty states', 'Illustrations and copy for no groups, no sessions and no rooms yet.', 0, 'low', [1], ['shiny'], 15],
  ['Session notes editor', 'Rich text notes attached to each study session.', 1, 'medium', [2], ['jordan', 'diego'], 7],
];
const kanban_task = [], kanban_task_tag = [], kanban_task_assignee = [];
const colPos = [0, 0, 0, 0];
taskDefs.forEach(([title, description, col, priority, tags, who, due], i) => {
  const id = i + 1;
  kanban_task.push({ id, board_id: 1, column_id: col + 1, title, description, priority, status: ['todo', 'in-progress', 'review', 'done'][col], position: colPos[col]++, due_date: due >= 0 ? later(due) : ago(-due), created_at: ago(30 - i), updated_at: ago(1) });
  tags.forEach(t => kanban_task_tag.push({ task_id: id, tag_id: t }));
  who.forEach(w => kanban_task_assignee.push({ task_id: id, user_id: U[w], assigned_at: ago(20 - i) }));
});
// small boards for the other projects
for (let i = 2; i <= projects.length; i++) {
  const b = i, base = i * 10;
  kanban_board.push({ id: b, project_id: i, channel_id: base + 1, title: 'Tasks', description: null, created_at: ago(100), updated_at: ago(3) });
  ['To Do', 'In Progress', 'Done'].forEach((t, j) => kanban_column.push({ id: base + j, board_id: b, title: t, color: ['#6B7280', '#4178E6', '#22C55E'][j], position: j, created_at: ago(100) }));
}
const extra = [[2, 'Trail map screen', 'shiny'], [2, 'Offline maps research', 'ethan'], [3, 'Fridge scan flow', 'shiny'], [3, 'Recipe ranking model', 'hana']];
extra.forEach(([p, title, who], j) => {
  const id = 100 + j;
  kanban_task.push({ id, board_id: p, column_id: p * 10 + (j % 2), title, description: null, priority: 'medium', status: j % 2 ? 'in-progress' : 'todo', position: j, due_date: later(5 + j * 3), created_at: ago(10), updated_at: ago(2) });
  kanban_task_assignee.push({ task_id: id, user_id: U[who], assigned_at: ago(9) });
});

// ---------- chats ----------
const chats = [], chat_participants = [], chat_messages = [];
let cpid = 1;
const chat = (id, type, extraCols, who) => {
  chats.push({ id, type, name: null, created_at: ago(90), updated_at: ago(0, 1), project_id: null, channel_id: null, discussion_parent: null, ...extraCols });
  who.forEach(w => chat_participants.push({ id: cpid++, chat_id: id, user_id: U[w], chat_type: type, created_at: ago(90) }));
};
// one message, or a few sent one after another (a minute apart); h is in hours, so 5.5 is five and a half hours ago.
// Only the last of a few counts as unread, so the numbers in the sidebar stay believable.
const say = (chatId, who, content, d, h) => [content].flat().forEach((text, i, all) => {
  const at = ago(d, h - i / 60);
  chat_messages.push({ id: uuid(), chat_id: chatId, sender_id: U[who], content: text, created_at: at, updated_at: at, read: d > 0, is_edit: false, attachments: null, metadata: null, reply_to: null, message_read_status: i < all.length - 1 ? [{ user_id: U.shiny }] : null });
});
chat(21, 'direct_message', {}, ['shiny', 'maya']);
say(21, 'maya', ['Hey! Saw the new Rooms page mockups.', 'The booking sheet is so clean.'], 0, 5.3);
say(21, 'shiny', 'Thank you! I went back and forth on the bottom sheet vs a modal.', 0, 5.1);
say(21, 'maya', ['Bottom sheet for sure.', 'It just feels right on a phone.', 'Can I borrow your card component for PixelPantry?'], 0, 4.4);
say(21, 'shiny', ['Of course, it is in the shared library now.', 'Grab the dark variant.'], 0, 4.2);
say(21, 'maya', 'You are the best. Coffee on me Friday.', 0, 3);
{ // a reply and a couple of reactions, so the chat shows them
  const m21 = text => chat_messages.find(m => m.chat_id === 21 && m.content.startsWith(text));
  m21('Of course').reply_to = m21('Can I borrow').id;
  m21('You are the best').attachments = { reactions: [{ user_id: U.shiny, emoji: '❤️', created_at: ago(0, 3) }] };
  m21('The booking sheet').attachments = { reactions: [{ user_id: U.shiny, emoji: '🙌', created_at: ago(0, 5.2) }] };
}
chat(22, 'direct_message', {}, ['shiny', 'diego']);
say(22, 'diego', ['Heat map is working with real data now.', 'Want to see it?'], 1, 2.6);
say(22, 'shiny', ['Yes!!', 'Send me a link.'], 1, 2.4);
say(22, 'diego', 'localhost only for now, I will deploy a preview tonight', 1, 1.2);
say(22, 'shiny', ['Just looked, it is great.', 'One thing: the empty hours blend with the background.', 'Can you make them a bit darker?'], 0, 9);
chat(23, 'direct_message', {}, ['shiny', 'amara']);
say(23, 'amara', ['Interview notes are up in the Design Discussion.', '8 students total.'], 2, 4);
say(23, 'shiny', ['Amazing, reading them now.', 'The group chat finding is huge.'], 2, 3.4);
say(23, 'amara', 'Right? Everyone hates planning in group chats.', 2, 3.2);
chat(24, 'direct_message', {}, ['shiny', 'leo']);
say(24, 'leo', ['Any chance you could look at the TrailMate map screen?', 'Something feels off.'], 3, 6);
say(24, 'shiny', ['The pins are fighting the trail lines.', 'Try one accent color and gray for the rest.'], 3, 5);
say(24, 'leo', ['Oh wow', 'That is so much better. Thanks!'], 3, 4);
chat(25, 'direct_message', {}, ['shiny', 'jordan']);
say(25, 'jordan', ['Thanks for accepting my request to join StudySync!', 'Where should I start?'], 9, 2);
say(25, 'shiny', ['Welcome!', 'Start with the invite links task on the Sprint Board, and ping Diego with questions.'], 9, 1);
chat(26, 'direct_message', {}, ['shiny', 'priya']);
say(26, 'priya', ['Tables are done.', 'RLS is on for groups and sessions.'], 5, 3);
say(26, 'shiny', ['Legend.', 'I will update the flows to match the new fields.'], 5, 2);
chat(27, 'group', { name: 'Design crew' }, ['shiny', 'maya', 'amara', 'sofia']);
say(27, 'sofia', ['Design crew!', 'Portfolio review this weekend?'], 0, 7);
say(27, 'amara', 'Saturday works for me', 0, 6.4);
say(27, 'shiny', ['Saturday 2pm?', 'I will bring the Figma files.'], 0, 6.2);
// project channel chats
chat(3, 'project_chat', { project_id: 1, channel_id: 'ch-3' }, []);
say(3, 'shiny', ['Morning team!', 'Sprint 6 goals: rooms page, heat map and invite links.'], 1, 9);
say(3, 'diego', 'On the heat map today.', 1, 8.4);
say(3, 'priya', ['Booking API keys came through from the library.', 'I put them in the shared vault.'], 1, 7.2);
say(3, 'jordan', 'Starting on invite links, will push a draft by tonight.', 1, 6.1);
say(3, 'maya', ['Notification settings mockups are in Figma.', 'Tell me if anything looks off.'], 0, 4);
chat(5, 'project_chat', { project_id: 1, channel_id: 'ch-5' }, []);
say(5, 'maya', 'Is the new card radius 12 or 16?', 2, 5.2);
say(5, 'shiny', ['16 on big cards, 12 on small ones.', 'It is in the style guide.'], 2, 5);
chat(8, 'project_chat', { project_id: 1, channel_id: 'ch-8' }, []);
say(8, 'diego', ['Heads up: I renamed the sessions table columns.', 'Pull before you run migrations.'], 3, 2);
say(8, 'priya', 'Thanks, updating the API now.', 3, 1);
for (const [i, d] of project_discussions.entries()) {
  chat(101 + i, 'discussion', { project_id: 1, discussion_parent: d.id }, ['shiny', 'maya', 'amara', 'diego']);
}
say(101, 'amara', 'I would test the 3-step one first. Fewer steps, fewer drop-offs.', 11, 3);
say(101, 'diego', 'The schedule import is the magic though. Can it be optional in step 3?', 11, 2);
say(101, 'shiny', 'Good idea. Optional import on step 3, skip button visible. Updating the mockup.', 10, 8);
say(102, 'shiny', 'Agree on both. Updating the style guide tonight.', 5, 6);
say(103, 'maya', 'The heat map idea came straight from this. Love it.', 19, 4);

// ---------- community posts ----------
const tags = [...['Design', 'UI/UX', 'React', 'Next.js', 'Career', 'Figma', 'Feedback', 'Open Source', 'Python', 'Game Dev'].map((n, i) => [n, [342, 289, 251, 198, 176, 165, 140, 96, 88, 61][i]]), ...moreTags].map(([name, n], i) => ({ id: `tag-${i + 1}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), num_posts: n, description: tagInfo[name]?.[0] || null, num_followers: tagInfo[name]?.[1] || 0, created_at: ago(300) }));
// demo only: which tags people follow (the real app keeps this behind toggle_tag_follow)
const tag_follows = shinyTags.map((name, i) => ({ id: i + 1, user_id: U.shiny, tag_id: tags.find(t => t.name === name).id, created_at: ago(30 + i) }));
const postDefs = [
  ['shiny', 'How I built a design system for a team of 7', 'Tips & Tricks', 'We had three different buttons and five shades of blue. Here is how we cleaned it up: one source of truth in Figma, tokens for color and spacing, and a weekly 15 minute design check with the developers.', ['Design', 'Figma'], 2],
  ['maya', 'Feedback on my recipe app onboarding?', 'Critique Help', 'First time designing a camera flow. Does the "snap your fridge" step feel clear? Be honest!', ['Feedback', 'UI/UX'], 1],
  ['diego', 'Next.js server actions changed how I build forms', 'Discussion', 'No more API routes for every form. Validation on the server, progressive enhancement for free. Anyone else switched?', ['Next.js', 'React'], 3],
  ['amara', '5 questions I ask in every user interview', 'Tips & Tricks', '1. Tell me about the last time you... 2. What did you try before? 3. What was the hardest part? 4. What would make it easy? 5. Who else should I talk to?', ['UI/UX', 'Career'], 5],
  ['leo', 'TrailMate is looking for an iOS developer', 'Update', 'We are building a hiking buddy app and need someone who knows MapKit. Remote, about 8 hours a week.', ['Game Dev'], 6],
  ['jordan', 'Just joined my first real project team!', 'General', 'After months of solo tutorials I finally joined StudySync. Working with designers is a whole new world. Thanks Colliseam!', ['Career'], 8],
  ['hana', 'What is the best way to learn SQL in 2025?', 'Question', 'I know pandas but joins still confuse me. Courses, books, or just build something?', ['Python'], 9],
  ['priya', 'Row level security, explained with pizza', 'Tips & Tricks', 'Everyone can see the menu. Only you can see your order. Only the kitchen can change it. That is RLS.', ['Open Source'], 11],
  ['sofia', 'Beatboard logo explorations', 'Critique Help', 'Three directions: waveform, grid and the B monogram. Which one feels like music to you?', ['Design', 'Feedback'], 13],
];
const firstPosts = postDefs.length;
postDefs.push(...morePosts);
// pictures from demo/seed-images.mjs: one post with 1, two with 3, one with 4
const postPhotos = {
  // "text: ..." entries add text between the photos, like a Threads post written in parts
  'post-1': ['ds-colors', 'ds-buttons', 'text: Step 2 was spacing and type. Every gap is a multiple of 4, and there are only six text sizes. Developers stopped asking "is this 14 or 15px?"', 'ds-spacing', 'ds-type', 'text: **What changed:** new screens take half the time to build, and design reviews are about ideas now, not pixels. If you want the Figma file, reply and I will share it.'],
  'post-2': ['pantry-welcome', 'pantry-snap', 'pantry-results'],
  'post-5': ['trailmate-map'],
  'post-9': ['beatboard-waveform', 'beatboard-grid', 'beatboard-monogram'],
};
const posts = [], content_blocks = [], post_tags = [], post_likes = [], comments = [], media = [], bookmarks = [];
postDefs.forEach(([who, title, type, body, ptags, d], i) => {
  const id = `post-${i + 1}`;
  const likers = Object.keys(U).filter((k, j) => k !== who && (j + i) % 3 !== 0);
  posts.push({ id, user_id: U[who], title, description: body, type, like_count: likers.length * 3 + i, comment_count: 0, share_count: i, bookmark_count: i % 4, created_at: ago(d, i), updated_at: ago(d, i) });
  content_blocks.push({ id: uuid(), post_id: id, type: 'text', content: body, position: 0, created_at: ago(d) });
  (postPhotos[id] || []).forEach((name, j) =>
    content_blocks.push(
      name.startsWith('text: ')
        ? { id: uuid(), post_id: id, type: 'text', content: name.slice(6), position: j + 1, created_at: ago(d) }
        : { id: uuid(), post_id: id, type: 'image', content: `http://localhost:54321/storage/v1/object/public/seed/${name}.svg`, position: j + 1, created_at: ago(d) },
    ),
  );
  ptags.forEach(n => post_tags.push({ post_id: id, tag_id: tags.find(t => t.name === n).id }));
  likers.forEach(k => post_likes.push({ id: uuid(), post_id: id, user_id: U[k], created_at: ago(d) }));
});
const cm = (post, who, content, d) => comments.push({ id: uuid(), post_id: post, user_id: U[who], content, parent_id: null, reply_level: 0, created_at: ago(d) });
cm('post-1', 'maya', 'The weekly 15 minute check is genius. Stealing this.', 1); cm('post-1', 'diego', 'As one of the devs: this saved us so much back and forth.', 1);
cm('post-2', 'shiny', 'Clear! Maybe show an example photo before the camera opens.', 0); cm('post-2', 'amara', 'Agree with Shiny, an example lowers the fear of doing it wrong.', 0);
cm('post-3', 'priya', 'Switched last month, never going back.', 2); cm('post-3', 'jordan', 'Is there a good tutorial?', 2);
cm('post-4', 'shiny', 'Number 2 gets the best answers every time.', 4); cm('post-4', 'hana', 'Saving this for my class project.', 4);
cm('post-5', 'ethan', 'I have MapKit experience, sending a request!', 5); cm('post-5', 'shiny', 'Ethan would be perfect for this.', 5);
cm('post-6', 'shiny', 'So happy to have you on the team!', 7); cm('post-6', 'diego', 'Welcome aboard!', 7);
cm('post-7', 'priya', 'Build something you care about. Joins click fast that way.', 8); cm('post-7', 'noah', 'Following, same question.', 8);
cm('post-8', 'jordan', 'Finally I understand RLS.', 10); cm('post-8', 'diego', 'The kitchen part is perfect.', 10);
cm('post-9', 'shiny', 'The grid one. It feels like a sequencer.', 12); cm('post-9', 'leo', 'Waveform for me!', 12);
moreReplies.forEach(([post, who, content, d]) => cm(typeof post === 'number' ? `post-${firstPosts + post + 1}` : post, who, content, d));
// newest replies last, and each post counts its own replies
comments.sort((a, b) => a.created_at.localeCompare(b.created_at));
posts.forEach(p => (p.comment_count = comments.filter(c => c.post_id === p.id).length));
bookmarks.push({ id: uuid(), post_id: 'post-4', user_id: U.shiny, created_at: ago(3) }, { id: uuid(), post_id: 'post-8', user_id: U.shiny, created_at: ago(9) });

// ---------- notifications ----------
let nid = 1;
const note = (type, creator, title, content, d, extraCols = {}) => ({ id: nid++, type, receiver_id: U.shiny, creator_id: U[creator], title, content, is_read: d > 1, is_archived: false, archived_at: null, priority: 'medium', created_at: ago(d, nid), updated_at: ago(d), entity_id: null, entity_type: null, image_url: 'http://localhost:54321/storage/v1/object/public/avatars/' + P[U[creator]].avatar_url, action_url: null, metadata: { username: P[U[creator]].username, avatar_url: P[U[creator]].avatar_url }, read_at: null, ...extraCols });
const notifications = [
  note('follow', 'noah', 'New follower', 'noahwilliams started following you', 0),
  note('like', 'maya', 'New like', 'mayachen liked your post "How I built a design system for a team of 7"', 0, { entity_id: 'post-1', entity_type: 'post' }),
  note('reply', 'diego', 'New reply', 'diego.dev replied to your post', 1, { entity_id: 'post-1', entity_type: 'post' }),
  note('project_request', 'ethan', 'Project request', 'ethanpark asked to join StudySync', 1, { entity_id: '1', entity_type: 'project' }),
  note('task_assigned', 'diego', 'Task assigned', 'You were assigned "Weekly availability heat map"', 2, { entity_id: '2', entity_type: 'task' }),
  note('mention', 'amara', 'Mentioned you', 'amaraux mentioned you in Design Discussion', 3, { action_url: `/project/StudySync/Design/Design%20Discussion/?type=Discussion&id=${btoa('6')}` }),
  note('follow', 'hana', 'New follower', 'hanasato started following you', 5),
  note('project_match', 'hana', 'Project alert', 'EcoTrack opened a role you watch: Data Visualization', 4, { entity_id: '6', entity_type: 'project', action_url: '/project/EcoTrack' }),
];

// ---------- joining projects ----------
// the role someone applies for rides along as a last "Role: ..." answer (the table has no role column)
const project_questionaire = projects.map((p, i) => {
  const [msg, questions] = questionnaires[p.name] || ['', []];
  return { id: i + 1, project_id: p.id, project_name: p.name, msg_from_owner: msg, questions, responses: {}, statuses: {}, created_at: p.created_at, updated_at: p.created_at };
});
const project_questionaire_responses = pendingRequests.map(([who, role, answers, d], i) => ({
  id: i + 1, questionaire_id: 1, project_id: 1, project_name: 'StudySync', user_id: U[who], answers: [...answers, `Role: ${role}`], status: 'pending', created_at: ago(d, i), updatedAt: ago(d, i),
}));

// ---------- other ----------
const communities = [
  { id: 1, name: 'Designers', description: 'UI, UX, brand and motion. Share work, get feedback.', owner: U.shiny, bynexus: true, verified: true, icon_image: 'communities/designers.png', banner: 'communities/designers-banner.png', list_members: Object.values(U).slice(0, 8), list_moderators: [U.shiny, U.maya], list_posts: [], links: {}, medals: {}, connections: {}, website: null, created_at: ago(350) },
  { id: 2, name: 'Web Developers', description: 'React, Next.js, Node and everything web.', owner: U.diego, bynexus: true, verified: true, icon_image: 'communities/webdev.png', banner: null, list_members: Object.values(U), list_moderators: [U.diego], list_posts: [], links: {}, medals: {}, connections: {}, website: null, created_at: ago(340) },
  { id: 3, name: 'First Projects', description: 'For students looking for their first team.', owner: U.jordan, bynexus: false, verified: false, icon_image: 'communities/first.png', banner: null, list_members: Object.values(U).slice(3), list_moderators: [U.jordan], list_posts: [], links: {}, medals: {}, connections: {}, website: null, created_at: ago(200) },
];
const top_topics = [['Web Apps', 128], ['AI', 96], ['Mobile', 84], ['Games', 61], ['Open Source', 47], ['Education', 39]].map(([topic_name, n], i) => ({ id: i + 1, topic_name, num_projects: String(n), link: `/explore?topic=${encodeURIComponent(topic_name)}` }));
const user_data_points = [
  { id: uuid(), user_id: U.shiny, metric_type: 'interests', metric_value: { tags: ['Design', 'UI/UX', 'Figma', 'React'] }, created_at: ago(30), updated_at: ago(1) },
];

export const seed = {
  profiles, users, roles, subscriptions, user_follows, projects, project_members, project_categories, project_channels,
  project_discussions, announcements, project_stickynotes, kanban_board, kanban_column, kanban_tag, kanban_task,
  kanban_task_tag, kanban_task_assignee, chats, chat_participants, chat_messages, tags, posts, content_blocks, post_tags,
  post_likes, comments, media, bookmarks, notifications, communities, top_topics, user_data_points, tag_follows,
  project_questionaire, project_questionaire_responses, endorsements, user_blocks,
};

// ---------- database functions the app calls ----------
const withProfile = (rows, db, key = 'user_id') => rows.map(r => ({ ...r, ...(() => { const p = db.profiles.find(x => x.id === r[key]); return p ? { username: p.username, full_name: p.full_name, avatar_url: p.avatar_url } : {}; })() }));
export const rpc = {
  get_posts: (a, db) => {
    if (a.cursor_oldest) return [];
    let list = db.posts.slice();
    const q = String(a.search_query || '').toLowerCase();
    if (q) list = list.filter(p => (p.title + ' ' + (p.description || '')).toLowerCase().includes(q));
    if (a.includes_all_tags?.length) list = list.filter(p => a.includes_all_tags.every(n => db.post_tags.some(pt => pt.post_id === p.id && db.tags.find(t => t.id === pt.tag_id)?.name === n)));
    list.sort((x, y) => (a.sort_by === 'like_count' ? (y.like_count || 0) - (x.like_count || 0) : String(y.created_at || '').localeCompare(String(x.created_at || ''))));
    return list.slice(0, a.result_limit || 20).map(p => {
      const u = db.profiles.find(x => x.id === p.user_id) || {};
      return {
        post_id: p.id, is_self: p.user_id === DEMO_USER.id, username: u.username, display_name: u.full_name, profile_picture: u.avatar_url,
        user_about: u.aboutme || {}, user_followers: db.user_follows.filter(f => f.followed_id === u.id).length, user_following: db.user_follows.filter(f => f.follower_id === u.id).length,
        user_skills: u.skills || [], user_points: u.points || 0,
        tags: db.post_tags.filter(pt => pt.post_id === p.id).map(pt => db.tags.find(t => t.id === pt.tag_id)?.name).filter(Boolean),
        date_created: p.created_at, type: p.type, title: p.title, content: p.description ?? db.content_blocks.find(c => c.post_id === p.id && c.type === 'text')?.content ?? '', images: db.content_blocks.filter(c => c.post_id === p.id && c.type === 'image').map(c => c.content), display_mode: 'Big',
        vote_stat: p.like_count || 0, number_of_comments: db.comments.filter(c => c.post_id === p.id).length, number_of_views: (p.like_count || 0) * 9 + 40,
      };
    });
  },
  // demo only: who is around (the real app uses Supabase realtime presence)
  demo_presence: () => [
    ['maya', 'active'], ['diego', 'active'], ['amara', 'away'], ['leo', 'dnd'],
    ['priya', 'offline', ago(0, 3)], ['ethan', 'offline', new Date(now - 25 * 60000).toISOString()], ['sofia', 'offline', ago(1)],
    ['hana', 'offline', ago(0, 5)], ['jordan', 'offline', ago(2)], ['noah', 'offline', ago(6)],
  ].filter(([k]) => U[k]).map(([k, status, last_seen]) => ({ user_id: U[k], status, last_seen: last_seen || null })),
  get_personal_post_ids: (a, db) => [{ posts_upvoted: db.post_likes.filter(l => l.user_id === a.target_user).map(l => l.post_id), posts_downvoted: [], posts_saved: db.bookmarks.filter(b => b.user_id === a.target_user).map(b => b.post_id) }],
  is_following: (a, db) => {
    // Called two ways: with both ids, or with just target_username (then the follower is the demo user)
    if (a.target_username) {
      const t = db.profiles.find(p => p.username === a.target_username);
      return !!t && db.user_follows.some(f => f.follower_id === DEMO_USER.id && f.followed_id === t.id);
    }
    return db.user_follows.some(f => f.follower_id === (a.follower_id || a.p_follower_id) && f.followed_id === (a.followed_id || a.p_followed_id));
  },
  get_friends: (a, db) => db.profiles.filter(p => p.id !== DEMO_USER.id).slice(0, 8),
  get_user_feed: (a, db) => withProfile(db.posts, db).sort((x, y) => y.created_at.localeCompare(x.created_at)),
  get_recommended_posts: (a, db) => withProfile(db.posts, db),
  get_personalized_recommendations: (a, db) => db.projects.filter(p => p.owner !== DEMO_USER.id).slice(0, 6),
  get_projects_by_member_count: (a, db) => db.projects.map(p => ({ ...p, member_count: db.project_members.filter(m => m.project_id === p.id).length })).sort((x, y) => y.member_count - x.member_count),
  get_followed_tags: (a, db) => db.tag_follows.filter(f => f.user_id === DEMO_USER.id).map(f => db.tags.find(t => t.id === f.tag_id)).filter(Boolean).slice(0, a.max || 50),
  is_following_tag: (a, db) => { const t = db.tags.find(x => x.name.toLowerCase() === String(a.target_tag || '').toLowerCase()); return !!t && db.tag_follows.some(f => f.user_id === DEMO_USER.id && f.tag_id === t.id); },
  get_tag_details: (a, db) => db.tags.find(t => t.name === a.tag_name || t.id === a.tag_id) || null,
  get_post_content_blocks: (a, db) => db.content_blocks.filter(c => c.post_id === (a.post_id || a.p_post_id)),
  get_user_metrics: () => [],
  search_data: (a, db) => { const q = String(a.search_query || a.query || a.search_term || '').toLowerCase(); return db.profiles.filter(p => (p.username + p.full_name).toLowerCase().includes(q)); },
  search_data_strict: (a, db) => rpc.search_data(a, db),
  insert_content_blocks: (a, db) => {
    const rows = (a.blocks || []).map((b, i) => ({ id: crypto.randomUUID(), created_at: new Date().toISOString(), position: i, ...b }));
    db.content_blocks.push(...rows);
    return rows;
  },
  toggle_reaction: (a, db) => {
    const m = db.chat_messages.find(x => String(x.id) === String(a.message_id_input));
    if (!m) return null;
    const att = m.attachments || {}; const list = att.reactions || [];
    const i = list.findIndex(r => r.user_id === a.user_id_input && r.emoji === a.emoji_input);
    m.attachments = { ...att, reactions: i >= 0 ? list.filter((_, j) => j !== i) : [...list, { user_id: a.user_id_input, emoji: a.emoji_input, created_at: new Date().toISOString() }] };
    return m.attachments.reactions;
  },
  mark_messages_as_read: () => null,
  mark_notification_read: (a, db) => (db.notifications.forEach(n => (a.notification_ids || []).includes(n.id) && Object.assign(n, { is_read: true, read_at: new Date().toISOString() })), null),
  archive_notifications: (a, db) => (db.notifications.forEach(n => (a.notification_ids || []).includes(n.id) && Object.assign(n, { is_archived: true, archived_at: new Date().toISOString() })), null),
  toggle_follow: (a, db) => {
    const t = db.profiles.find(p => p.username === a.target_username);
    if (!t) return false;
    const i = db.user_follows.findIndex(f => f.follower_id === DEMO_USER.id && f.followed_id === t.id);
    if (i >= 0) { db.user_follows.splice(i, 1); return false; }
    db.user_follows.push({ id: Date.now(), follower_id: DEMO_USER.id, followed_id: t.id, created_at: new Date().toISOString() });
    return true;
  }, toggle_tag_follow: (a, db) => {
    const t = db.tags.find(x => x.name.toLowerCase() === String(a.target_tag || '').toLowerCase());
    if (!t) return false;
    const i = db.tag_follows.findIndex(f => f.user_id === DEMO_USER.id && f.tag_id === t.id);
    if (i >= 0) { db.tag_follows.splice(i, 1); t.num_followers = Math.max(0, (t.num_followers || 1) - 1); return false; }
    db.tag_follows.push({ id: Date.now(), user_id: DEMO_USER.id, tag_id: t.id, created_at: new Date().toISOString() });
    t.num_followers = (t.num_followers || 0) + 1;
    return true;
  }, change_points: () => null, upsert_user_metric: () => null,
  update_post_like_count: () => null, update_post_comment_count: () => null, update_post_share_count: () => null, update_post_bookmark_count: () => null,
};
