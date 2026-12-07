// Training schedule & verified branch directory for Aurium Sports academy cohorts across Kathmandu Valley.

export interface TrainingSlot {
  id: string;
  venueName: string;
  locationSlug: string;
  locationArea: 'Kathmandu' | 'Budhanilkantha' | 'Bhaktapur';
  address: string;
  mapQuery: string;
  ageGroup:
    | 'Little Ballers (Ages 3–5)'
    | 'Academy Prep (Ages 6–8)'
    | 'Foundation (Ages 9–12)'
    | 'Youth Development (Ages 13–16)'
    | 'Goalkeeper (Ages 7–16)'
    | 'Girls Development (Ages 6–16)'
    | 'Elite — Invite Only (Ages 7+)';
  ageRange: string;
  days: string[];
  timing: string;
  sessionType: 'Morning Cohort' | 'Evening Cohort' | 'Weekend Intensive';
  headCoach: string;
  focus: string;
  openSpots: number;
}

export interface TrainingLocation {
  id: string;
  slug: string;
  name: string;
  h1: string;
  area: 'Kathmandu' | 'Budhanilkantha' | 'Bhaktapur';
  neighborhood: string;
  city: 'Kathmandu' | 'Bhaktapur';
  address: string;
  postalCode: string;
  geo: {
    latitude: number;
    longitude: number;
  };
  mapQuery: string;
  description: string;
  intro: string;
  image: string;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  facilityFeatures: string[];
  programmesOffered: string[];
  faqs: { question: string; answer: string }[];
  isHQ: boolean;
}

