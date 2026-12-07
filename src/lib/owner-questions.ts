// DRAFT (CRE-340), not approved, do not deploy.
// Owner questions: one group per page. `question` is the page H1, `answer` is the short answer at the top of the page
// (40 to 60 words). `faq` holds the other ways owners ask it. The finding behind each group is logged in
// work-product/2026-12-11-long-search-answers.md in the HQ folder, not here.
import type { Item } from './content';
import type { Qa } from './schema';

export type OwnerQuestion = {
  id: string; question: string; crumb: string; line: string; icon: string; description: string;
  answer: string; faq: Qa[]; services: string[]; more: Item[];
};

const podcasts: Item = { title: 'Video podcasts', line: 'One hour of real conversation, made into a show', href: '/services/video-podcasts/', icon: 'i-mic' };
const faqPage: Item = { title: 'FAQ', line: 'The questions we hear most', href: '/faq/', icon: 'i-chat' };
const glossary: Item = { title: 'Glossary', line: 'The words we use, in plain English', href: '/glossary/', icon: 'i-search' };
const work: Item = { title: 'Work', line: 'Shows and clips we can share', href: '/work/', icon: 'i-play' };
const social: Item = { title: 'Social content', line: 'Clips and posts cut for each platform', href: '/services/social-content-at-volume/', icon: 'i-grid' };
const orlando: Item = { title: 'Orlando', line: 'Where we are based', href: '/orlando/', icon: 'i-search' };
const who: Item = { title: 'Who we help', line: 'The kinds of businesses we know best', href: '/who-we-help/', icon: 'i-check' };

