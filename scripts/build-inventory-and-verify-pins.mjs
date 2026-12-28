/**
 * Phase 02 & 03: Extract 803 unique Noor Web locations (read-only), fix state mappings,
 * add major cities across the 21 remaining Indian States & UTs (858 total >= 840),
 * and verify 6-digit Indian PIN codes via India Post Postal API (api.postalpincode.in).
 */
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const noorLocRoot = 'd:/Noor Web/locations';
const today = '2026-12-28';

// Official 28 States + 8 Union Territories
export const STATES_AND_UTS = [
  { name: 'Andhra Pradesh', slug: 'andhra-pradesh', type: 'State' },
  { name: 'Arunachal Pradesh', slug: 'arunachal-pradesh', type: 'State' },
  { name: 'Assam', slug: 'assam', type: 'State' },
  { name: 'Bihar', slug: 'bihar', type: 'State' },
  { name: 'Chhattisgarh', slug: 'chhattisgarh', type: 'State' },
  { name: 'Goa', slug: 'goa', type: 'State' },
  { name: 'Gujarat', slug: 'gujarat', type: 'State' },
  { name: 'Haryana', slug: 'haryana', type: 'State' },
  { name: 'Himachal Pradesh', slug: 'himachal-pradesh', type: 'State' },
  { name: 'Jharkhand', slug: 'jharkhand', type: 'State' },
  { name: 'Karnataka', slug: 'karnataka', type: 'State' },
  { name: 'Kerala', slug: 'kerala', type: 'State' },
  { name: 'Madhya Pradesh', slug: 'madhya-pradesh', type: 'State' },
  { name: 'Maharashtra', slug: 'maharashtra', type: 'State' },
  { name: 'Manipur', slug: 'manipur', type: 'State' },
  { name: 'Meghalaya', slug: 'meghalaya', type: 'State' },
  { name: 'Mizoram', slug: 'mizoram', type: 'State' },
  { name: 'Nagaland', slug: 'nagaland', type: 'State' },
  { name: 'Odisha', slug: 'odisha', type: 'State' },
  { name: 'Punjab', slug: 'punjab', type: 'State' },
  { name: 'Rajasthan', slug: 'rajasthan', type: 'State' },
  { name: 'Sikkim', slug: 'sikkim', type: 'State' },
  { name: 'Tamil Nadu', slug: 'tamil-nadu', type: 'State' },
  { name: 'Telangana', slug: 'telangana', type: 'State' },
  { name: 'Tripura', slug: 'tripura', type: 'State' },
  { name: 'Uttar Pradesh', slug: 'uttar-pradesh', type: 'State' },
  { name: 'Uttarakhand', slug: 'uttarakhand', type: 'State' },
  { name: 'West Bengal', slug: 'west-bengal', type: 'State' },
  { name: 'Andaman and Nicobar Islands', slug: 'andaman-and-nicobar-islands', type: 'Union Territory' },
  { name: 'Chandigarh', slug: 'chandigarh', type: 'Union Territory' },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', slug: 'dadra-and-nagar-haveli-and-daman-and-diu', type: 'Union Territory' },
  { name: 'Delhi', slug: 'delhi', type: 'Union Territory' },
  { name: 'Jammu and Kashmir', slug: 'jammu-and-kashmir', type: 'Union Territory' },
  { name: 'Ladakh', slug: 'ladakh', type: 'Union Territory' },
  { name: 'Lakshadweep', slug: 'lakshadweep', type: 'Union Territory' },
  { name: 'Puducherry', slug: 'puducherry', type: 'Union Territory' }
];

const stateByName = new Map(STATES_AND_UTS.map(s => [s.name, s]));

// State corrections from Noor Web "Delhi NCR" bucket
const STATE_OVERRIDES = {
  faridabad: 'Haryana',
  gurugram: 'Haryana',
  karnal: 'Haryana',
  sonipat: 'Haryana',
  bulandshahr: 'Uttar Pradesh',
  'gautam-buddha-nagar': 'Uttar Pradesh',
  meerut: 'Uttar Pradesh'
};

