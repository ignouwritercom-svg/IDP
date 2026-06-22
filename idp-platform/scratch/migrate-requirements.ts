import { PrismaClient } from '@prisma/client';
import reqsData from './country-requirements.json';

const prisma = new PrismaClient();

// Flag and details map from prisma/seed.ts CD array to preserve flags, continents, side
const CD = [
  {id:'algeria',f:'🇩🇿',n:'Algeria',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Africa'},
  {id:'angola',f:'🇦🇴',n:'Angola',conv:'G',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Africa'},
  {id:'egypt',f:'🇪🇬',n:'Egypt',conv:'B',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Africa'},
  {id:'kenya',f:'🇰🇪',n:'Kenya',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'morocco',f:'🇲🇦',n:'Morocco',conv:'B',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Africa'},
  {id:'namibia',f:'🇳🇦',n:'Namibia',conv:'G',phys:false,side:'L',v3:true,city:60,hw:120,cont:'Africa'},
  {id:'nigeria',f:'🇳🇬',n:'Nigeria',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'south-africa',f:'🇿🇦',n:'South Africa',conv:'B',phys:false,side:'L',v3:true,city:60,hw:120,cont:'Africa'},
  {id:'tanzania',f:'🇹🇿',n:'Tanzania',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'ghana',f:'🇬🇭',n:'Ghana',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'ethiopia',f:'🇪🇹',n:'Ethiopia',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'rwanda',f:'🇷🇼',n:'Rwanda',conv:'G',phys:false,side:'R',v3:true,city:40,hw:80,cont:'Africa'},
  {id:'mozambique',f:'🇲🇿',n:'Mozambique',conv:'G',phys:false,side:'L',v3:true,city:60,hw:100,cont:'Africa'},
  {id:'zambia',f:'🇿🇲',n:'Zambia',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'zimbabwe',f:'🇿🇼',n:'Zimbabwe',conv:'G',phys:false,side:'L',v3:true,city:60,hw:120,cont:'Africa'},
  {id:'uganda',f:'🇺🇬',n:'Uganda',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa'},
  {id:'senegal',f:'🇸🇳',n:'Senegal',conv:'G',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Africa'},
  {id:'cameroon',f:'🇨🇲',n:'Cameroon',conv:'G',phys:false,side:'R',v3:true,city:60,hw:90,cont:'Africa'},
  {id:'mauritius',f:'🇲🇺',n:'Mauritius',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Africa'},
  {id:'madagascar',f:'🇲🇬',n:'Madagascar',conv:'G',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Africa'},
  {id:'usa',f:'🇺🇸',n:'USA',conv:'G',phys:false,side:'R',v3:true,city:50,hw:105,cont:'Americas'},
  {id:'canada',f:'🇨🇦',n:'Canada',conv:'B',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Americas'},
  {id:'mexico',f:'🇲🇽',n:'Mexico',conv:'G',phys:false,side:'R',v3:true,city:50,hw:110,cont:'Americas'},
  {id:'brazil',f:'🇧🇷',n:'Brazil',conv:'B',phys:false,side:'R',v3:true,city:60,hw:110,cont:'Americas'},
  {id:'argentina',f:'🇦🇷',n:'Argentina',conv:'B',phys:false,side:'R',v3:true,city:60,hw:130,cont:'Americas'},
  {id:'chile',f:'🇨🇱',n:'Chile',conv:'G',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Americas'},
  {id:'colombia',f:'🇨🇴',n:'Colombia',conv:'G',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Americas'},
  {id:'peru',f:'🇵🇪',n:'Peru',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Americas'},
  {id:'costa-rica',f:'🇨🇷',n:'Costa Rica',conv:'G',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Americas'},
  {id:'cuba',f:'🇨🇺',n:'Cuba',conv:'B',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Americas'},
  {id:'jamaica',f:'🇯🇲',n:'Jamaica',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Americas'},
  {id:'thailand',f:'🇹🇭',n:'Thailand',conv:'G',phys:true,side:'L',v3:false,city:60,hw:110,cont:'Asia'},
  {id:'uae',f:'🇦🇪',n:'UAE / Dubai',conv:'G',phys:true,side:'R',v3:false,city:60,hw:120,cont:'Asia'},
  {id:'indonesia',f:'🇮🇩',n:'Bali / Indonesia',conv:'G',phys:true,side:'L',v3:false,city:50,hw:80,cont:'Asia'},
  {id:'malaysia',f:'🇲🇾',n:'Malaysia',conv:'G',phys:false,side:'L',v3:true,city:60,hw:110,cont:'Asia'},
  {id:'singapore',f:'🇸🇬',n:'Singapore',conv:'G',phys:false,side:'L',v3:true,city:50,hw:90,cont:'Asia'},
  {id:'philippines',f:'🇵🇭',n:'Philippines',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia'},
  {id:'vietnam',f:'🇻🇳',n:'Vietnam',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia'},
  {id:'cambodia',f:'🇰🇭',n:'Cambodia',conv:'G',phys:false,side:'R',v3:true,city:60,hw:90,cont:'Asia'},
  {id:'japan',f:'🇯🇵',n:'Japan',conv:'G',phys:false,side:'L',v3:false,city:40,hw:100,cont:'Asia'},
  {id:'china',f:'🇨🇳',n:'China',conv:'G',phys:false,side:'R',v3:false,city:50,hw:120,cont:'Asia'},
  {id:'south-korea',f:'🇰🇷',n:'South Korea',conv:'G',phys:false,side:'R',v3:false,city:50,hw:100,cont:'Asia'},
  {id:'india',f:'🇮🇳',n:'India',conv:'B',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Asia'},
  {id:'sri-lanka',f:'🇱🇰',n:'Sri Lanka',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Asia'},
  {id:'saudi-arabia',f:'🇸🇦',n:'Saudi Arabia',conv:'G',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Asia'},
  {id:'qatar',f:'🇶🇦',n:'Qatar',conv:'G',phys:false,side:'R',v3:true,city:80,hw:120,cont:'Asia'},
  {id:'kuwait',f:'🇰🇼',n:'Kuwait',conv:'G',phys:false,side:'R',v3:true,city:80,hw:120,cont:'Asia'},
  {id:'oman',f:'🇴🇲',n:'Oman',conv:'G',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Asia'},
  {id:'jordan',f:'🇯🇴',n:'Jordan',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia'},
  {id:'israel',f:'🇮🇱',n:'Israel',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia'},
  {id:'pakistan',f:'🇵🇰',n:'Pakistan',conv:'G',phys:false,side:'L',v3:true,city:50,hw:120,cont:'Asia'},
  {id:'taiwan',f:'🇹🇼',n:'Taiwan',conv:'G',phys:true,side:'R',v3:false,city:50,hw:110,cont:'Asia'},
  {id:'spain',f:'🇪🇸',n:'Spain',conv:'B',phys:true,side:'R',v3:false,city:50,hw:120,cont:'Europe'},
  {id:'france',f:'🇫🇷',n:'France',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'germany',f:'🇩🇪',n:'Germany',conv:'B',phys:false,side:'R',v3:true,city:50,hw:999,cont:'Europe'},
  {id:'italy',f:'🇮🇹',n:'Italy',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'uk',f:'🇬🇧',n:'United Kingdom',conv:'G',phys:false,side:'L',v3:true,city:48,hw:112,cont:'Europe'},
  {id:'greece',f:'🇬🇷',n:'Greece',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'netherlands',f:'🇳🇱',n:'Netherlands',conv:'B',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Europe'},
  {id:'portugal',f:'🇵🇹',n:'Portugal',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe'},
  {id:'switzerland',f:'🇨🇭',n:'Switzerland',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe'},
  {id:'austria',f:'🇦🇹',n:'Austria',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'norway',f:'🇳🇴',n:'Norway',conv:'B',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Europe'},
  {id:'sweden',f:'🇸🇪',n:'Sweden',conv:'B',phys:false,side:'R',v3:true,city:50,hw:110,cont:'Europe'},
  {id:'denmark',f:'🇩🇰',n:'Denmark',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'finland',f:'🇫🇮',n:'Finland',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe'},
  {id:'ireland',f:'🇮🇪',n:'Ireland',conv:'B',phys:false,side:'L',v3:true,city:50,hw:120,cont:'Europe'},
  {id:'poland',f:'🇵🇱',n:'Poland',conv:'V',phys:false,side:'R',v3:true,city:50,hw:140,cont:'Europe'},
  {id:'czech-rep',f:'🇨🇿',n:'Czech Republic',conv:'V',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'hungary',f:'🇭🇺',n:'Hungary',conv:'V',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'romania',f:'🇷🇴',n:'Romania',conv:'V',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'turkey',f:'🇹🇷',n:'Turkey',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe'},
  {id:'croatia',f:'🇭🇷',n:'Croatia',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe'},
  {id:'georgia',f:'🇬🇪',n:'Georgia',conv:'V',phys:false,side:'R',v3:true,city:60,hw:110,cont:'Europe'},
  {id:'iceland',f:'🇮🇸',n:'Iceland',conv:'G',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Europe'},
  {id:'belgium',f:'🇧🇪',n:'Belgium',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe'},
  {id:'albania',f:'🇦🇱',n:'Albania',conv:'B',phys:false,side:'R',v3:true,city:40,hw:110,cont:'Europe'},
  {id:'serbia',f:'🇷🇸',n:'Serbia',conv:'B',phys:false,side:'R',v3:true,city:60,hw:130,cont:'Europe'},
  {id:'ukraine',f:'🇺🇦',n:'Ukraine',conv:'V',phys:false,side:'R',v3:true,city:60,hw:130,cont:'Europe'},
  {id:'russia',f:'🇷🇺',n:'Russia',conv:'B',phys:false,side:'R',v3:true,city:60,hw:110,cont:'Europe'},
  {id:'australia',f:'🇦🇺',n:'Australia',conv:'G',phys:false,side:'L',v3:true,city:50,hw:110,cont:'Oceania'},
  {id:'new-zealand',f:'🇳🇿',n:'New Zealand',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Oceania'},
  {id:'fiji',f:'🇫🇯',n:'Fiji',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Oceania'},
  {id:'papua-ng',f:'🇵🇬',n:'Papua New Guinea',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Oceania'}
];

const nameToCd = new Map(CD.map(item => [item.n.toLowerCase(), item]));

// Helper to construct a slug for new countries
function getSlug(name: string): string {
  const overrides: Record<string, string> = {
    'united arab emirates': 'uae',
    'indonesia': 'indonesia',
    'united kingdom': 'uk',
    'czech republic': 'czech-rep',
    'papua new guinea': 'papua-ng',
    'usa': 'usa',
    'russia': 'russia'
  };
  const lower = name.toLowerCase().trim();
  if (overrides[lower]) return overrides[lower];
  return lower.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// Helper to determine flag emoji using country code or fallback
function getFlagEmoji(name: string): string {
  const cdItem = nameToCd.get(name.toLowerCase());
  if (cdItem) return cdItem.f;
  
  // Custom fallback mapping for some countries
  const customFlags: Record<string, string> = {
    "afghanistan": "🇦🇫", "andorra": "🇦🇩", "antigua and barbuda": "🇦🇬", "armenia": "🇦🇲",
    "azerbaijan": "🇦🇿", "bahamas": "🇧🇸", "bahrain": "🇧🇭", "bangladesh": "🇧🇩",
    "barbados": "🇧🇧", "belarus": "🇧🇾", "benin": "🇧🇯", "bhutan": "🇧🇹",
    "bolivia": "🇧🇴", "bosnia and herzegovina": "🇧🇦", "botswana": "🇧🇼",
    "brunei darussalam": "🇧🇳", "bulgaria": "🇧🇬", "burkina faso": "🇧🇫", "burundi": "🇧🇮",
    "cabo verde": "🇨🇻", "central african republic": "🇨🇫", "chad": "🇹🇩",
    "comoros": "🇰🇲", "congo": "🇨🇬", "democratic republic of the congo": "🇨🇩",
    "djibouti": "🇩🇯", "dominican republic": "🇩🇴", "ecuador": "🇪🇨", "el salvador": "🇸🇻",
    "equatorial guinea": "🇬🇶", "eritrea": "🇪🇷", "eswatini": "🇸🇿", "gabon": "🇬🇦",
    "guinea": "🇬🇳", "guinea-bissau": "🇬🇼", "hong kong": "🇭🇰", "kiribati": "🇰🇮",
    "libya": "🇱🇾", "maldives": "🇲🇻", "marshall islands": "🇲🇭", "micronesia": "🇫🇲",
    "nauru": "🇳🇷", "nicaragua": "🇳🇮", "north korea": "🇰🇵", "palau": "🇵🇼",
    "panama": "🇵🇦", "samoa": "🇼🇸", "sao tome and principe": "🇸🇹", "solomon islands": "🇸🇧",
    "somalia": "🇸🇴", "south sudan": "🇸🇸", "sudan": "🇸🇩", "timor-leste": "🇹🇱",
    "tonga": "🇹🇴", "tuvalu": "🇹🇻", "vanuatu": "🇻🇺", "yemen": "🇾🇪"
  };
  const lower = name.toLowerCase().trim();
  if (customFlags[lower]) return customFlags[lower];
  return "🌐";
}

async function run() {
  console.log('Starting Country migration...');
  
  const entries = Object.entries(reqsData);
  console.log(`Found ${entries.length} country requirements in JSON.`);
  
  let updatedCount = 0;
  let createdCount = 0;

  for (const [name, data] of entries) {
    const slug = getSlug(name);
    
    // Check if country exists by slug
    const existing = await prisma.country.findUnique({
      where: { slug }
    });

    const isPhysical = !data.digital_accepted;
    const maxVal = data.validity_years && data.validity_years.length > 0
      ? Math.max(...data.validity_years)
      : 3;

    const drivingSide = nameToCd.get(name.toLowerCase())?.side === 'L' ? 'LEFT' : 'RIGHT';
    const continent = nameToCd.get(name.toLowerCase())?.cont || 'Unknown';
    const flag = getFlagEmoji(name);

    let dbStatus = 'ACCEPTED';
    if (!data.idp_valid) {
      dbStatus = 'NOT_ACCEPTED';
      if (data.category === 'NON_MEMBER') {
        dbStatus = 'ACCEPTED'; // Non-members accept it as translation
      }
    }
    if (data.category === 'NO_IDP') {
      dbStatus = 'NOT_ACCEPTED';
    }

    const payload = {
      name,
      flag,
      requiresPhysical: isPhysical,
      maxValidity: maxVal,
      status: dbStatus,
      isActive: true,
      
      // Dynamic Travel Regulation fields
      idpValid: data.idp_valid,
      category: data.category,
      validityYears: JSON.stringify(data.validity_years),
      format: data.format,
      physicalAccepted: data.physical_accepted,
      digitalAccepted: data.digital_accepted,
      alertColor: data.alert_color,
      websiteTitle: data.website_title,
      websiteMessage: data.website_message,
      dualConventionLine: data.dual_convention_line,
      showChat: data.show_chat,
    };

    if (existing) {
      await prisma.country.update({
        where: { slug },
        data: payload,
      });
      updatedCount++;
    } else {
      await prisma.country.create({
        data: {
          slug,
          continent,
          convention: data.convention,
          drivingSide,
          seoTitle: `International Driving Permit for ${name} | DIA`,
          seoDescription: `Apply for an International Driving Permit in ${name}. Complete foreign driver information, road rules, speed limits, and requirements.`,
          ...payload,
        }
      });
      createdCount++;
    }
  }

  console.log(`Migration completed successfully!`);
  console.log(`Updated: ${updatedCount} countries`);
  console.log(`Created: ${createdCount} countries`);
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
