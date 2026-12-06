import type { FAQItem } from '@/lib/schema';

export interface GuideArticle {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  readingTime: string;
  datePublished: string;
  dateModified: string;
  image: string;
  imageAlt: string;
  excerpt: string;
  keywords: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  relatedLinks: { label: string; href: string }[];
  faqs: FAQItem[];
}

export const parentGuides: GuideArticle[] = [
  {
    slug: 'complete-guide-youth-football-academies-kathmandu-lalitpur-bhaktapur',
    title:
      'Complete Guide to Youth Football Academies in Kathmandu, Lalitpur & Bhaktapur',
    seoTitle:
      'Complete Guide to Youth Football Academies in Kathmandu, Lalitpur & Bhaktapur | Aurium Sports',
    seoDescription:
      'How parents in Kathmandu Valley can evaluate youth football academies (Ages 3–16): coaching structure, safeguarding, age-group curriculum, B.U.S.T. injury prevention, and verified hubs across Kathmandu, Lalitpur, and Bhaktapur.',
    category: 'Parent Handbook • Kathmandu Valley',
    readingTime: '6 min read',
    datePublished: '2026-12-06',
    dateModified: '2026-12-06',
    image: '/images/academy.jpg',
    imageAlt:
      'Young footballers training across Kathmandu Valley hubs at The Aurium Academy',
    excerpt:
      'Choosing the right youth football academy in Nepal goes far beyond finding the nearest turf. Here is what parents in Kathmandu, Lalitpur, and Bhaktapur should look for across age groups 3 to 16.',
    keywords: [
      'Best football academy in Kathmandu for kids',
      'Youth football academy Lalitpur Bhaktapur',
      'Kids football training Nepal guide',
      'How to choose football academy Kathmandu Valley',
    ],
    sections: [
      {
        heading: '1. Age-Appropriate Curriculum Matters More Than Early Trophies',
        paragraphs: [
          'A five-year-old and a fourteen-year-old need completely different coaching environments. When evaluating any football academy in Kathmandu, Lalitpur, or Bhaktapur, check whether players are grouped by developmental stage rather than mixed into one crowded pitch.',
          'At The Aurium Academy (Aurium Sports), pathways are clearly segmented from age 3 to 16: Little Ballers (Ages 3–5) focuses on agility, balance, coordination (ABCs), and joyful ball discovery; Academy Prep (Ages 6–8) builds two-footed ball mastery and brave 1v1 play; Foundation (Ages 9–12) teaches spatial scanning and positional play; and Youth Development (Ages 13–16) transitions athletes into 9v9/11v11 tactical systems and sports-science conditioning.',
        ],
        bullets: [
          'Little Ballers (Ages 3–5): 1-ball-per-child discovery and story-led motor literacy',
          'Academy Prep (Ages 6–8): High-touch ball mastery and 4v4 small-sided games',
          'Foundation (Ages 9–12): 3-day periodized microcycle + NextSportz TPR progress tracking',
          'Youth Development (Ages 13–16) & Specialist Goalkeeping (Ages 7–16): Tactical phase play, conditioning, and GK biomechanics',
        ],
      },
      {
        heading: '2. Child Safeguarding, Warm-Ups & Injury Prevention',
        paragraphs: [
          'Growing children experience rapid bone and tendon growth spurts. Unstructured scrimmages without dynamic warm-ups or hydration breaks increase the risk of ankle sprains, knee irritation, and burnout.',
          'Look for academies with a written Child Safeguarding Policy, pitch-side first-aid readiness, and a structured warm-up methodology. Every Aurium Sports session begins with the B.U.S.T. model—Breathing, Warm-Up, Stretching, and Training drills—so players prepare both body and mind before high-tempo play.',
        ],
      },
      {
        heading: '3. Choosing a Convenient Hub in Kathmandu, Lalitpur, or Bhaktapur',
        paragraphs: [
          'Consistency is the secret to athletic progress, and Kathmandu Valley traffic can quickly derail a child’s routine if the pitch is too far from home or school. Choosing a nearby hub with reliable morning, after-school, or weekend timings keeps attendance enjoyable for the whole family.',
        ],
        bullets: [
          'Kathmandu Hubs: Baneshwor Height HQ (Matakumari Marg) for Ages 3–16 & GK Lab, plus Ace Sports Hub (Gairidhara / Sinamangal) for weekday after-school cohorts',
          'Lalitpur Hubs: Rato Bangala School (RBS) Hub in Patan Dhoka (Girls Development & Foundation) and Ullens / South Valley Hub in Khumaltar (Little Ballers & Academy Prep)',
          'Bhaktapur Hub: Sirutar Sports Complex for East Valley pre-school morning cohorts (Tue / Thu / Sat)',
        ],
      },
      {
        heading: '4. Transparent Progress Tracking & Real Match Exposure',
        paragraphs: [
          'Parents deserve clear feedback beyond "your child played well today." Modern academies combine regular small-sided league play—such as the Aurium Mini League—with objective termly evaluations like NextSportz TPR Digital Player Cards so children stay motivated by their own measurable improvement.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Kathmandu Football Academy Hubs', href: '/football-academy-kathmandu' },
      { label: 'Lalitpur Football Academy Hubs', href: '/football-academy-lalitpur' },
      { label: 'Bhaktapur Football Academy Hub', href: '/football-academy-bhaktapur' },
      { label: 'View Full Valley Schedule', href: '/schedule' },
    ],
    faqs: [
      {
        question: 'What is the best age for a child to start football training in Kathmandu Valley?',
        answer:
          'Children can safely start structured movement and ball discovery as early as age 3 in Little Ballers (Ages 3–5), or begin at any age up to 16—complete beginners are welcomed in every Aurium Sports age group.',
      },
      {
        question: 'How many days a week should a child train at a football academy?',
        answer:
          'For ages 3–5, 1 to 2 weekend sessions (45–60 minutes) are ideal. From ages 6 to 16, 2 to 3 structured sessions per week provide the best balance between technical progress, school studies, and physical recovery.',
      },
    ],
  },
  {
    slug: 'how-sports-builds-mental-health-confidence-kids-ages-3-16',
    title: 'How Sports Builds Mental Health & Confidence in Kids (Ages 3–16)',
    seoTitle:
      'How Sports Builds Mental Health & Confidence in Kids (Ages 3–16) | Aurium Sports Nepal',
    seoDescription:
      'Discover how structured youth football and Aurium Sports’ B.U.S.T. (Breathing, Warm-Up, Stretching, Training) model build emotional resilience, screen-free focus, and confidence in children aged 3–16.',
    category: 'Sports Science & Wellbeing',
    readingTime: '5 min read',
    datePublished: '2026-12-06',
    dateModified: '2026-12-06',
    image: '/images/curated/coaching-methodology.webp',
    imageAlt:
      'Aurium Sports coach leading a B.U.S.T. breathing and reflection circle with youth footballers in Kathmandu',
    excerpt:
      'Academic pressure and rising screen time affect children across Nepal. Here is how structured team sports and mindful breathing routines help kids aged 3–16 build lasting mental resilience.',
    keywords: [
      'Sports for mental health kids Nepal',
      'Youth sports confidence children Kathmandu',
      'B.U.S.T. training framework Aurium Sports',
      'Kids football mental wellbeing Nepal',
    ],
    sections: [
      {
        heading: '1. Why Structured Sport Matters for Today’s Generation',
        paragraphs: [
          'Children and teenagers growing up in urban Kathmandu Valley spend more hours indoors and on screens than any previous generation. Combined with academic exam pressure, many young people experience restlessness, performance anxiety, or low self-belief.',
          'Structured youth football offers a healthy, screen-free arena where children move their bodies, make real-time decisions, experience both winning and setbacks safely, and form genuine friendships across schools and neighborhoods.',
        ],
      },
      {
        heading: '2. Inside the Aurium B.U.S.T. Wellbeing Framework',
        paragraphs: [
          'At Aurium Sports, mental health is not treated as a separate lecture—it is built directly into the rhythm of every training session through our B.U.S.T. framework:',
        ],
        bullets: [
          'B — Breathing: Guided nasal breathing before drills teaches children how to calm their heart rate before a penalty kick—or before a school exam.',
          'U — Warm-Up: Progressive dynamic movement transitions kids smoothly from school fatigue into focused, joyful energy.',
          'S — Stretching: Mindful mobility and body awareness help growing athletes respect and care for their physical health.',
          'T — Training & Reflection: Coaches praise effort, bravery, and decision-making rather than shouting from the touchline, followed by short cool-down reflection circles.',
        ],
      },
      {
        heading: '3. How Confidence Grows Across Ages 3–16',
        paragraphs: [
          'For younger children (Ages 3–8), confidence starts with mastering simple physical tasks—balancing, stopping the ball on command, and celebrating small wins with teammates. In the Foundation and Youth Development years (Ages 9–16), confidence deepens into vocal communication, bouncing back after a mistake, and supporting teammates under pressure.',
          'Especially in our Girls Development Programme (Ages 6–16), giving young female athletes equal pitch time, structured coaching, and leadership roles transforms how they carry themselves both on the field and in the classroom.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Explore Sports for Mental Health at Aurium', href: '/mental-health' },
      { label: 'Girls’ Football Academy in Nepal', href: '/girls-football-academy-nepal' },
      { label: 'Child Safeguarding Policy', href: '/safeguarding' },
    ],
    faqs: [
      {
        question: 'My child is shy and has never played team sports—will they feel comfortable?',
        answer:
          'Yes. Our coaches specialize in welcoming beginners and quieter children through small-group drills, encouraging feedback, and our calm B.U.S.T. warm-up routine.',
      },
      {
        question: 'Does sports training hurt school academic performance?',
        answer:
          'Structured physical activity 2–3 times a week typically supports better sleep, sharper classroom concentration, and healthier stress management for students.',
      },
    ],
  },
  {
    slug: 'nepalese-youth-players-international-tournaments-dana-cup-norway-cup',
    title:
      'How Nepalese Youth Players Can Compete at International Tournaments (Dana Cup & Norway Cup)',
    seoTitle:
      'How Nepalese Youth Players Compete at Dana Cup & Norway Cup | Aurium Sports Nepal',
    seoDescription:
      'A practical roadmap for Nepalese parents and young footballers preparing for international youth tournaments including the Dana Cup (Denmark), Norway Cup (Norway), and Yangshuo Cup (China).',
    category: 'International Pathways',
    readingTime: '6 min read',
    datePublished: '2026-12-06',
    dateModified: '2026-12-06',
    image: '/images/curated/prog-elite.webp',
    imageAlt:
      'Nepalese youth footballers competing in international tournament preparation with Aurium Sports',
    excerpt:
      'From Kathmandu Valley pitches to Europe and Asia: how structured training, safeguarding, and selection trials prepare Nepalese boys and girls for the Dana Cup, Norway Cup, and Yangshuo Cup.',
    keywords: [
      'Dana Cup Nepal youth football',
      'Norway Cup Nepal football team',
      'International youth football tournaments Nepal',
      'Yangshuo Cup Nepal youth football',
      'Aurium Sports international tours',
    ],
    sections: [
      {
        heading: '1. Why International Exposure Transforms Young Nepalese Footballers',
        paragraphs: [
          'Playing against international youth academies in Europe and Asia exposes Nepalese players to faster ball circulation, sharper tactical discipline, and global sporting culture. In July 2025, the Aurium x Rato Bangala U14 Girls squad demonstrated what structured preparation can achieve by reaching the European Quarter-Finals at the Dana Cup in Hjørring, Denmark.',
          'Major global youth festivals such as the Dana Cup (Denmark), Norway Cup (Oslo, Norway), Yangshuo Cup (Guilin, China), and Gothia Cup (Sweden) host boys’ and girls’ divisions from U-10 through U-16+.',
        ],
      },
      {
        heading: '2. Step-by-Step Preparation Pathway',
        paragraphs: [
          'Competing overseas is not a last-minute trip—it requires months of physical, technical, and tactical readiness alongside transparent logistics for parents:',
        ],
        bullets: [
          'Step 1 — Year-Round Academy Consistency: Build technical fundamentals and fitness inside Foundation (9–12), Youth Development (13–16), or Girls Development (6–16) cohorts.',
          'Step 2 — Domestic League Matchplay: Gain competitive composure in the Aurium Mini League (AML) and Aurium International Cup with NextSportz TPR tracking.',
          'Step 3 — Elite Invite-Only & Tour Trials: Selected athletes join additional weekly sessions and Individualized Development Plans (IDPs) focused on international game tempo and set-piece organization.',
          'Step 4 — Safeguarding, Documentation & Parent Briefings: Supervised travel, clear itineraries, medical readiness, and formal visa/documentation guidance months ahead of departure.',
        ],
      },
      {
        heading: '3. How Parents Can Register Interest for Upcoming Delegations',
        paragraphs: [
          'Both current Aurium Academy players and committed school/club players from across Nepal can register for seasonal Elite & International Tour trial assessments. Early registration ensures sufficient time for squad chemistry, conditioning, and travel planning.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'International Tours & Global Exposure', href: '/services/international' },
      { label: 'Elite (Invite Only) Programme', href: '/programs/elite-invite-only' },
      { label: 'Girls’ Football Academy Nepal', href: '/girls-football-academy-nepal' },
      { label: 'Youth Football Analytics (NextSportz)', href: '/youth-football-analytics-nextsportz' },
    ],
    faqs: [
      {
        question: 'Which international youth tournaments does Aurium Sports prepare squads for?',
        answer:
          'Aurium Sports prepares Nepali youth boys’ and girls’ delegations for leading international tournaments including the Dana Cup (Denmark), Norway Cup (Norway), Yangshuo Cup (China), and Gothia Cup (Sweden).',
      },
      {
        question: 'Can both boys and girls from Nepal qualify for Aurium international tours?',
        answer:
          'Yes. Aurium Sports runs dedicated boys’ and girls’ selection pathways, including our historic girls’ delegation that reached the Dana Cup 2025 European Quarter-Finals.',
      },
    ],
  },
];

export const getParentGuide = (slug: string) =>
  parentGuides.find((g) => g.slug === slug);
