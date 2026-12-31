// DRAFT (CRE-340), not approved, do not deploy.
// "Everything you need to know": one group per page. `question` is the page H1, `answer` is the short answer at the top
// of the page (40 to 60 words). `faq` holds the other ways owners ask it. The finding behind each group is logged in
// work-product/2026-12-11-long-search-answers.md in the HQ folder, not here.
// No prices on the public site (Patrón, Dec 7, CRE-355): talk in episode bundles, name no bundle size.
import type { Item } from './content';
import type { Qa } from './schema';

export type OwnerQuestion = {
  id: string; question: string; crumb: string; line: string; icon: string; description: string; seoTitle?: string;
  answer: string; faq: Qa[]; services: string[]; more: Item[];
};

const podcasts: Item = { title: 'Video podcasts', line: 'One hour of real conversation, made into a show', href: '/services/video-podcasts/', icon: 'i-mic' };
const faqPage: Item = { title: 'FAQ', line: 'The questions we hear most', href: '/faq/', icon: 'i-chat' };
const glossary: Item = { title: 'Glossary', line: 'The words we use, in plain English', href: '/glossary/', icon: 'i-search' };
const work: Item = { title: 'Work', line: 'Shows and clips we can share', href: '/work/', icon: 'i-play' };
const social: Item = { title: 'Social content', line: 'Clips and posts cut for each platform', href: '/services/social-content-at-volume/', icon: 'i-grid' };
const automation: Item = { title: 'Automation', line: 'Follow-ups and handoffs that run on their own', href: '/services/automation/', icon: 'i-loop' };
const agentic: Item = { title: 'Agentic workflows', line: 'Designed to optimize your digital marketing', href: '/services/agentic-workflows/', icon: 'i-flow' };
const videoContent: Item = { title: 'Video content in Orlando', line: 'Reels, testimonials and brand videos, filmed and edited for you', href: '/orlando/video-content/', icon: 'i-play' };
const socialVideos: Item = { title: 'Social media videos in Orlando', line: 'Who can create them, and how it works', href: '/orlando/social-media-videos/', icon: 'i-play' };
const orlando: Item = { title: 'Orlando', line: 'Where we are based', href: '/orlando/', icon: 'i-search' };
const who: Item = { title: 'Who we help', line: 'The kinds of businesses we know best', href: '/who-we-help/', icon: 'i-check' };

