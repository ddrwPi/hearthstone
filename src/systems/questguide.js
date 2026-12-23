// Use the same destination as the walking NPC, including on a different map.
// The map also uses this plan when someone is on a different map.
import { G } from '../core/state.js';
import { NPCS, VILLAGERS, villagerId } from '../data/npcs.js';
import { TOWNSFOLK } from '../data/townsfolk.js';
import { residenceName } from '../data/households.js';
import { QUESTS } from '../data/story.js';
import { Where, routineSpot } from './whereabouts.js';

const terrace = 'Bureau terrace, north of the plaza';
const shop = "Tobin's Provisions, east of the plaza";
const stage = 'Old stage, west side of the plaza';
const spots = {
  bureau_desk: terrace, percy_bureau: terrace, lisle_desk: terrace, bureau_porter: terrace,
  hearing_a: terrace, hearing_b: terrace, hearing_c: terrace, hearing_d: terrace, hearing_e: terrace,
  plaza_n: 'North side of the plaza', plaza_s: 'South side of the plaza', plaza_e: 'East side of the plaza',
  plaza_w: 'West side of the plaza', fountain_side: 'By the plaza fountain',
  west_garden: 'Garden by the Market District gate', east_garden: 'Garden by the Gate Quarter arch',
  terrace_bench: 'West bench on the Bureau terrace', pond_walk: 'West bank of the pond, below Fen Apothecary',
  knight_circle: 'Knight Monument on the south road', east_road: "East road past Tobin's shop",
  fountain_east: 'East side of the plaza fountain', tf_bench_e: 'Bench by the south-east stalls',
  forge_front: 'Vane Forge, west of the plaza', apoth_front: 'Fen Apothecary, south-west of the plaza',
  store_front: shop, store_porch: shop, porch_a: shop, porch_b: shop, pond: 'Pond, south-west of the plaza',
  gate_w: 'West gate to the Whisperwood', homestead_gate: 'Homestead gate in town, south-east of the plaza',
  mira_home: "Mira's house, east end of the Bureau terrace", inn_front: "Adventurer's Inn, Residential District",
  academy_yard: 'Combat Academy yard, north-east of the plaza', ring_watch: 'Trial ring by the Combat Academy',
  auction_door: 'Auction House, Market District', artisan_out: 'Artisan District gate, west of Vane Forge',
  coach_stop: 'Wagon Stop on the east road', bakery_front: 'Bakery, Market District', jory_cart: "Jory's cart, Market District",
  bath_front: 'Bathhouse, Residential District', tavern_front: 'Outside the Grand Tavern, Leisure District',
  library_front: 'Outside the Arcane Library, Gardens', altar_front: 'Ancient Sanctuary altar, Gardens',
  memorial_front: 'Memorial by the water, Gardens', tower_front: "Enchanter's Tower, Artisan District",
  grounds_board: 'Festival Grounds, Leisure District', tf_stall_ne: 'Stalls, north-east corner of the plaza',
  tf_stall_e: 'Stalls, east side of the plaza', tf_bench_s: 'Bench south of the plaza', tf_bench_w: 'Bench west of the plaza',
  tf_board: 'Bounty Board, north-west corner of the plaza', tf_stage: stage, lessons: stage, lessons_a: stage, lessons_b: stage,
  tf_lamp_s: 'South road below the plaza', tf_arch_w: 'Gate Quarter arch', tf_arch_e: 'Gate Quarter arch',
  tf_coop: 'Hen coop by the pond', tf_flowers_w: 'Flowers by Fen Apothecary', tf_flowers_e: "Flowers south of Tobin's shop",
  appraisal_front: 'Outside the Appraisal Office, Artisan District', shelter_front: 'Animal Shelter, Residential District',
  hospital_front: 'Hospital, Gate Quarter', ford_bank: 'Whisperwood, by the southern ford', camp_fire: 'Whisperwood camp, south of the bridge',
  wood_road: 'Whisperwood road near town', hollow_cairn: "Whisperwood, Bram's cairn near the Crimson Rift",
  hollow_edge: 'Whisperwood, near the Crimson Rift', rhea_watch: 'Deepwood',
};
const rooms = {
  homestead: 'At your homestead, through the south-east gate',
  tavern: 'Inside the Grand Tavern, Leisure District', library: 'Inside the Arcane Library, Gardens',
  appraisal: 'Inside the Appraisal Office, Artisan District', '@outside': 'Waiting outside for you',
};
const clock = (h) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;

export function npcPlan(id, quest) {
  if (!id) return null;
  const def = NPCS[id] || VILLAGERS.find((v) => villagerId(v) === id) || TOWNSFOLK.find((t) => t.id === id);
  if (!def) return null;
  const villager = !NPCS[id], key = villager && !id.startsWith('tf_') ? 'v_' + id : id;
  const npc = G.entities.find((e) => e.kind === 'npc' && e.id === key);
  const plan = Where.now(npc || { id: key, def, villager, scheduleWaypoint: () => def.schedule ? routineSpot(def, key) : def.at });
  // A visit can advance a request, but public story meetings wait for the
  // resident to be back in town (Quests.pendingTalk).
  const owner = Where.home(key)?.owner;
  const atHome = !!owner && (!!plan.inside || (G.world?.def?.resident === owner && plan.map === G.world.id));
  const offDuty = atHome && QUESTS[quest]?.kind === 'main';
  return { npc, plan, def, key, owner, offDuty };
}

export function npcLocation(id, quest) {
  const who = npcPlan(id, quest);
  if (!who) return '';
  const { npc, plan, def, key, owner } = who;
  if (npc?.seat) return 'At your table';
  if (plan.follow) return 'Walking with you';
  if (owner && plan.awake && !plan.recovering && !who.offDuty) {
    if (plan.map && plan.map === G.world?.id) return 'Here with you';
    if (npc?.visibleNow) return 'Walking home';
    return 'At home · ' + residenceName(owner, G.save);
  }
  if (plan.inside || plan.away || who.offDuty) {
    if (G.story?.hidden?.(id) || (def.hideUntilFlag && !G.save.flags[def.hideUntilFlag])) return 'Away for now';
    if (plan.recovering) return 'Resting at home';
    const [from, to] = def.hours || Where.hours(key);
    const days = def.days ? ' · ' + def.days.map((d) => d + '-day').join(', ') : '';
    return `Usually out ${clock(from)} to ${clock(to)}${days}`;
  }
  if (plan.shelter) {
    const cover = npc?.shelterAt && G.world.def.buildings.find((b) => b.id === npc.shelterAt);
    return cover?.name ? 'Sheltering by ' + cover.name : 'Sheltering from the rain in town';
  }
  return rooms[plan.map] || spots[plan.wp] || '';
}