export const trainingLocations: TrainingLocation[] = [
  {
    id: 'sinamangal',
    slug: 'sinamangal-kathmandu',
    name: 'Sinamangal Branch (Orchid Futsal)',
    h1: 'Football Training in Sinamangal, Kathmandu',
    area: 'Kathmandu',
    neighborhood: 'Sinamangal',
    city: 'Kathmandu',
    address: 'Orchid Futsal, Sinamangal, Kathmandu',
    postalCode: '44600',
    geo: {
      latitude: 27.698,
      longitude: 85.349,
    },
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    description:
      'Central Kathmandu training branch at Orchid Futsal, Sinamangal with floodlit turf, goalkeeper conditioning, and B.U.S.T. athlete wellbeing.',
    intro:
      'Aurium Sports operates its Sinamangal, Kathmandu training branch at Orchid Futsal. Serving families across Sinamangal, Baneshwor, Battisputali, Tinkune, and Koteshwor, this branch hosts age-specific coaching for Little Ballers (Ages 3–5), Academy Prep (Ages 6–8), Foundation (Ages 9–12), Youth Development (Ages 13–16), Specialist Goalkeeping, and Invite-Only Elite squads.',
    image: '/images/academy.jpg',
    imageAlt:
      'Youth football players practicing ball mastery at Aurium Sports Sinamangal branch in Kathmandu',
    seoTitle:
      'Football Academy in Sinamangal, Kathmandu | Kids Football Coaching | Aurium Sports',
    seoDescription:
      'Join Aurium Sports at our Sinamangal, Kathmandu branch (Orchid Futsal): structured football coaching for children aged 3–16, specialist goalkeeper training, and B.U.S.T. wellbeing.',
    primaryKeyword: 'Football academy Sinamangal',
    secondaryKeywords: [
      'Football coaching Sinamangal Kathmandu',
      'Football training Kathmandu',
      'Orchid Futsal football academy',
      'Goalkeeper training Kathmandu',
    ],
    facilityFeatures: [
      'Floodlit artificial turf training pitch at Orchid Futsal',
      'Dedicated Goalkeeper Reflex & Conditioning Zone',
      'B.U.S.T. Breathing & Post-Session Reflection Programme',
      'Certified first-aid station & parent viewing area',
    ],
    programmesOffered: [
      'Little Ballers (Ages 3–5)',
      'Academy Prep (Ages 6–8)',
      'Foundation (Ages 9–12)',
      'Youth Development (Ages 13–16)',
      'Goalkeeper (Ages 7–16)',
      'Elite — Invite Only (Ages 7+)',
    ],
    faqs: [
      {
        question: 'Where is the Aurium Sports Sinamangal branch located?',
        answer:
          'Our Sinamangal training branch operates at Orchid Futsal in Sinamangal, Kathmandu, easily accessible from Baneshwor, Battisputali, Tinkune, and the Airport area.',
      },
      {
        question: 'What age groups train at the Sinamangal branch?',
        answer:
          'Sinamangal hosts cohorts for Ages 3 to 16, including Little Ballers (Ages 3–5) on weekends, Academy Prep (Ages 6–8), Foundation (Ages 9–12), Youth Development (Ages 13–16), Specialist Goalkeeper clinics, and Invite-Only Elite sessions.',
      },
      {
        question: 'How can my child book a trial session in Sinamangal?',
        answer:
          'Click "Book a Spot" on any Sinamangal schedule slot or message our coaching desk on WhatsApp at +977 9828978044 to reserve a trial session.',
      },
    ],
    isHQ: true,
  },
  {
    id: 'shantinagar',
    slug: 'shantinagar-kathmandu',
    name: 'Shantinagar Branch (Shantinagar Futsal)',
    h1: 'Football Training in Shantinagar, Kathmandu',
    area: 'Kathmandu',
    neighborhood: 'Shantinagar',
    city: 'Kathmandu',
    address: 'Shantinagar Futsal, Shantinagar, Kathmandu',
    postalCode: '44600',
    geo: {
      latitude: 27.6889,
      longitude: 85.3458,
    },
    mapQuery: 'Shantinagar Futsal, Shantinagar, Kathmandu, Nepal',
    description:
      'Accessible Kathmandu branch at Shantinagar Futsal for after-school youth cohorts, Girls Development, and technical ball mastery.',
    intro:
      'Located at Shantinagar Futsal in Kathmandu, the Aurium Sports Shantinagar branch serves young footballers from Shantinagar, New Baneshwor, Minbhawan, Aloknagar, Tinkune, and Patan-adjacent neighborhoods. It hosts dedicated Girls Football Development (Ages 6–16), Academy Prep, Foundation, and Youth Development sessions.',
    image: '/images/girls-football.jpg',
    imageAlt:
      'Girls and youth football training session at Aurium Sports Shantinagar branch in Kathmandu',
    seoTitle:
      'Football Academy in Shantinagar, Kathmandu | Girls & Youth Football | Aurium Sports',
    seoDescription:
      'Structured youth and girls football training in Shantinagar, Kathmandu. Join Aurium Sports at Shantinagar Futsal for Ages 6–16 cohorts, Girls Development, and international tour prep.',
    primaryKeyword: 'Football training Shantinagar',
    secondaryKeywords: [
      'Shantinagar Futsal football academy',
      'Girls football training Kathmandu',
      'Youth football coaching New Baneshwor Shantinagar',
      'Kids football classes Shantinagar',
    ],
    facilityFeatures: [
      'Enclosed floodlit turf pitch at Shantinagar Futsal',
      'Dedicated Girls Development (Ages 6–16) coaching track',
      'After-school weekday and weekend training slots',
      'Safe parent drop-off zone & certified safeguarding officer',
    ],
    programmesOffered: [
      'Academy Prep (Ages 6–8)',
      'Foundation (Ages 9–12)',
      'Youth Development (Ages 13–16)',
      'Girls Development (Ages 6–16)',
      'Elite — Invite Only (Ages 7+)',
    ],
    faqs: [
      {
        question: 'Which programmes run at the Shantinagar, Kathmandu branch?',
        answer:
          'Our Shantinagar branch runs the dedicated Girls Development Programme (Ages 6–16), Academy Prep (Ages 6–8), Foundation (Ages 9–12), and Youth Development (Ages 13–16) weekday and weekend cohorts.',
      },
      {
        question: 'Can girls with no prior football experience join at Shantinagar?',
        answer:
          'Yes! Our Girls Development Programme welcomes complete beginners alongside competitive players, building confidence, ball mastery, and teamwork in a supportive environment.',
      },
    ],
    isHQ: false,
  },
  {
    id: 'sirutar',
    slug: 'sirutar-bhaktapur',
    name: 'Sirutar Branch (Countryside Recreation Center)',
    h1: 'Football Training in Sirutar, Bhaktapur',
    area: 'Bhaktapur',
    neighborhood: 'Sirutar',
    city: 'Bhaktapur',
    address: 'Countryside Recreation Center, Sirutar, Bhaktapur, Nepal',
    postalCode: '44800',
    geo: {
      latitude: 27.6495,
      longitude: 85.3672,
    },
    mapQuery: 'Countryside Recreation Center, Sirutar, Bhaktapur, Nepal',
    description:
      'Bhaktapur grassroots training branch at Countryside Recreation Center in Sirutar focusing on technical fundamentals and stamina circuits.',
    intro:
      'The Aurium Sports Sirutar branch at Countryside Recreation Center brings structured grassroots football coaching to Bhaktapur and nearby Lalitpur/Imadol families, serving players from Sirutar, Balkot, Kaushaltar, Gatthaghar, Imadol, and Suryabinayak. Morning and weekend cohorts build core technical fundamentals, agility, and competitive readiness for the Aurium Mini League.',
    image: '/images/tournament.jpg',
    imageAlt:
      'Youth footballers training at Aurium Sports Sirutar branch in Bhaktapur',
    seoTitle:
      'Football Training in Sirutar, Bhaktapur | Youth Football Coaching | Aurium Sports',
    seoDescription:
      'Structured youth football coaching in Sirutar, Bhaktapur at Countryside Recreation Center. Join Aurium Sports for technical ball mastery, conditioning, and league play.',
    primaryKeyword: 'Football training Bhaktapur',
    secondaryKeywords: [
      'Football coaching Sirutar',
      'Youth football academy Bhaktapur',
      'Kids football classes Balkot Sirutar',
    ],
    facilityFeatures: [
      'Dedicated training pitch at Countryside Recreation Center, Sirutar',
      'Pre-school morning and weekend training schedules',
      'Direct pathway into Aurium Mini League (AML) squads',
      'B.U.S.T. warm-up, injury prevention & hydration monitoring',
    ],
    programmesOffered: [
      'Little Ballers (Ages 3–5)',
      'Academy Prep (Ages 6–8)',
      'Foundation (Ages 9–12)',
    ],
    faqs: [
      {
        question: 'What are the training days and timings at the Sirutar, Bhaktapur branch?',
        answer:
          'Our Foundation (Ages 9–12) morning cohort in Sirutar, Bhaktapur trains three days a week on Tuesday, Thursday, and Saturday from 6:45 AM to 8:15 AM, with weekend early-years sessions also available.',
      },
      {
        question: 'Do players from the Sirutar branch compete in Aurium tournaments?',
        answer:
          'Yes. Players training at Sirutar represent the Bhaktapur cohort in the seasonal Aurium Mini League (AML) and receive full NextSportz digital player cards.',
      },
    ],
    isHQ: false,
  },
  {
    id: 'nikoshera',
    slug: 'nikoshera-bhaktapur',
    name: 'Nikoshera Branch (Dreams Sindhu Futsal)',
    h1: 'Football Training in Nikoshera, Bhaktapur',
    area: 'Bhaktapur',
    neighborhood: 'Nikoshera',
    city: 'Bhaktapur',
    address: 'Dreams Sindhu Futsal, Nikoshera, Bhaktapur, Nepal',
    postalCode: '44800',
    geo: {
      latitude: 27.681,
      longitude: 85.398,
    },
    mapQuery: 'Dreams Sindhu Futsal, Nikoshera, Bhaktapur, Nepal',
    description:
      'Bhaktapur after-school and weekend training branch at Dreams Sindhu Futsal in Nikoshera for junior and youth development squads.',
    intro:
      'Serving families across Nikoshera, Madhyapur Thimi, Bode, Sallaghari, Kaushaltar, and Bhaktapur, the Aurium Sports Nikoshera branch at Dreams Sindhu Futsal delivers structured ball mastery, tactical awareness, and age-appropriate conditioning for boys and girls.',
    image: '/images/little-ballers.jpg',
    imageAlt:
      'Young footballers practicing ball control at Aurium Sports Nikoshera branch in Bhaktapur',
    seoTitle:
      'Football Academy in Nikoshera, Bhaktapur | Dreams Sindhu Futsal | Aurium Sports',
    seoDescription:
      'Enroll your child in youth football classes in Nikoshera, Bhaktapur (Dreams Sindhu Futsal) with certified Aurium Sports coaches for Ages 6–16.',
    primaryKeyword: 'Football academy Nikoshera Bhaktapur',
    secondaryKeywords: [
      'Dreams Sindhu Futsal football coaching',
      'Kids football training Thimi Nikoshera',
      'Youth football Bhaktapur',
    ],
    facilityFeatures: [
      'Enclosed turf pitch at Dreams Sindhu Futsal, Nikoshera',
      'Age-scaled mini-goals and structured passing zones',
      'Afternoon and weekend cohorts for school-going players',
      'Certified safeguarding & low player-to-coach ratio',
    ],
    programmesOffered: [
      'Academy Prep (Ages 6–8)',
      'Foundation (Ages 9–12)',
      'Youth Development (Ages 13–16)',
    ],
    faqs: [
      {
        question: 'Where is the Nikoshera branch located?',
        answer:
          'Our Nikoshera, Bhaktapur branch trains at Dreams Sindhu Futsal, conveniently accessible from Madhyapur Thimi, Bode, Sallaghari, and Bhaktapur.',
      },
      {
        question: 'Which age groups can join at Nikoshera?',
        answer:
          'Players aged 6 to 16 can enroll in Academy Prep (Ages 6–8), Foundation (Ages 9–12), and Youth Development (Ages 13–16) cohorts at Nikoshera.',
      },
    ],
    isHQ: false,
  },
  {
    id: 'budhanilkantha',
    slug: 'budhanilkantha-kathmandu',
    name: 'Budhanilkantha Branch (Pasikot)',
    h1: 'Football Training in Budhanilkantha, Kathmandu',
    area: 'Budhanilkantha',
    neighborhood: 'Budhanilkantha / Pasikot',
    city: 'Kathmandu',
    address: 'Pasikot, Budhanilkantha, Kathmandu, Nepal',
    postalCode: '44600',
    geo: {
      latitude: 27.768,
      longitude: 85.356,
    },
    mapQuery: 'Pasikot, Budhanilkantha, Kathmandu, Nepal',
    description:
      'North Kathmandu training branch in Pasikot, Budhanilkantha delivering early-years motor discovery, foundation mastery, and youth development.',
    intro:
      'Located in Pasikot, Budhanilkantha, our North Kathmandu branch serves families from Budhanilkantha, Pasikot, Hattigauda, Chapali, Bansbari, and Maharajgunj. Sessions cover Little Ballers (Ages 3–5), Academy Prep (Ages 6–8), Foundation (Ages 9–12), and Youth Development (Ages 13–16) with full B.U.S.T. wellbeing integration.',
    image: '/images/academy.jpg',
    imageAlt:
      'Youth footballers training at Aurium Sports Budhanilkantha Pasikot branch in Kathmandu',
    seoTitle:
      'Football Academy in Budhanilkantha, Kathmandu | Kids Football Coaching | Aurium Sports',
    seoDescription:
      'Join Aurium Sports in Budhanilkantha (Pasikot), Kathmandu. Structured youth football coaching for boys and girls aged 3–16 with certified coaches and B.U.S.T. wellbeing.',
    primaryKeyword: 'Football academy Budhanilkantha',
    secondaryKeywords: [
      'Football training Budanilkantha Pasikot',
      'Kids football coaching Hattigauda Maharajgunj',
      'Youth football academy North Kathmandu',
    ],
    facilityFeatures: [
      'Dedicated North Kathmandu training ground in Pasikot, Budhanilkantha',
      'Early-years motor literacy & ball-mastery equipment',
      'Weekend and after-school cohorts for Ages 3–16',
      'Direct pathway to Aurium Mini League and NextSportz player profiling',
    ],
    programmesOffered: [
      'Little Ballers (Ages 3–5)',
      'Academy Prep (Ages 6–8)',
      'Foundation (Ages 9–12)',
      'Youth Development (Ages 13–16)',
    ],
    faqs: [
      {
        question: 'Where is the Budhanilkantha branch located?',
        answer:
          'Our Budhanilkantha branch operates in Pasikot, Budhanilkantha, Kathmandu, serving families across Budhanilkantha, Hattigauda, Chapali, Maharajgunj, and Bansbari.',
      },
      {
        question: 'What ages can train at the Budhanilkantha branch?',
        answer:
          'We welcome boys and girls aged 3 to 16 across Little Ballers (Ages 3–5), Academy Prep (Ages 6–8), Foundation (Ages 9–12), and Youth Development (Ages 13–16).',
      },
    ],
    isHQ: false,
  },
];