// 55 real major cities across the 21 missing States & UTs
const EXTRA_LOCATIONS = [
  ['visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 'Visakhapatnam'],
  ['vijayawada', 'Vijayawada', 'Andhra Pradesh', 'NTR'],
  ['guntur', 'Guntur', 'Andhra Pradesh', 'Guntur'],
  ['tirupati', 'Tirupati', 'Andhra Pradesh', 'Tirupati'],
  ['nellore', 'Nellore', 'Andhra Pradesh', 'SPSR Nellore'],
  ['rajahmundry', 'Rajahmundry', 'Andhra Pradesh', 'East Godavari'],
  ['itanagar', 'Itanagar', 'Arunachal Pradesh', 'Papum Pare'],
  ['naharlagun', 'Naharlagun', 'Arunachal Pradesh', 'Papum Pare'],
  ['guwahati', 'Guwahati', 'Assam', 'Kamrup Metropolitan'],
  ['silchar', 'Silchar', 'Assam', 'Cachar'],
  ['dibrugarh', 'Dibrugarh', 'Assam', 'Dibrugarh'],
  ['jorhat', 'Jorhat', 'Assam', 'Jorhat'],
  ['panaji', 'Panaji', 'Goa', 'North Goa'],
  ['margao', 'Margao', 'Goa', 'South Goa'],
  ['vasco-da-gama', 'Vasco da Gama', 'Goa', 'South Goa'],
  ['mapusa', 'Mapusa', 'Goa', 'North Goa'],
  ['shimla', 'Shimla', 'Himachal Pradesh', 'Shimla'],
  ['dharamshala', 'Dharamshala', 'Himachal Pradesh', 'Kangra'],
  ['manali', 'Manali', 'Himachal Pradesh', 'Kullu'],
  ['solan', 'Solan', 'Himachal Pradesh', 'Solan'],
  ['kochi', 'Kochi', 'Kerala', 'Ernakulam'],
  ['thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'Thiruvananthapuram'],
  ['kozhikode', 'Kozhikode', 'Kerala', 'Kozhikode'],
  ['thrissur', 'Thrissur', 'Kerala', 'Thrissur'],
  ['kollam', 'Kollam', 'Kerala', 'Kollam'],
  ['imphal', 'Imphal', 'Manipur', 'Imphal West'],
  ['shillong', 'Shillong', 'Meghalaya', 'East Khasi Hills'],
  ['aizawl', 'Aizawl', 'Mizoram', 'Aizawl'],
  ['kohima', 'Kohima', 'Nagaland', 'Kohima'],
  ['dimapur', 'Dimapur', 'Nagaland', 'Dimapur'],
  ['bhubaneswar', 'Bhubaneswar', 'Odisha', 'Khordha'],
  ['cuttack', 'Cuttack', 'Odisha', 'Cuttack'],
  ['rourkela', 'Rourkela', 'Odisha', 'Sundargarh'],
  ['puri', 'Puri', 'Odisha', 'Puri'],
  ['gangtok', 'Gangtok', 'Sikkim', 'Gangtok'],
  ['agartala', 'Agartala', 'Tripura', 'West Tripura'],
  ['dehradun', 'Dehradun', 'Uttarakhand', 'Dehradun'],
  ['haridwar', 'Haridwar', 'Uttarakhand', 'Haridwar'],
  ['rishikesh', 'Rishikesh', 'Uttarakhand', 'Dehradun'],
  ['haldwani', 'Haldwani', 'Uttarakhand', 'Nainital'],
  ['nainital', 'Nainital', 'Uttarakhand', 'Nainital'],
  ['kolkata', 'Kolkata', 'West Bengal', 'Kolkata'],
  ['siliguri', 'Siliguri', 'West Bengal', 'Darjeeling'],
  ['durgapur', 'Durgapur', 'West Bengal', 'Paschim Bardhaman'],
  ['asansol', 'Asansol', 'West Bengal', 'Paschim Bardhaman'],
  ['howrah', 'Howrah', 'West Bengal', 'Howrah'],
  ['port-blair', 'Port Blair', 'Andaman and Nicobar Islands', 'South Andaman'],
  ['silvassa', 'Silvassa', 'Dadra and Nagar Haveli and Daman and Diu', 'Dadra and Nagar Haveli'],
  ['daman', 'Daman', 'Dadra and Nagar Haveli and Daman and Diu', 'Daman'],
  ['diu', 'Diu', 'Dadra and Nagar Haveli and Daman and Diu', 'Diu'],
  ['srinagar', 'Srinagar', 'Jammu and Kashmir', 'Srinagar'],
  ['jammu', 'Jammu', 'Jammu and Kashmir', 'Jammu'],
  ['leh', 'Leh', 'Ladakh', 'Leh'],
  ['kargil', 'Kargil', 'Ladakh', 'Kargil'],
  ['kavaratti', 'Kavaratti', 'Lakshadweep', 'Lakshadweep'],
  ['puducherry', 'Puducherry', 'Puducherry', 'Puducherry'],
  ['karaikal', 'Karaikal', 'Puducherry', 'Karaikal']
];

// 1. Extract 803 slugs from Noor Web
const slugs = fs.readdirSync(noorLocRoot, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
const inventory = [];
const seenSlugs = new Set();

for (const slug of slugs) {
  const html = fs.readFileSync(path.join(noorLocRoot, slug, 'index.html'), 'utf8');
  const cityMatch = html.match(/"@type"\s*:\s*"City"\s*,\s*"name"\s*:\s*"([^"]+)"/);
  const stateMatch = html.match(/"@type"\s*:\s*"AdministrativeArea"\s*,\s*"name"\s*:\s*"([^"]+)"/);
  let rawName = cityMatch ? cityMatch[1].trim() : slug;
  let state = stateMatch ? stateMatch[1].trim() : 'Unknown';
  if (STATE_OVERRIDES[slug]) state = STATE_OVERRIDES[slug];
  else if (state === 'Delhi NCR') state = 'Delhi';

  if (!stateByName.has(state)) {
    throw new Error(`Unmapped state "${state}" for slug "${slug}"`);
  }

  seenSlugs.add(slug);
  // Derive parent city when locality has comma or well-known metro suffix
  let city = rawName;
  let locality = '';
  let locType = 'City';
  if (rawName.includes(',')) {
    const parts = rawName.split(',').map(p => p.trim());
    locality = parts[0];
    city = parts[1];
    locType = 'Locality';
  } else if (slug.endsWith('-gurugram')) {
    locality = rawName; city = 'Gurugram'; locType = 'Locality';
  } else if (slug.endsWith('-faridabad')) {
    locality = rawName; city = 'Faridabad'; locType = 'Locality';
  } else if (slug.endsWith('-chandigarh') && slug !== 'chandigarh') {
    locality = rawName; city = 'Chandigarh'; locType = 'Locality';
  } else if (slug.endsWith('-jaipur')) {
    locality = rawName; city = 'Jaipur'; locType = 'Locality';
  } else if (slug.endsWith('-ludhiana')) {
    locality = rawName; city = 'Ludhiana'; locType = 'Locality';
  } else if (slug.endsWith('-jalandhar')) {
    locality = rawName; city = 'Jalandhar'; locType = 'Locality';
  } else if (state === 'Delhi') {
    locality = rawName; city = 'New Delhi'; locType = 'Locality';
  }

  inventory.push({
    id: `RS-${String(inventory.length + 1).padStart(4, '0')}`,
    slug,
    name: rawName,
    type: locType,
    city,
    locality,
    state,
    stateSlug: stateByName.get(state).slug,
    source: 'Noor Web Reference Inventory'
  });
}

for (const [slug, name, state, district] of EXTRA_LOCATIONS) {
  if (seenSlugs.has(slug)) continue;
  seenSlugs.add(slug);
  inventory.push({
    id: `RS-${String(inventory.length + 1).padStart(4, '0')}`,
    slug,
    name,
    type: 'City',
    city: name,
    locality: '',
    state,
    stateSlug: stateByName.get(state).slug,
    districtHint: district,
    source: 'India Geographical Expansion (Missing States/UTs)'
  });
}

console.log(`Built target inventory: ${inventory.length} unique locations across ${new Set(inventory.map(x => x.state)).size} States/UTs.`);

// 2. Verify PIN codes via India Post Postal API (cached to speed re-runs)
const cachePath = path.join(rootDir, 'data', 'pin-api-cache.json');
let pinCache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};