export const OWNER_QUESTIONS: OwnerQuestion[] = [
  {
    id: 'how-much-does-a-video-podcast-cost', icon: 'i-tag', crumb: 'Cost',
    question: 'How much does a video podcast cost in Orlando?',
    line: 'Our prices, in plain numbers',
    description: 'What a done-for-you video podcast costs at Creative Cave in Orlando, FL: monthly plans, the show development fee and founding seats.',
    answer: "Our shows run in three-month seasons, billed monthly. Plans are $2,250, $3,500 or $5,500 a month, depending on how often you record and how much we run for you. Your first invoice adds a one-time $1,500 show development fee. Founding seats are $2,500 a month, locked for two seasons.",
    faq: [
      { q: 'How much does it cost to produce a video podcast?', a: "With us, plans start at $2,250 a month for two episodes a month from one half-day shoot. That covers the crew, the edit, the clips, the titles and show notes, booking your guests and publishing once you approve." },
      { q: "Can I try a few episodes first?", a: "The smallest commitment is one season. If you want a lighter way in, the $2,250 plan gives you two episodes a month." },
      { q: "Why does a done-for-you podcast cost more than renting a studio?", a: 'A studio rents you a room by the hour. We make the whole show: we plan it with you, record it, edit it, cut the clips, write everything around it and publish it after you approve. Your part is about an hour of talking.' },
      { q: 'What is a founder seat?', a: "A spot for the first Orlando business owners who start a show with us this winter. It's our weekly show at $2,500 a month, locked for two seasons. Tap \"Get a founder seat\" and Juan will reach out to you personally." },
    ],
    services: ['video-podcasts', 'social-content-at-volume'],
    more: [podcasts, faqPage, glossary],
  },
  {
    id: 'how-much-time-does-a-video-podcast-take', icon: 'i-cal', crumb: 'Time',
    question: 'How much of my time does a video podcast take?',
    line: 'About an hour per conversation',
    description: 'How much time a done-for-you video podcast takes an Orlando business owner: about an hour per conversation, plus your review.',
    answer: 'About an hour per conversation, plus the time it takes you to review and approve. You sit down and talk, with a guest or on your own. We handle the setup, the cameras, the editing, the writing and the publishing, so the rest of your week stays yours.',
    faq: [
      { q: 'How long does it take to record a podcast episode?', a: 'Each conversation runs about an hour. Setting up and packing up are on us. On a shoot day we can record more than one conversation, so a month of episodes can come from a single day.' },
      { q: 'How long should a podcast episode be?', a: 'Long enough for a real conversation. Our own show, The Cave, runs 30 minutes with a hard stop. Client shows start from about an hour of talking, and the edit keeps the parts worth hearing.' },
      { q: 'How long until my first episode is out?', a: "We don't put a clock on it yet. We set your recording dates with you, and you approve every episode and clip before it goes out." },
    ],
    services: ['video-podcasts', 'content-days'],
    more: [podcasts, faqPage, who],
  },
  {
    id: 'is-a-video-podcast-worth-it-for-a-small-business', icon: 'i-spark', crumb: 'Is it worth it',
    question: 'Is a video podcast worth it for a small business?',
    line: "Who it fits, and who it doesn't",
    description: 'When a video podcast makes sense for an Orlando small business owner, and how one conversation helps people get to know you before they walk in.',
    answer: "It's worth it when you're the face of the business and people already trust you in person. A show lets more of them get to know you the same way. About an hour of conversation becomes a full episode and short clips, which suits owners who have no hours left over for content.",
    faq: [
      { q: 'How does a podcast help a local business?', a: 'People meet you before they ever walk in. Every guest is a local connection too: when a partner or a customer shares the episode, their audience gets to meet you.' },
      { q: 'Who is a video podcast for?', a: 'Orlando owner-operators who run the business, are the brand and have no hours left over. Dentists, doctors, longevity and wellness founders, gym owners, shop owners and founders.' },
      { q: 'Have you done this before?', a: "Creative Cave has served 300+ businesses. The shows and clips we're cleared to share are on our Work page." },
    ],
    services: ['video-podcasts', 'social-content-at-volume'],
    more: [who, work, podcasts],
  },
  {
    id: 'do-i-need-a-script-for-a-video-podcast', icon: 'i-chat', crumb: 'Scripts',
    question: 'Do I need a script for a video podcast?',
    line: 'No script, no teleprompter',
    description: 'Why Creative Cave records Orlando business owners in real, unscripted conversation, and how to feel at ease on camera.',
    answer: "No. There's no script, no teleprompter and no lines to memorize. You talk about the work you know, the way you would across the counter, with a guest or straight to your customers. Owners sound stiff when they read lines and sound like themselves in conversation, so conversation is what we record.",
    faq: [
      { q: 'How do I get comfortable talking on camera?', a: "Talk to the person across from you and forget the lens. Most people are nervous at first, then the camera fades into the background once the conversation gets going. We keep the room relaxed, and nothing goes out until you approve it." },
      { q: 'How do I not sound scripted?', a: "Skip the script and talk about the questions your customers really ask, stories only you can tell and opinions you hold about your work. You don't need to plan lines, just pick things you care about." },
      { q: "What do I talk about if there's no script?", a: "Before the first recording we plan the show with you: the name, the look, the first topics and the first guests. Topics are prompts to talk from." },
    ],
    services: ['video-podcasts', 'content-days'],
    more: [podcasts, faqPage, glossary],
  },
  {
    id: 'what-does-a-video-podcast-production-company-do', icon: 'i-mic', crumb: 'What we do',
    question: 'What does a video podcast production company do?',
    line: 'Everything except the talking',
    description: 'What a done-for-you video podcast studio handles for an Orlando business owner, from planning and recording to editing, clips and publishing.',
    answer: "Everything except the talking. At Creative Cave we plan the show with you, find and book your guests, set up the cameras, lights and microphones, and record. Then we edit the full episode, cut short clips, write the titles and show notes, and publish once you approve. You show up and talk.",
    faq: [
      { q: 'What is a done-for-you video podcast?', a: 'A show where your only job is to talk. You record about an hour of real conversation, and the studio handles the cameras, the edit, the clips, the writing and the publishing. You approve everything before it goes out.' },
      { q: 'Who decides what gets published?', a: "You do. Every episode and clip waits for your approval before it goes out." },
      { q: 'Do you use AI?', a: 'Yes. We use industry-leading large language models every day, behind the scenes, so the work moves faster. The parts that matter stay human: the conversation, the crew in the room, and your approval before anything goes out.' },
    ],
    services: ['video-podcasts', 'social-content-at-volume'],
    more: [podcasts, work, glossary],
  },
  {
    id: 'what-do-i-get-from-one-video-podcast-recording', icon: 'i-grid', crumb: 'What you get',
    question: 'What do I get from one video podcast recording?',
    line: 'One conversation, many pieces',
    description: 'What one video podcast recording turns into with Creative Cave: the full episode, short clips, titles and show notes, published after you approve.',
    answer: "From one recording you get the full episode on video and audio, short clips cut from it, and the titles and show notes. Once you approve, we publish to YouTube, Spotify, Apple and social. On the $5,500 plan we run your social channels for you, too.",
    faq: [
      { q: 'How do you turn a podcast into short clips?', a: "We listen for the moments that stand on their own: a clear answer to a common question, a story with a turn in it, an opinion someone might argue with. Those become short clips for Reels, TikTok and Shorts." },
      { q: 'How many clips come from one episode?', a: 'It depends on the conversation and on your plan. A good conversation has more moments that stand on their own than a stiff one, which is one more reason we skip the script.' },
      { q: 'How often should a business put out podcast episodes?', a: "Our plans are built on two or four episodes a month, recorded on one shoot day. We spread the pieces out, so your feed keeps moving in the weeks you don't record." },
    ],
    services: ['video-podcasts', 'social-content-at-volume'],
    more: [podcasts, social, work],
  },
  {
    id: 'do-i-need-equipment-or-a-studio-for-a-video-podcast', icon: 'i-cam', crumb: 'Gear and studio',
    question: 'Do I need my own equipment or a studio for a video podcast?',
    line: 'No gear to buy, no room to rent',
    description: "Orlando owners don't need to buy podcast gear or rent a podcast studio to start a show with Creative Cave. We bring the cameras, lights and microphones.",
    answer: "No. You don't need to buy gear or rent a podcast studio in Orlando. We bring the cameras, the lights and a microphone for every voice, handle the whole setup and keep the room relaxed. All you bring is yourself, and a guest if you want one.",
    faq: [
      { q: 'What equipment do I need for a video podcast?', a: 'If you work with us, none. A video podcast is filmed on more than one camera, with each voice on its own microphone and the room lit properly. We provide all of it.' },
      { q: 'Is Creative Cave a podcast studio in Orlando?', a: "We're a video podcast and digital marketing studio based in Orlando, FL. We don't rent out a room by the hour. We make the show for you." },
      { q: "Where do we record?", a: "At your place or a spot we agree on in the Orlando area. Wherever it is, we handle the setup." },
      { q: 'Do you work outside Orlando?', a: 'Yes. Orlando is home, and we also work with owners in Tampa, Austin, Daytona Beach and Miami.' },
    ],
    services: ['video-podcasts', 'media-days'],
    more: [podcasts, orlando, glossary],
  },
  {
    id: 'who-should-i-interview-on-my-business-podcast', icon: 'i-check', crumb: 'Guests',
    question: 'Who should I interview on my business podcast?',
    line: 'Start with people you already know',
    description: 'How Orlando business owners pick podcast guests from their own team, partners and customers, and why every guest signs a release.',
    answer: "Start with people you already know: your team, referral partners, customers with a story and owners you admire locally. The talk feels easy from the first minute, and when they share the episode, their audience meets you. We build your first guest list with you and draft the invites. A guest is optional, too.",
    faq: [
      { q: 'Do I need a guest for my podcast?', a: 'No. You can talk with a customer, a partner, a few fellow owners, or straight to your own audience.' },
      { q: 'Do podcast guests need to sign a release?', a: "Yes. Every guest signs a release before recording, giving permission to appear and to be published. In a medical or dental practice, only invite patients who say a clear yes, and your practice's privacy rules come first." },
      { q: 'How do I ask someone to be on my podcast?', a: "The way you'd ask them to grab coffee: personally and simply. Say what the show is, that it's an easy conversation of about an hour, and why you thought of them. We draft the invites for you, and you approve the wording before anyone is contacted." },
    ],
    services: ['video-podcasts'],
    more: [podcasts, faqPage, glossary],
  },
];

export const ownerQuestionUrl = (id: string) => `/learn/owner-questions/${id}/`;

/** For the sitemap and llms.txt. */
export function ownerQuestionPages() {
  return [
    { url: '/learn/owner-questions/', title: 'Owner questions', line: 'Straight answers to what Orlando owners ask us.' },
    ...OWNER_QUESTIONS.map((g) => ({ url: ownerQuestionUrl(g.id), title: g.question, line: g.line })),
  ];
}