export const getTrainingLocation = (slug: string) =>
  trainingLocations.find((loc) => loc.slug === slug);

export const trainingSchedule: TrainingSlot[] = [
  // Little Ballers (Ages 3-5)
  {
    id: 'slot-lb-1',
    venueName: 'Sinamangal Branch (Orchid Futsal)',
    locationSlug: 'sinamangal-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Orchid Futsal, Sinamangal, Kathmandu',
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    ageGroup: 'Little Ballers (Ages 3–5)',
    ageRange: 'Ages 3 to 5',
    days: ['Saturday', 'Sunday'],
    timing: '8:30 AM – 9:30 AM',
    sessionType: 'Weekend Intensive',
    headCoach: 'Early-Years & Motor Literacy Directorate',
    focus: 'Imaginative mini-games, ABCs (Agility, Balance & Coordination), ball familiarity & joyful team play',
    openSpots: 5,
  },
  {
    id: 'slot-lb-2',
    venueName: 'Budhanilkantha Branch (Pasikot)',
    locationSlug: 'budhanilkantha-kathmandu',
    locationArea: 'Budhanilkantha',
    address: 'Pasikot, Budhanilkantha, Kathmandu',
    mapQuery: 'Pasikot, Budhanilkantha, Kathmandu, Nepal',
    ageGroup: 'Little Ballers (Ages 3–5)',
    ageRange: 'Ages 3 to 5',
    days: ['Saturday', 'Sunday'],
    timing: '9:00 AM – 10:00 AM',
    sessionType: 'Weekend Intensive',
    headCoach: 'North Kathmandu Early-Years Directorate',
    focus: 'Sensory movement, spatial awareness, fundamental ball rolling, kicking & positive group habits',
    openSpots: 6,
  },

  // Academy Prep (Ages 6-8)
  {
    id: 'slot-ap-1',
    venueName: 'Sinamangal Branch (Orchid Futsal)',
    locationSlug: 'sinamangal-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Orchid Futsal, Sinamangal, Kathmandu',
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    ageGroup: 'Academy Prep (Ages 6–8)',
    ageRange: 'Ages 6 to 8',
    days: ['Tuesday', 'Thursday', 'Saturday'],
    timing: '7:00 AM – 8:15 AM',
    sessionType: 'Morning Cohort',
    headCoach: 'Foundation & Prep Technical Directorate',
    focus: 'Ball mastery (coerver touches), dribbling, 1v1 confidence, basic passing & small-sided 4v4 games',
    openSpots: 4,
  },
  {
    id: 'slot-ap-2',
    venueName: 'Nikoshera Branch (Dreams Sindhu Futsal)',
    locationSlug: 'nikoshera-bhaktapur',
    locationArea: 'Bhaktapur',
    address: 'Dreams Sindhu Futsal, Nikoshera, Bhaktapur',
    mapQuery: 'Dreams Sindhu Futsal, Nikoshera, Bhaktapur, Nepal',
    ageGroup: 'Academy Prep (Ages 6–8)',
    ageRange: 'Ages 6 to 8',
    days: ['Friday', 'Saturday'],
    timing: '3:45 PM – 5:00 PM (Fri) / 8:00 AM – 9:15 AM (Sat)',
    sessionType: 'Weekend Intensive',
    headCoach: 'Bhaktapur Prep Coaching Staff',
    focus: 'First-touch reception, turning with both feet, shooting mechanics & joyful competitive scrimmages',
    openSpots: 6,
  },

  // Foundation (Ages 9-12)
  {
    id: 'slot-1',
    venueName: 'Sinamangal Branch (Orchid Futsal)',
    locationSlug: 'sinamangal-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Orchid Futsal, Sinamangal, Kathmandu',
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    ageGroup: 'Foundation (Ages 9–12)',
    ageRange: 'Ages 9 to 12',
    days: ['Monday', 'Wednesday', 'Friday'],
    timing: '4:00 PM – 5:30 PM',
    sessionType: 'Evening Cohort',
    headCoach: 'Senior Academy Technical Directorate',
    focus: 'First-touch mastery, 1v1 attacking & defending, positional rondos & B.U.S.T. composure resets',
    openSpots: 5,
  },
  {
    id: 'slot-2',
    venueName: 'Shantinagar Branch (Shantinagar Futsal)',
    locationSlug: 'shantinagar-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Shantinagar Futsal, Shantinagar, Kathmandu',
    mapQuery: 'Shantinagar Futsal, Shantinagar, Kathmandu, Nepal',
    ageGroup: 'Foundation (Ages 9–12)',
    ageRange: 'Ages 9 to 12',
    days: ['Saturday', 'Sunday'],
    timing: '8:00 AM – 9:30 AM',
    sessionType: 'Weekend Intensive',
    headCoach: 'Kathmandu Technical Staff',
    focus: 'Weekend tactical matchplay, spatial awareness, small-sided 7v7 transitions & NextSportz TPR tracking',
    openSpots: 4,
  },
  {
    id: 'slot-6',
    venueName: 'Nikoshera Branch (Dreams Sindhu Futsal)',
    locationSlug: 'nikoshera-bhaktapur',
    locationArea: 'Bhaktapur',
    address: 'Dreams Sindhu Futsal, Nikoshera, Bhaktapur',
    mapQuery: 'Dreams Sindhu Futsal, Nikoshera, Bhaktapur, Nepal',
    ageGroup: 'Foundation (Ages 9–12)',
    ageRange: 'Ages 9 to 12',
    days: ['Monday', 'Wednesday', 'Friday'],
    timing: '4:00 PM – 5:30 PM',
    sessionType: 'Evening Cohort',
    headCoach: 'Bhaktapur Technical Directorate',
    focus: 'After-school technical passing combinations, tactical transitions & B.U.S.T. athletic habits',
    openSpots: 7,
  },
  {
    id: 'slot-7',
    venueName: 'Sirutar Branch (Countryside Recreation Center)',
    locationSlug: 'sirutar-bhaktapur',
    locationArea: 'Bhaktapur',
    address: 'Countryside Recreation Center, Sirutar, Bhaktapur',
    mapQuery: 'Countryside Recreation Center, Sirutar, Bhaktapur, Nepal',
    ageGroup: 'Foundation (Ages 9–12)',
    ageRange: 'Ages 9 to 12',
    days: ['Tuesday', 'Thursday', 'Saturday'],
    timing: '6:45 AM – 8:15 AM',
    sessionType: 'Morning Cohort',
    headCoach: 'Bhaktapur Technical Directorate',
    focus: 'Core technical fundamentals, stamina circuits & Aurium Mini League preparation',
    openSpots: 6,
  },

  // Youth Development (Ages 13-16)
  {
    id: 'slot-4',
    venueName: 'Sinamangal Branch (Orchid Futsal)',
    locationSlug: 'sinamangal-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Orchid Futsal, Sinamangal, Kathmandu',
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    ageGroup: 'Youth Development (Ages 13–16)',
    ageRange: 'Ages 13 to 16',
    days: ['Tuesday', 'Thursday', 'Sunday'],
    timing: '4:30 PM – 6:00 PM',
    sessionType: 'Evening Cohort',
    headCoach: 'Youth Development & S&C Directorate',
    focus: 'Tactical systems, phase transitions, athletic conditioning & NextSportz TPR evaluation',
    openSpots: 4,
  },
  {
    id: 'slot-8',
    venueName: 'Budhanilkantha Branch (Pasikot)',
    locationSlug: 'budhanilkantha-kathmandu',
    locationArea: 'Budhanilkantha',
    address: 'Pasikot, Budhanilkantha, Kathmandu',
    mapQuery: 'Pasikot, Budhanilkantha, Kathmandu, Nepal',
    ageGroup: 'Youth Development (Ages 13–16)',
    ageRange: 'Ages 13 to 16',
    days: ['Monday', 'Wednesday', 'Thursday'],
    timing: '5:00 PM – 6:30 PM',
    sessionType: 'Evening Cohort',
    headCoach: 'Sports Science & S&C Directorate',
    focus: 'Strength & conditioning, athletic speed mechanics, defensive structure & match readiness',
    openSpots: 4,
  },

  // Goalkeeper (Ages 7-16)
  {
    id: 'slot-3',
    venueName: 'Sinamangal Branch (Orchid Futsal)',
    locationSlug: 'sinamangal-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Orchid Futsal, Sinamangal, Kathmandu',
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    ageGroup: 'Goalkeeper (Ages 7–16)',
    ageRange: 'Ages 7 to 16 (All Tiers)',
    days: ['Tuesday', 'Thursday', 'Saturday'],
    timing: '7:00 AM – 8:30 AM',
    sessionType: 'Morning Cohort',
    headCoach: 'Head of Goalkeeping & Reflex Lab',
    focus: 'Shot-stopping reflexes, diving mechanics, 1v1 angles, box command & sweeper-keeper distribution',
    openSpots: 3,
  },

  // Girls Development (Ages 6-16)
  {
    id: 'slot-5',
    venueName: 'Shantinagar Branch (Shantinagar Futsal)',
    locationSlug: 'shantinagar-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Shantinagar Futsal, Shantinagar, Kathmandu',
    mapQuery: 'Shantinagar Futsal, Shantinagar, Kathmandu, Nepal',
    ageGroup: 'Girls Development (Ages 6–16)',
    ageRange: 'Ages 6 to 16 (Girls)',
    days: ['Monday', 'Wednesday', 'Friday'],
    timing: '4:30 PM – 6:00 PM',
    sessionType: 'Evening Cohort',
    headCoach: 'Girls Development & International Tour Directorate',
    focus: 'Core technical-tactical skills, confidence building & preparation for Dana Cup, Norway Cup & Yangshuo Cup',
    openSpots: 4,
  },

  // Elite — Invite Only (Ages 7+)
  {
    id: 'slot-elite-1',
    venueName: 'Sinamangal & Shantinagar Branches',
    locationSlug: 'sinamangal-kathmandu',
    locationArea: 'Kathmandu',
    address: 'Sinamangal (Orchid Futsal) & Shantinagar (Shantinagar Futsal)',
    mapQuery: 'Orchid Futsal, Sinamangal, Kathmandu, Nepal',
    ageGroup: 'Elite — Invite Only (Ages 7+)',
    ageRange: 'Ages 7 to 16 (By Selection)',
    days: ['Wednesday', 'Saturday', 'Sunday'],
    timing: 'Additional High-Performance Sessions (90 Mins)',
    sessionType: 'Evening Cohort',
    headCoach: 'Elite High-Performance Directorate (IDP)',
    focus: 'Additional weekly coaching hours, individualized developmental pacing (IDP), video/NextSportz analysis & international tournament squad preparation (Dana Cup, Norway Cup, Yangshuo Cup)',
    openSpots: 3,
  },
];
