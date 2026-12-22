// The chest keeps its original item type and save key.
export const STARTER_WEAPON = 'rusty_sword';
export const STARTER_ARMOR = 'traveler_garb';
export const CLOTHING_SLOTS = ['helmet', 'armor', 'gloves', 'boots', 'cape'];
export const VISIBLE_SLOTS = ['weapon', ...CLOTHING_SLOTS];
export const EQUIP_SLOTS = [...VISIBLE_SLOTS, 'accessory'];
export const EQUIP_LABELS = {
  weapon: 'Weapon', helmet: 'Helmet', armor: 'Chest', gloves: 'Gloves',
  boots: 'Boots', cape: 'Cape', accessory: 'Accessory',
};

export const isEquipment = (type) => EQUIP_SLOTS.includes(type);
