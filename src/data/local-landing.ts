import type { FAQItem } from '@/lib/schema';

export interface LocalLandingConfig {
  slug: string;
  route: string;
  eyebrow: string;
  h1: string;
  accentWord: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  heroImage: string;
  heroImageAlt: string;
  enquiryKind: 'register' | 'partner' | 'inquiry';
  enquiryOption: string;
  whatsappText: string;
  locationSlugs: string[];
  mapQuery: string;
  mapLabel: string;
  coordinatesLabel: string;
  highlightsTitle: string;
  highlights: { title: string; detail: string }[];
  curriculumNote: string;
  schemaType: 'Course' | 'Service';
  schemaName: string;
  faqs: FAQItem[];
}

export const localLandingPages: Record<string, LocalLandingConfig> = {
  'football-academy-kathmandu': {
    slug: 'football-academy-kathmandu',
    route: '/football-academy-kathmandu',
    eyebrow: 'Kathmandu Training Hubs • Ages 3–16',
    h1: 'Youth Football Academy in',
    accentWord: 'Kathmandu.',
    subtitle:
      'Train at Aurium Sports (The Aurium Academy) across two verified Kathmandu hubs: Baneshwor Height HQ (Matakumari Marg) and Ace Sports Hub (Gairidhara / Sinamangal). Structured age-group coaching for boys and girls aged 3 to 16, specialist goalkeeper clinics, and B.U.S.T. sports wellbeing.',
    seoTitle:
      'Youth Football Academy in Kathmandu (Ages 3–16) | Baneshwor & Gairidhara | Aurium Sports',
    seoDescription:
      'Enroll your child at Aurium Sports in Kathmandu. Verified training hubs at Baneshwor Height HQ and Ace Sports Hub (Gairidhara/Sinamangal) for Ages 3–16, Goalkeeper Academy, and Elite squads. Book a trial today.',
    keywords: [
      'Football academy in Kathmandu',
      'Best football academy in Kathmandu for kids',
      'Youth football training Baneshwor Kathmandu',
      'Kids football coaching Gairidhara Sinamangal',
      'Goalkeeper training Kathmandu',
      'Aurium Sports Kathmandu',
    ],
    heroImage: '/images/academy.jpg',
    heroImageAlt:
      'Youth footballers training at Aurium Sports Baneshwor Height HQ in Kathmandu, Nepal',
    enquiryKind: 'register',
    enquiryOption: 'Kathmandu Academy Hub (Baneshwor / Ace Sports Hub)',
    whatsappText:
      'Hi Aurium Sports, I would like to book a football trial session in Kathmandu (Baneshwor Height or Ace Sports Hub).',
    locationSlugs: ['baneshwor-kathmandu', 'gairidhara-kathmandu'],
    mapQuery: 'House No. 41/11 Ka, Matakumari Marg, Baneshwor Height, Kathmandu, Nepal',
    mapLabel: 'Baneshwor Height HQ (Matakumari Marg, Kathmandu)',
    coordinatesLabel: '27.6915° N, 85.3340° E (Baneshwor HQ) • 27.7172° N, 85.3310° E (Ace Hub)',
    highlightsTitle: 'Why Kathmandu Families Choose Aurium Sports',
    highlights: [
      {
        title: 'Baneshwor Height HQ (Ages 3–16 + GK Lab)',
        detail:
          'Located at House No. 41/11 Ka, Matakumari Marg, Baneshwor Height—serving New Baneshwor, Old Baneshwor, Maitidevi, Battisputali, and Koteshwor with Little Ballers, Academy Prep, Foundation, Youth Development, Goalkeeper Lab, and Elite sessions.',
      },
      {
        title: 'Ace Sports Hub (Gairidhara / Sinamangal)',
        detail:
          'Convenient weekday after-school cohorts (3:30 PM – 6:30 PM) for Foundation (Ages 9–12) and Youth Development (Ages 13–16) focused on passing combinations, conditioning, and NextSportz TPR evaluation.',
      },
      {
        title: 'B.U.S.T. Sports Science & Mental Wellbeing',
        detail:
          'Every session integrates Breathing, Warm-Up, Stretching, and Training drills to protect growing joints and build emotional composure on and off the pitch.',
      },
      {
        title: 'Clear Pathway to Local & Global Tournaments',
        detail:
          'Kathmandu players compete in the Aurium Mini League, Aurium International Cup, and qualify for overseas delegations including the Dana Cup (Denmark), Norway Cup (Norway), and Yangshuo Cup (China).',
      },
    ],
    curriculumNote:
      'All Kathmandu cohorts follow Aurium’s structured 3-day weekly microcycle (Physical Conditioning, Technical & Tactical Mastery, and Game Scenarios) led by certified coaching directorates.',
    schemaType: 'Course',
    schemaName: 'Youth Football Academy in Kathmandu (Ages 3–16) — Aurium Sports',
    faqs: [
      {
        question: 'Where are Aurium Sports football training hubs in Kathmandu?',
        answer:
          'Aurium Sports operates two verified training hubs in Kathmandu: Baneshwor Height HQ (House No. 41/11 Ka, Matakumari Marg, Baneshwor Height) and Ace Sports Hub (Gairidhara / Sinamangal).',
      },
      {
        question: 'What age can my child join Aurium Sports in Kathmandu?',
        answer:
          'Children can join from age 3 up to age 16: Little Ballers (Ages 3–5), Academy Prep (Ages 6–8), Foundation (Ages 9–12), Youth Development (Ages 13–16), Goalkeeper Academy (Ages 7–16), and Invite-Only Elite (Ages 7+).',
      },
      {
        question: 'How do I book a trial session or ask about academy fees in Kathmandu?',
        answer:
          'Click "Book a Free Trial" on this page or message our Kathmandu desk directly on WhatsApp at +977-9828978044 to receive the current schedule and fee sheet for your child’s age group.',
      },
    ],
  },

  'football-academy-lalitpur': {
    slug: 'football-academy-lalitpur',
    route: '/football-academy-lalitpur',
    eyebrow: 'Lalitpur Training Hubs • Patan Dhoka & Khumaltar',
    h1: 'Youth Football Academy in',
    accentWord: 'Lalitpur.',
    subtitle:
      'Structured youth and girls’ football coaching across two verified Lalitpur hubs: Rato Bangala School (RBS) Hub in Patan Dhoka and Ullens / South Valley Hub in Khumaltar. Serving families from Jhamsikhel, Sanepa, Pulchowk, Kupondole, Satdobato, Hattiban, and Imadol.',
    seoTitle:
      'Youth Football Academy in Lalitpur (Patan Dhoka & Khumaltar) | Ages 3–16 | Aurium Sports',
    seoDescription:
      'Join Aurium Sports in Lalitpur at Rato Bangala School Hub (Patan Dhoka) and Khumaltar South Valley Hub. Little Ballers (3–5), Academy Prep (6–8), Foundation (9–12), and Girls Development (6–16).',
    keywords: [
      'Football academy in Lalitpur',
      'Kids football training Patan Dhoka',
      'Football classes Khumaltar Satdobato',
      'Girls football academy Lalitpur',
      'Rato Bangala football coaching',
      'Aurium Sports Lalitpur',
    ],
    heroImage: '/images/school.jpg',
    heroImageAlt:
      'Youth and girls football training at Aurium Sports Lalitpur hubs in Patan Dhoka and Khumaltar',
    enquiryKind: 'register',
    enquiryOption: 'Lalitpur Academy Hub (Patan Dhoka RBS / Khumaltar)',
    whatsappText:
      'Hi Aurium Sports, I would like to book a football trial session in Lalitpur (Patan Dhoka RBS Hub or Khumaltar Hub).',
    locationSlugs: ['patan-dhoka-lalitpur', 'khumaltar-lalitpur'],
    mapQuery: 'Rato Bangala School, Patan Dhoka, Lalitpur, Nepal',
    mapLabel: 'Rato Bangala School (RBS) Hub — Patan Dhoka, Lalitpur',
    coordinatesLabel: '27.6766° N, 85.3188° E (Patan Dhoka) • 27.6515° N, 85.3278° E (Khumaltar)',
    highlightsTitle: 'Two Dedicated Football Hubs Across Lalitpur',
    highlights: [
      {
        title: 'Rato Bangala School (RBS) Hub — Patan Dhoka',
        detail:
          'Central Lalitpur hub hosting Girls Development (Ages 6–16) on Mon/Wed/Fri afternoons, Foundation (Ages 9–12) weekend intensives, and international tour preparation squads.',
      },
      {
        title: 'Khumaltar / South Valley Hub (Ages 3–8)',
        detail:
          'Child-safe artificial turf venue dedicated to early-years motor literacy: Little Ballers (Ages 3–5) on Sat/Sun mornings and Academy Prep (Ages 6–8) on Fri afternoons and Sat mornings.',
      },
      {
        title: 'Safe, Supervised Campus Environments',
        detail:
          'Both Lalitpur hubs operate under strict Aurium child safeguarding protocols, qualified first-aid readiness, and structured parent drop-off and viewing zones.',
      },
      {
        title: 'Direct League & International Exposure',
        detail:
          'Lalitpur academy players compete in the Aurium Mini League and qualify for international tours including the Dana Cup (Denmark), Norway Cup (Norway), and Yangshuo Cup (China).',
      },
    ],
    curriculumNote:
      'Whether your child is taking their very first touches at age 3 in Khumaltar or preparing for international tournaments at Patan Dhoka, every session balances technical mastery with joyful confidence.',
    schemaType: 'Course',
    schemaName: 'Youth Football Academy in Lalitpur (Patan Dhoka & Khumaltar) — Aurium Sports',
    faqs: [
      {
        question: 'Where are Aurium Sports training hubs in Lalitpur?',
        answer:
          'Aurium Sports trains at two Lalitpur venues: Rato Bangala School (RBS) Hub in Patan Dhoka (serving Jhamsikhel, Sanepa, Pulchowk, and Kupondole) and Ullens / South Valley Hub in Khumaltar (serving Satdobato, Hattiban, Nakhipot, and Imadol).',
      },
      {
        question: 'Which Lalitpur hub is best for toddlers and young beginners (Ages 3–8)?',
        answer:
          'Our Khumaltar / South Valley Hub is specially set up for Little Ballers (Ages 3–5) and Academy Prep (Ages 6–8) with age-scaled mini-goals, cushioned turf, and low player-to-coach ratios.',
      },
      {
        question: 'Do you offer girls’ football training in Lalitpur?',
        answer:
          'Yes. Our dedicated Girls Development Programme (Ages 6–16) trains every Monday, Wednesday, and Friday afternoon (4:30 PM – 6:00 PM) at the Rato Bangala School Hub in Patan Dhoka.',
      },
    ],
  },

  'football-academy-bhaktapur': {
    slug: 'football-academy-bhaktapur',
    route: '/football-academy-bhaktapur',
    eyebrow: 'Bhaktapur & East Valley Hub • Sirutar Sports Complex',
    h1: 'Youth Football Academy in',
    accentWord: 'Bhaktapur.',
    subtitle:
      'Bringing structured grassroots football coaching to Bhaktapur and the eastern Kathmandu Valley at Sirutar Sports Complex. Serving families from Sirutar, Balkot, Kaushaltar, Gatthaghar, Madhyapur Thimi, and Suryabinayak.',
    seoTitle:
      'Youth Football Academy in Bhaktapur | Sirutar Sports Complex | Aurium Sports',
    seoDescription:
      'Join Aurium Sports at Sirutar Sports Complex in Bhaktapur. Structured morning football training for boys and girls in Sirutar, Balkot, Thimi, and Kaushaltar with B.U.S.T. conditioning and Aurium Mini League play.',
    keywords: [
      'Football academy in Bhaktapur',
      'Youth football training Sirutar Bhaktapur',
      'Kids football coaching Balkot Thimi Kaushaltar',
      'Sirutar Sports Complex football academy',
      'Aurium Sports Bhaktapur',
    ],
    heroImage: '/images/tournament.jpg',
    heroImageAlt:
      'Youth footballers training at Aurium Sports Sirutar Sports Complex hub in Bhaktapur, Nepal',
    enquiryKind: 'register',
    enquiryOption: 'Bhaktapur Hub — Sirutar Sports Complex',
    whatsappText:
      'Hi Aurium Sports, I would like to book a football trial session at Sirutar Sports Complex in Bhaktapur.',
    locationSlugs: ['sirutar-bhaktapur'],
    mapQuery: 'Sirutar, Bhaktapur, Nepal',
    mapLabel: 'Sirutar Sports Complex — Sirutar, Bhaktapur',
    coordinatesLabel: '27.6610° N, 85.3760° E (Sirutar, Bhaktapur)',
    highlightsTitle: 'Structured East Valley Football Development',
    highlights: [
      {
        title: 'Pre-School Morning Cohorts (Tue / Thu / Sat)',
        detail:
          'Convenient 6:45 AM – 8:15 AM morning sessions at Sirutar Sports Complex so students build fitness, discipline, and focus before the school day begins.',
      },
      {
        title: 'Technical Mastery & Stamina Circuits',
        detail:
          'Focused on first-touch control, two-footed dribbling, passing accuracy, positional play, and age-appropriate aerobic conditioning.',
      },
      {
        title: 'Aurium Mini League & NextSportz Cards',
        detail:
          'Bhaktapur players represent the East Valley cohort in the seasonal Aurium Mini League with digital NextSportz TPR player progress tracking.',
      },
      {
        title: 'B.U.S.T. Warm-Up & Safeguarding Standards',
        detail:
          'Every training morning starts with mindful breathing, dynamic warm-ups, and injury-prevention stretching under Aurium’s safeguarding policy.',
      },
    ],
    curriculumNote:
      'Players training at Sirutar Sports Complex have full access to inter-hub weekend friendlies across Kathmandu and Lalitpur as well as Invite-Only Elite trials.',
    schemaType: 'Course',
    schemaName: 'Youth Football Academy in Bhaktapur (Sirutar Sports Complex) — Aurium Sports',
    faqs: [
      {
        question: 'Where is Aurium Sports located in Bhaktapur?',
        answer:
          'Our Bhaktapur training hub operates at Sirutar Sports Complex in Sirutar, Bhaktapur—easily accessible from Balkot, Kaushaltar, Gatthaghar, Thimi, and Suryabinayak.',
      },
      {
        question: 'What days and times are football classes held in Sirutar, Bhaktapur?',
        answer:
          'The Foundation morning cohort trains three days a week on Tuesday, Thursday, and Saturday from 6:45 AM to 8:15 AM.',
      },
      {
        question: 'How can my child try a session at the Bhaktapur hub?',
        answer:
          'Use the "Book a Free Trial" button or message us on WhatsApp at +977-9828978044 to reserve a morning trial slot at Sirutar Sports Complex.',
      },
    ],
  },

  'girls-football-academy-nepal': {
    slug: 'girls-football-academy-nepal',
    route: '/girls-football-academy-nepal',
    eyebrow: 'Girls’ Football Development • Ages 6–16',
    h1: 'Girls’ Football Academy in',
    accentWord: 'Nepal.',
    subtitle:
      'A dedicated, safe, and ambitious football pathway for girls aged 6 to 16 across Kathmandu Valley. From first-time beginners to international competition—highlighted by the Aurium x Rato Bangala U14 Girls squad reaching the European Quarter-Finals at the Dana Cup in Denmark.',
    seoTitle:
      'Girls’ Football Academy in Nepal (Ages 6–16) | Kathmandu & Lalitpur | Aurium Sports',
    seoDescription:
      'Enroll in Nepal’s dedicated Girls’ Football Development Programme (Ages 6–16) at Aurium Sports in Patan Dhoka, Lalitpur & Kathmandu. Safe safeguarding, ACL injury prevention, and Dana Cup / Norway Cup pathways.',
    keywords: [
      'Girls football academy Nepal',
      'Girls football training Kathmandu',
      'Girls football coaching Lalitpur',
      'Women youth football development Nepal',
      'Dana Cup Nepal girls football',
      'Aurium Sports girls football',
    ],
    heroImage: '/images/curated/prog-girls.webp',
    heroImageAlt:
      'Girls football development squad training with Aurium Sports coaches in Kathmandu Valley, Nepal',
    enquiryKind: 'register',
    enquiryOption: 'Girls Development Programme (Ages 6–16)',
    whatsappText:
      'Hi Aurium Sports, I would like to book a trial for the Girls’ Football Development Programme (Ages 6–16).',
    locationSlugs: ['patan-dhoka-lalitpur', 'baneshwor-kathmandu'],
    mapQuery: 'Rato Bangala School, Patan Dhoka, Lalitpur, Nepal',
    mapLabel: 'Girls Development Hub — Rato Bangala School (Patan Dhoka, Lalitpur)',
    coordinatesLabel: '27.6766° N, 85.3188° E (Patan Dhoka Hub) • 27.6915° N, 85.3340° E (Baneshwor HQ)',
    highlightsTitle: 'Built to Empower Every Young Female Athlete',
    highlights: [
      {
        title: 'Dedicated Girls’ Training Environment (Mon / Wed / Fri)',
        detail:
          'Focused 90-minute afternoon sessions at Patan Dhoka (RBS Hub) for ages 6–16, while girls are equally welcomed across all age-group cohorts in Kathmandu, Lalitpur, and Bhaktapur.',
      },
      {
        title: 'Female-Athlete Neuromuscular & ACL Injury Prevention',
        detail:
          'B.U.S.T. warm-ups integrate landing mechanics, knee-and-ankle stability, and growth-stage conditioning tailored specifically for young female athletes.',
      },
      {
        title: 'Proven European & Asian Tournament Pathway',
        detail:
          'Following the historic Dana Cup 2025 European Quarter-Final run in Denmark, our girls’ squads prepare year-round for the Dana Cup, Norway Cup, and Yangshuo Cup.',
      },
      {
        title: 'Strict Safeguarding & Confidence-First Culture',
        detail:
          'Zero-tolerance child safeguarding standards, supportive coaching communication, and leadership opportunities that build unshakeable self-belief.',
      },
    ],
    curriculumNote:
      'Complete beginners and experienced school players are grouped thoughtfully by readiness so every girl receives maximum ball touches, clear tactical guidance, and genuine enjoyment.',
    schemaType: 'Course',
    schemaName: 'Girls’ Football Development Programme (Ages 6–16) — Aurium Sports Nepal',
    faqs: [
      {
        question: 'Can a girl with zero prior football experience join Aurium Sports?',
        answer:
          'Yes! Our Girls Development Programme (Ages 6–16) welcomes complete beginners as well as school team players, grouping drills by age and comfort level.',
      },
      {
        question: 'Where do dedicated Girls’ Football sessions take place?',
        answer:
          'Dedicated Girls Development sessions run Monday, Wednesday, and Friday (4:30 PM – 6:00 PM) at Rato Bangala School (RBS) Hub in Patan Dhoka, Lalitpur, and girls can also train at Baneshwor Height HQ, Khumaltar, Gairidhara, and Sirutar.',
      },
      {
        question: 'Do girls’ squads get international tournament opportunities?',
        answer:
          'Yes. Aurium Sports prepares representative girls’ squads for international youth tournaments including the Dana Cup (Denmark), Norway Cup (Norway), and Yangshuo Cup (China).',
      },
    ],
  },

  'school-sports-partnerships-nepal': {
    slug: 'school-sports-partnerships-nepal',
    route: '/school-sports-partnerships-nepal',
    eyebrow: 'Aurium SportsEd • Institutional PE & ECA Partnerships',
    h1: 'School Sports & ECA Partnerships in',
    accentWord: 'Nepal.',
    subtitle:
      'Aurium SportsEd partners with progressive schools across Kathmandu, Lalitpur, and Bhaktapur to deliver turnkey Physical Education (PE), Extra-Curricular Activities (ECA), inter-school team coaching, B.U.S.T. student wellbeing, and tournament pathways.',
    seoTitle:
      'School Sports Partnerships & Football ECA Curriculum in Nepal | Aurium SportsEd',
    seoDescription:
      'Partner with Aurium SportsEd for structured school PE, football ECA coaching, child safeguarding, NextSportz student reports, and inter-school tournament management across Kathmandu Valley, Nepal.',
    keywords: [
      'School sports partnerships Nepal',
      'School football ECA coaching Kathmandu',
      'Physical education curriculum schools Nepal',
      'Aurium SportsEd',
      'After school sports program Kathmandu Lalitpur',
    ],
    heroImage: '/images/school.jpg',
    heroImageAlt:
      'Aurium SportsEd certified coaches delivering structured school football ECA training in Kathmandu Valley',
    enquiryKind: 'partner',
    enquiryOption: 'Aurium SportsEd — School PE / ECA Partnership',
    whatsappText:
      'Hi Aurium Sports, we would like to discuss an Aurium SportsEd PE / ECA partnership for our school.',
    locationSlugs: ['baneshwor-kathmandu', 'patan-dhoka-lalitpur'],
    mapQuery: 'House No. 41/11 Ka, Matakumari Marg, Baneshwor Height, Kathmandu, Nepal',
    mapLabel: 'Aurium SportsEd Coordination Desk — Baneshwor Height HQ, Kathmandu',
    coordinatesLabel: 'Serving Partner Schools Across Kathmandu, Lalitpur & Bhaktapur',
    highlightsTitle: 'What Aurium SportsEd Delivers to Partner Schools',
    highlights: [
      {
        title: 'Age-Mapped PE & ECA Curricula (Grades 1–10)',
        detail:
          'Structured termly lesson plans covering motor literacy, football, basketball, and multi-sport fundamentals—never unstructured free play.',
      },
      {
        title: 'Vetted Coaches & Child Safeguarding Compliance',
        detail:
          'Uniformed, safeguarding-trained coaching units with reliable attendance, session logs, and pitch-side first-aid protocols.',
      },
      {
        title: 'B.U.S.T. Mental Wellbeing Integration',
        detail:
          'Every school session weaves in breathing regulation, teamwork reflection, and stress resilience—supporting academic focus alongside physical fitness.',
      },
      {
        title: 'Inter-School Leagues & International Delegations',
        detail:
          'Partner schools gain direct entry into the Aurium Mini League, Aurium International Cup, and collaborative overseas tours such as the Dana Cup and Norway Cup.',
      },
    ],
    curriculumNote:
      'Schools can adopt Aurium SportsEd for morning/afternoon ECA football clubs, full PE department co-management, holiday campus camps, or inter-school tournament hosting.',
    schemaType: 'Service',
    schemaName: 'Aurium SportsEd — School PE & ECA Sports Partnerships in Nepal',
    faqs: [
      {
        question: 'What types of schools can partner with Aurium SportsEd?',
        answer:
          'We partner with primary, secondary, and international schools across Kathmandu, Lalitpur, and Bhaktapur—adapting our curriculum to each campus’s pitch size, timetable, and student age groups.',
      },
      {
        question: 'Does Aurium SportsEd provide equipment and termly student assessments?',
        answer:
          'Yes. Our institutional packages can include age-scaled training equipment, structured termly progress reporting, and NextSportz digital player profiles for school squads.',
      },
      {
        question: 'How can a school principal or sports coordinator request a proposal?',
        answer:
          'Click "Request School Partnership" below, email inquiry@theauriumacademy.com / auriumsports@gmail.com, or message our Sports Director’s desk on WhatsApp at +977-9828978044.',
      },
    ],
  },

  'youth-football-analytics-nextsportz': {
    slug: 'youth-football-analytics-nextsportz',
    route: '/youth-football-analytics-nextsportz',
    eyebrow: 'Player Performance & Digital Passports • NextSportz Analytics',
    h1: 'Youth Football Analytics &',
    accentWord: 'NextSportz TPR.',
    subtitle:
      'Aurium Sports integrates NextSportz Analytics across academy evaluations and competitions—giving young players and parents transparent Total Performance Rating (TPR) Digital Player Cards, match statistics, and long-term developmental tracking.',
    seoTitle:
      'Youth Football Analytics & NextSportz TPR Player Cards in Nepal | Aurium Sports',
    seoDescription:
      'Discover how Aurium Sports uses NextSportz Analytics and TPR Digital Player Cards to track youth football development, match stats, and termly progression in Kathmandu Valley, Nepal.',
    keywords: [
      'Youth football analytics Nepal',
      'NextSportz Nepal',
      'TPR player cards youth football',
      'Digital football player passport Nepal',
      'Aurium Sports player tracking',
    ],
    heroImage: '/images/data-pitch.jpg',
    heroImageAlt:
      'Youth football performance analytics and NextSportz TPR evaluation on pitch in Kathmandu, Nepal',
    enquiryKind: 'register',
    enquiryOption: 'Academy Enrollment with NextSportz TPR Player Tracking',
    whatsappText:
      'Hi Aurium Sports, I would like to learn more about NextSportz TPR Player Cards and youth academy enrollment.',
    locationSlugs: ['baneshwor-kathmandu', 'gairidhara-kathmandu'],
    mapQuery: 'House No. 41/11 Ka, Matakumari Marg, Baneshwor Height, Kathmandu, Nepal',
    mapLabel: 'Evaluation & Analytics HQ — Baneshwor Height, Kathmandu',
    coordinatesLabel: 'Active Across All 5 Kathmandu Valley Hubs & Aurium Mini League',
    highlightsTitle: 'Data-Backed Youth Player Development',
    highlights: [
      {
        title: 'Total Performance Rating (TPR) Player Cards',
        detail:
          'Each Foundation, Youth Development, and Elite player receives structured termly evaluations mapped across technical, tactical, physical, and mental pillars.',
      },
      {
        title: 'Verified League & Tournament Statistics',
        detail:
          'Fixtures in the Aurium Mini League and Aurium International Cup capture structured match data so players see tangible progress across seasons.',
      },
      {
        title: 'Individualized Development Plans (IDP)',
        detail:
          'Coaches use objective termly benchmarks to tailor weak-foot work, scanning habits, and physical load—preventing burnout during adolescent growth spurts.',
      },
      {
        title: 'Independent Platform Partnership',
        detail:
          'NextSportz operates as a dedicated sports technology & analytics platform integrated into Aurium Sports programmes and tournaments for transparent, parent-friendly reporting.',
      },
    ],
    curriculumNote:
      'Analytics at Aurium Sports are used strictly to encourage intrinsic motivation, celebrate personal improvement, and guide constructive coaching—never to pressure young children.',
    schemaType: 'Service',
    schemaName: 'Youth Football Analytics & NextSportz TPR Player Cards — Aurium Sports',
    faqs: [
      {
        question: 'What is a NextSportz TPR Player Card?',
        answer:
          'A NextSportz TPR (Total Performance Rating) Digital Player Card summarizes a youth footballer’s termly technical, tactical, physical, and match progression in a clear visual dossier shared with parents and coaches.',
      },
      {
        question: 'Which Aurium Sports programmes include NextSportz performance tracking?',
        answer:
          'NextSportz TPR tracking is integrated into Foundation (Ages 9–12), Youth Development (Ages 13–16), Girls Development, Invite-Only Elite squads, and Aurium Mini League competitions.',
      },
      {
        question: 'Is NextSportz part of Aurium Sports?',
        answer:
          'Aurium Sports (The Aurium Academy Pvt. Ltd.) and NextSportz are distinct entities collaborating to bring modern sports analytics and digital player passports to youth football in Nepal.',
      },
    ],
  },
};

export const localLandingList = Object.values(localLandingPages);