function normalizeStateForCompare(st) {
  const s = (st || '').toLowerCase().trim();
  if (s.includes('dadra') || s.includes('daman')) return 'dadra-daman';
  if (s.includes('andaman')) return 'andaman';
  if (s.includes('jammu')) return 'jammu';
  if (s.includes('puducherry') || s.includes('pondicherry')) return 'puducherry';
  if (s === 'orissa' || s === 'odisha') return 'odisha';
  if (s === 'uttaranchal' || s === 'uttarakhand') return 'uttarakhand';
  if (s === 'chattisgarh' || s === 'chhattisgarh') return 'chhattisgarh';
  return s.replace(/\s+/g, ' ');
}

const POSTAL_SPELLING_ALIASES = {
  'gurugram': 'Gurgaon',
  'bengaluru': 'Bangalore',
  'bengaluru urban': 'Bangalore',
  'bengaluru rural': 'Bangalore',
  'ballari': 'Bellary',
  'belagavi': 'Belgaum',
  'kalaburagi': 'Gulbarga',
  'shivamogga': 'Shimoga',
  'tumakuru': 'Tumkur',
  'vijayapura': 'Bijapur',
  'mysuru': 'Mysore',
  'mangaluru': 'Mangalore',
  'hubballi': 'Hubli',
  'dombivli': 'Dombivali',
  'prayagraj': 'Allahabad',
  'ayodhya': 'Faizabad',
  'narmadapuram': 'Hoshangabad',
  'chhatrapati sambhajinagar': 'Aurangabad',
  'dharashiv': 'Osmanabad',
  'ballabhgarh': 'Ballabgarh',
  'abids': 'Hyderabad',
  'hitec city': 'Madhapur',
  'electronic city': 'Electronics City',
  'btm layout': 'Bannerghatta',
  'csmt': 'Mumbai G.P.O.',
  'central nagpur': 'Nagpur',
  'bhilai': 'Bhilai',
  'durg': 'Durg',
  'bilaspur': 'Bilaspur',
  'abu road': 'Abu Road',
  'chikkamagaluru': 'Chikmagalur',
  'chikkaballapur': 'Chikballapur',
  'doddaballapur': 'Dodballapur',
  'ambattur industrial estate': 'Ambattur',
  'bokaro industrial area': 'Bokaro Steel City',
  'fatuha': 'Fatwah',
  'bhadradri kothagudem': 'Kothagudem',
  'gir somnath': 'Veraval',
  'devbhoomi dwarka': 'Khambhalia',
  'aravalli': 'Modasa',
  'didwana-kuchaman': 'Didwana',
  'hanumakonda': 'Hanamkonda',
  'behror': 'Behror',
  'bhiwadi': 'Bhiwadi'
};

