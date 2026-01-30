
import { Person, Visit } from './types';

const NICKNAMES = [
  "Atlas", "Luna", "Zenith", "Solstice", "Nova", "River", "Sage", "Pheonix", "Willow", "Jasper",
  "Aria", "Orion", "Lyra", "Cyrus", "Ember", "Skye", "Kai", "Indigo", "Rowan", "Finn",
  "Milo", "Arlo", "Ezra", "Silas", "Felix", "Oscar", "Hugo", "Leo", "Theo", "Jude",
  "Sienna", "Hazel", "Ivy", "Ruby", "Violet", "Aurora", "Iris", "Freya", "Clara", "Alice",
  "Miles", "Graham", "Sawyer", "Brooks", "Reed", "Knox", "Wilder", "Archer", "Hunter", "Fisher",
  "Nova", "Stella", "Luna", "Celeste", "Skylar", "Marlowe", "Sutton", "Remi", "Juniper", "Wren",
  "Caleb", "Isaac", "Asher", "Levi", "Gideon", "Malachi", "Thatcher", "Bodhi", "Zion", "Rhys",
  "Quinn", "Sloane", "Parker", "Emerson", "Hadley", "Piper", "Reese", "Sawyer", "Blake", "Charlie",
  "Atticus", "Sebastian", "Julian", "Oliver", "Arthur", "Everett", "Beau", "Caspian", "Stellan", "Soren",
  "Amara", "Elowen", "Zinnia", "Opal", "Flora", "Clementine", "Beatrix", "Margot", "Thea", "Elara"
];

const generateRandomVisits = (personIndex: number): Visit[] => {
  const visits: Visit[] = [];
  const numVisits = Math.floor(Math.random() * 4) + 1; // 1 to 4 visits
  const years = [2024, 2025, 2026];

  for (let i = 0; i < numVisits; i++) {
    const year = years[Math.floor(Math.random() * years.length)];
    const startMonth = Math.floor(Math.random() * 12);
    const startDay = Math.floor(Math.random() * 28) + 1;
    
    // Duration from 3 days to 45 days, unless they are an "always" type
    let duration = Math.floor(Math.random() * 42) + 3;
    
    // Make some people "residents" (index divisible by 15)
    if (personIndex % 15 === 0) {
      duration = 360; 
    }

    const startDate = new Date(year, startMonth, startDay);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + duration);

    visits.push({
      id: `v-${personIndex}-${i}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    });
  }

  return visits;
};

export const SAMPLE_PEOPLE: Person[] = NICKNAMES.map((name, index) => ({
  id: `p-${index}`,
  nickname: name,
  isFriend: Math.random() > 0.75, // 25% are friends
  visits: generateRandomVisits(index)
}));