export const OWNER_QUESTIONS: OwnerQuestion[] = [
  {
    id: 'how-much-does-a-video-podcast-cost', icon: 'i-tag', crumb: 'Cost',
    question: 'How much does a video podcast cost in Orlando?',
    line: 'What sets the price, and how to get a better one',
    description: 'What sets the price of a done-for-you video podcast at Creative Cave in Orlando, FL, how episode bundles work, and why a longer commitment gets better pricing.',
    answer: "It depends on how many episodes you want, how often we record and how much we run for you after the shoot. We work in episode bundles. The longer you commit, the better the pricing we can hold for you, because it keeps the same team invested in your show. Juan gives you the real number on a call.",
    faq: [
      { q: 'How much does it cost to produce a video podcast?', a: "With us, the price comes from your episode bundle and how much we run for you. Every plan covers the crew, the edit, the clips, the titles and show notes, booking your guests and publishing once you approve. Tap \"Get a founder seat\" and we'll talk numbers." },
      { q: 'Can I try a few episodes first?', a: "You can start with a smaller bundle. The longer you commit, though, the better the pricing we can hold for you. We'll help you pick the right size on the call." },
      { q: 'Does recording at a studio change the price?', a: "It can. If the closest studio in our network suits your show better than your place of business, the studio's cost becomes part of your price. That money goes to the local studio that gives us the space to shoot. We make nothing on it." },
      { q: 'Why does a done-for-you podcast cost more than renting a studio?', a: 'A studio rents you a room by the hour. We make the whole show: we plan it with you, record it, edit it, cut the clips, write everything around it and publish it after you approve. Your part is about an hour of talking.' },
      { q: 'What is a founder seat?', a: "A spot for the first Orlando business owners who start a show with us this winter, at founding pricing. Tap \"Get a founder seat\" and Juan will reach out to you personally." },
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
    seoTitle: 'Podcast video production: what a studio handles | Creative Cave',
    line: 'Everything except the talking',
    description: 'What a done-for-you video podcast studio handles for an Orlando business owner, from planning and recording to editing, clips and publishing.',
    answer: "Everything except the talking. At Creative Cave we plan the show with you, find and book your guests, set up the cameras, lights and microphones, and record. Then we edit the full episode, cut short clips, write the titles and show notes, and publish once you approve. You show up and talk.",
    faq: [
      { q: 'What is a done-for-you video podcast?', a: 'A show where your only job is to talk. You record about an hour of real conversation, and the studio handles the cameras, the edit, the clips, the writing and the publishing. You approve everything before it goes out.' },
      { q: 'Who decides what gets published?', a: "You do. Every episode and clip waits for your approval before it goes out." },
      { q: 'Do you use AI?', a: 'Yes. We use industry-leading large language models every day, behind the scenes, so the work moves faster. The parts that matter stay human: the conversation, the crew in the room, and your approval before anything goes out.' },
    ],
    services: ['video-podcasts', 'social-content-at-volume'],
    more: [podcasts, videoContent, work, glossary],
  },
  {
    id: 'what-do-i-get-from-one-video-podcast-recording', icon: 'i-grid', crumb: 'What you get',
    question: 'What do I get from one video podcast recording?',
    line: 'One conversation, many pieces',
    description: 'What one video podcast recording turns into with Creative Cave: the full episode, short clips, titles and show notes, published after you approve.',
    answer: "From one recording you get the full episode on video and audio, short clips cut from it, and the titles and show notes. Once you approve, we publish to YouTube, Spotify, Apple and social. On our fullest plan, we run your social channels for you, too.",
    faq: [
      { q: 'How do you turn a podcast into short clips?', a: "We listen for the moments that stand on their own: a clear answer to a common question, a story with a turn in it, an opinion someone might argue with. Those become short clips for Reels, TikTok and Shorts." },
      { q: 'How many clips come from one episode?', a: 'It depends on the conversation and on your plan. A good conversation has more moments that stand on their own than a stiff one, which is one more reason we skip the script.' },
      { q: 'How often should a business put out podcast episodes?', a: "Pick a pace you can keep. We work in episode bundles and can record more than one episode on a shoot day. Then we spread the pieces out, so your feed keeps moving in the weeks you don't record." },
    ],
    services: ['video-podcasts', 'social-content-at-volume'],
    more: [podcasts, social, work],
  },
  {
    id: 'do-i-need-equipment-or-a-studio-for-a-video-podcast', icon: 'i-cam', crumb: 'Gear and studio',
    question: 'Do I need my own equipment or a studio for a video podcast?',
    line: 'No gear to buy, no room to book',
    description: "Orlando owners don't need to buy podcast gear or book a studio to start a show with Creative Cave. We bring the cameras, lights and microphones.",
    answer: "No. You don't need to buy gear or book a studio yourself. We bring the cameras, the lights and a microphone for every voice, and we record at your place of business or the closest studio in our network. We handle the whole setup. All you bring is yourself, and a guest if you want one.",
    faq: [
      { q: 'What equipment do I need for a video podcast?', a: 'If you work with us, none. A video podcast is filmed on more than one camera, with each voice on its own microphone and the room lit properly. We provide all of it.' },
      { q: 'Where do we record?', a: "At your place of business, or the closest studio in our studio network. Recording at a studio can change the price. That money goes to the local studio that gives us the space to shoot, and we make nothing on it." },
      { q: 'Is Creative Cave a podcast studio in Orlando?', a: "We're a video podcast and digital marketing studio based in Orlando, FL. We don't rent out a room by the hour. We make the show for you, at your place of business or a studio in our network." },
      { q: 'Do you work outside Orlando?', a: 'Yes. Orlando is home, and we also work with owners in Tampa, Austin, Daytona Beach and Miami.' },
    ],
    services: ['video-podcasts', 'media-days'],
    more: [videoContent, podcasts, orlando, glossary],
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
  {
    id: 'how-often-should-a-small-business-post-on-social-media', icon: 'i-grid', crumb: 'Social content',
    question: 'How often should a small business post on social media?',
    line: 'Every week, without filming every week',
    description: 'How often an Orlando small business should post on social media, and how one recorded conversation keeps your feed moving without filming every week.',
    answer: "Often enough that people see you every week, at a pace you can keep in your busiest months. Most owners have plenty to say and no time to turn it into posts, so we cut clips and posts from what you've already recorded with us. You approve each one, and your feed keeps moving while you run the business.",
    faq: [
      { q: 'Do I have to film new content for social media?', a: 'Usually not. We cut from what you already recorded with us: a podcast episode, a content day or a media day.' },
      { q: 'Which platforms do you make content for?', a: 'Instagram, TikTok, YouTube, LinkedIn and Facebook, each cut for the way people use that platform.' },
      { q: 'How much does a social media content creator cost?', a: "It depends on how much you need and how long you commit. The longer you commit, the better the pricing we can hold for you. Tap \"Get a founder seat\" and we'll talk numbers on a call." },
      { q: 'Can you run my social media accounts for me?', a: 'Yes. On our fullest plan, we run your social channels for you. On every plan, nothing posts until you approve it.' },
    ],
    services: ['social-content-at-volume', 'video-podcasts', 'content-days'],
    more: [socialVideos, social, podcasts, work],
  },
  {
    id: 'what-is-ai-automation-for-a-small-business', icon: 'i-loop', crumb: 'AI automation',
    question: 'What is AI automation for a small business?',
    line: 'Repeat work that runs on its own',
    description: 'What AI automation means for an Orlando small business: follow-ups, reminders and handoffs that run on their own, with or without a show.',
    answer: "It's software that handles the repeat work around your marketing: replying to new inquiries, sending reminders, moving leads into your CRM, asking for reviews and turning an episode into show notes. Simple steps follow fixed rules, and AI handles the ones that need a little judgment. We build it for any Orlando owner, with or without a show.",
    faq: [
      { q: 'Is AI automation worth it for a small business?', a: "It's worth it when the same messages and handoffs eat hours every week, or when a lead slipped away because nobody followed up. We map how the work moves today, then automate only the steps that don't need a person." },
      { q: 'Can I hire you just for automation?', a: "Yes. Any Orlando owner can start with automation, and when you're ready for a show of your own, we make that too. Tap \"Get a founder seat\" and tell us what eats your week." },
      { q: 'How much does AI automation cost?', a: 'It depends on what we build. We map the work with you first and price it from there, on a call.' },
      { q: 'Will automation make my business sound robotic?', a: 'Not if it\'s done right. We write every message in your voice and keep a person on anything that needs one. Nothing goes out in your name unless you decide it should.' },
    ],
    services: ['automation', 'agentic-workflows', 'video-podcasts'],
    more: [automation, agentic, podcasts],
  },
];

export const OWNER_QUESTIONS_URL = '/learn/everything-you-need-to-know/';
export const ownerQuestionUrl = (id: string) => `${OWNER_QUESTIONS_URL}${id}/`;

/** For the sitemap and llms.txt. */
export function ownerQuestionPages() {
  return [
    { url: OWNER_QUESTIONS_URL, title: 'Everything you need to know', line: 'Straight answers to what Orlando owners ask us.' },
    ...OWNER_QUESTIONS.map((g) => ({ url: ownerQuestionUrl(g.id), title: g.question, line: g.line })),
  ];
}