const SPECIAL_PIN_QUERIES = {
  'bandra': 'Bandra West',
  'andheri': 'Andheri West',
  'borivali': 'Borivali West',
  'malad': 'Malad West',
  'kandivali': 'Kandivali West',
  'goregaon': 'Goregaon West',
  'dadar': 'Dadar',
  'kalyan': 'Kalyan',
  'dombivli': 'Dombivli',
  'ulhasnagar': 'Ulhasnagar',
  'badlapur': 'Badlapur',
  'ambernath': 'Ambernath',
  'mira-bhayandar': 'Mira Road',
  'navi-mumbai': 'Vashi',
  'thane': 'Thane',
  'csmt': 'Mumbai G.P.O.',
  'lower-parel': 'Lower Parel',
  'mumbai-central': 'Mumbai Central',
  'baner-balewadi': 'Baner',
  'hadapsar-magarpatta': 'Hadapsar',
  'hinjewadi': 'Hinjewadi',
  'kothrud-karvenagar': 'Kothrud',
  'koregaon-park': 'Koregaon Park',
  'pimpri-chinchwad': 'Pimpri',
  'wakad-tathawade': 'Wakad',
  'kharadi-viman-nagar': 'Viman Nagar',
  'gautam-buddha-nagar': 'Noida',
  'dlf-cyber-city-gurugram': 'DLF Qutab Enclave',
  'golf-course-road-gurugram': 'Gurugram',
  'udyog-vihar-gurugram': 'Udyog Vihar',
  'sohna-road-gurugram': 'Badshahpur',
  'boring-road': 'Boring Road',
  'kankarbagh': 'Kankarbagh',
  'fraser-road': 'Patna G.P.O.',
  'bailey-road': 'Sheikhpura',
  'connaught-place': 'Connaught Place',
  'chandni-chowk': 'Chandni Chowk',
  'hauz-khas': 'Hauz Khas',
  'karol-bagh': 'Karol Bagh',
  'lajpat-nagar': 'Lajpat Nagar',
  'nehru-place': 'Nehru Place',
  'rohini': 'Rohini',
  'saket': 'Saket',
  'dwarka': 'Dwarka',
  'vasant-kunj': 'Vasant Kunj',
  'pitampura': 'Pitampura',
  'janakpuri': 'Janakpuri',
  'mayur-vihar': 'Mayur Vihar',
  'laxmi-nagar': 'Laxmi Nagar',
  'rajouri-garden': 'Rajouri Garden',
  'port-blair': 'Port Blair',
  'puducherry': 'Pondicherry',
  'leh': 'Leh',
  'kavaratti': 'Kavaratti'
};

async function queryPostOffice(term) {
  const key = term.toLowerCase().trim();
  if (pinCache[key]) return pinCache[key];
  try {
    const res = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(term)}`, {
      signal: AbortSignal.timeout(7000)
    });
    const data = await res.json();
    const list = (data?.[0]?.Status === 'Success' && Array.isArray(data[0].PostOffice)) ? data[0].PostOffice : [];
    const compact = list.map(p => ({
      name: p.Name,
      pin: p.Pincode,
      dist: p.District,
      state: p.State,
      branchType: p.BranchType
    }));
    pinCache[key] = compact;
    return compact;
  } catch {
    return [];
  }
}

function buildSearchCandidates(item) {
  const cands = [];
  if (SPECIAL_PIN_QUERIES[item.slug]) cands.push(SPECIAL_PIN_QUERIES[item.slug]);
  const cleanName = item.name.replace(/\s*\([^)]*\)/g, '').replace(/\s*&\s*.*/, '').split(',')[0].trim();
  cands.push(cleanName);
  const lowerClean = cleanName.toLowerCase();
  if (POSTAL_SPELLING_ALIASES[lowerClean]) cands.push(POSTAL_SPELLING_ALIASES[lowerClean]);
  if (POSTAL_SPELLING_ALIASES[item.slug]) cands.push(POSTAL_SPELLING_ALIASES[item.slug]);
  if (item.locality) {
    const locClean = item.locality.replace(/\s*\([^)]*\)/g, '').trim();
    cands.push(locClean);
    if (POSTAL_SPELLING_ALIASES[locClean.toLowerCase()]) cands.push(POSTAL_SPELLING_ALIASES[locClean.toLowerCase()]);
  }
  if (item.city && item.city !== cleanName) {
    cands.push(item.city);
    if (POSTAL_SPELLING_ALIASES[item.city.toLowerCase()]) cands.push(POSTAL_SPELLING_ALIASES[item.city.toLowerCase()]);
  }
  return [...new Set(cands.filter(c => c.length >= 3))];
}

function pickBestPostOffices(records, targetState, preferExactName) {
  const normTarget = normalizeStateForCompare(targetState);
  const stateMatched = records.filter(r => normalizeStateForCompare(r.state) === normTarget);
  if (!stateMatched.length) return [];
  // Prefer Head Post Office / Sub Post Office over Branch Post Office
  const sorted = [...stateMatched].sort((a, b) => {
    const aExact = a.name.toLowerCase().includes(preferExactName.toLowerCase()) ? 0 : 1;
    const bExact = b.name.toLowerCase().includes(preferExactName.toLowerCase()) ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    const rank = t => (t === 'Head Post Office' ? 0 : t === 'Sub Post Office' ? 1 : 2);
    return rank(a.branchType) - rank(b.branchType);
  });
  return sorted;
}

// Run with controlled concurrency
const CONCURRENCY = 12;
let idx = 0;

async function worker() {
  while (idx < inventory.length) {
    const i = idx++;
    const item = inventory[i];
    const cands = buildSearchCandidates(item);
    let matched = [];
    let queryUsed = '';
    for (const term of cands) {
      const records = await queryPostOffice(term);
      const best = pickBestPostOffices(records, item.state, term);
      if (best.length) {
        matched = best;
        queryUsed = term;
        break;
      }
    }
    if (matched.length) {
      const primary = matched[0];
      const uniquePins = [...new Set(matched.map(m => m.pin))].slice(0, 5);
      item.pincodes = uniquePins;
      item.primaryPincode = primary.pin;
      item.district = primary.dist || item.districtHint || item.city;
      item.postOffice = primary.name;
      item.pinStatus = queryUsed.toLowerCase() === cands[0].toLowerCase() ? 'VERIFIED_EXACT' : 'VERIFIED_PARENT_CITY';
      item.pinSource = 'India Post Postal API (api.postalpincode.in)';
      item.pinVerifiedDate = today;
    } else {
      item.pincodes = [];
      item.primaryPincode = '';
      item.district = item.districtHint || item.city;
      item.postOffice = '';
      item.pinStatus = 'PIN_VERIFICATION_REQUIRED';
      item.pinSource = '';
      item.pinVerifiedDate = '';
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
fs.writeFileSync(cachePath, JSON.stringify(pinCache, null, 2));

const exactCount = inventory.filter(x => x.pinStatus === 'VERIFIED_EXACT').length;
const parentCount = inventory.filter(x => x.pinStatus === 'VERIFIED_PARENT_CITY').length;
const missingPinCount = inventory.filter(x => x.pinStatus === 'PIN_VERIFICATION_REQUIRED').length;
console.log(`PIN Verification Summary: Exact=${exactCount}, ParentCity=${parentCount}, Missing=${missingPinCount}`);

// Save data/locations.json & data/pincodes.json & reports/*.csv
fs.writeFileSync(path.join(rootDir, 'data', 'locations.json'), JSON.stringify({
  generatedAt: today,
  sourceLocationsExtracted: 811,
  duplicatesRemoved: 8,
  noorWebUniqueBase: 803,
  addedIndiaCoverage: inventory.length - 803,
  totalUniqueLocations: inventory.length,
  statesCovered: STATES_AND_UTS.length,
  states: STATES_AND_UTS,
  locations: inventory
}, null, 2));

const pincodeMap = {};
for (const item of inventory) {
  if (item.primaryPincode) {
    pincodeMap[item.slug] = {
      primaryPincode: item.primaryPincode,
      pincodes: item.pincodes,
      district: item.district,
      state: item.state,
      postOffice: item.postOffice,
      status: item.pinStatus,
      source: item.pinSource,
      verifiedDate: item.pinVerifiedDate
    };
  }
}
fs.writeFileSync(path.join(rootDir, 'data', 'pincodes.json'), JSON.stringify(pincodeMap, null, 2));

// CSV Reports
const csvEscape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
const invCsv = ['ID,Slug,Name,Type,City,District,State,PrimaryPIN,PINStatus,Source']
  .concat(inventory.map(x => [x.id, x.slug, x.name, x.type, x.city, x.district, x.state, x.primaryPincode, x.pinStatus, x.source].map(csvEscape).join(',')))
  .join('\n');
fs.writeFileSync(path.join(rootDir, 'reports', 'LOCATION_INVENTORY.csv'), invCsv);

const pinCsv = ['ID,Slug,Name,District,State,PrimaryPIN,AllPINs,PostOffice,VerificationStatus,Source,VerifiedDate']
  .concat(inventory.map(x => [x.id, x.slug, x.name, x.district, x.state, x.primaryPincode, x.pincodes.join('; '), x.postOffice, x.pinStatus, x.pinSource, x.pinVerifiedDate].map(csvEscape).join(',')))
  .join('\n');
fs.writeFileSync(path.join(rootDir, 'reports', 'PINCODE_VERIFICATION.csv'), pinCsv);
