// Remarks (WORLD_PLAN.md §6, layer 2; step 4c): what the cast say as you pass about what is plain to see. They are
// barks in the town-lines format (_town.js): a remark's `when` tests more than an ordinary bark's, so it wins while
// it holds. You hurt (`you.hpPct`), out late (`time.hour`), a new weapon (`you.newWeapon`, changed today or
// yesterday, systems/notice.js), an animal at your heel (`you.pet`). Each a short line; placeholders for Drew.
const PET = ['cat', 'dog', 'rabbit'];
const r = (who, kind, say, extra = {}) => ({
  id: `town_remark_${who}_${kind}`, who: [who], group: 'barks', cooldown: 1, say, weight: { hurt: 4, late: 3, weapon: 2, pet: 1 }[kind], // the most pressing first
  when: { hurt: { 'you.hpPct': '<0.35' }, late: { 'time.hour': '>=21' }, weapon: { 'you.newWeapon': true }, pet: { 'you.pet': PET } }[kind.replace(/_\d$/, '')],
  ...extra,
});

export default [
  r('mira', 'hurt', "You're hurt. Hospital, then my desk. In that order."),
  r('mira', 'late', "It's late. Even the Bureau sleeps. Eventually."),
  r('mira', 'weapon', "New weapon? Register it. I'm joking. Mostly."),
  r('mira', 'pet', "Your animal is not a registered Ascendant. It may stay anyway."),

  r('garrick', 'hurt', "You're bleeding. Go and see Lio."),
  r('garrick', 'late', "Forge is banked. So should you be."),
  r('garrick', 'weapon', "Who made that? Let me see the edge."),
  r('garrick', 'pet', "Keep it off the anvil."),

  r('lio', 'hurt', "Stop. Let me look at that. No, stop walking."),
  r('lio', 'late', "You should be asleep. So should I. Neither of us is."),
  r('lio', 'weapon', "New blade. Try not to need me after you use it."),
  r('lio', 'pet', "Oh, hello, you. Has it eaten? It looks like it's eaten."),

  r('tobin', 'hurt', "Look at the state of you! Sit. I'll fetch something."),
  r('tobin', 'late', "Out this late? Mind the step by the fountain."),
  r('tobin', 'weapon', "Ooh, new. Don't swing it near my jars."),
  r('tobin', 'pet', "There's my favourite customer. And you."),

  r('wren', 'hurt', "You're HURT! What happened? Tell me everything. After Lio."),
  r('wren', 'late', "Mum'll skin me if she sees me out. You didn't see me."),
  r('wren', 'weapon', "Is that new?! Where'd you get it? Can I write it down?"),
  r('wren', 'pet', "It's following you! That's the sweetest thing I've ever seen."),

  r('hollis', 'hurt', "You're walking crooked. Want an arm?"),
  r('hollis', 'late', "Late one. Get home safe."),
  r('hollis', 'weapon', "That's got some heft to it. Good."),
  r('hollis', 'pet', "Got a shadow, have you?"),

  r('pell', 'hurt', "You're bleeding! Grandpa keeps bandages. Want one?"),
  r('pell', 'late', "I'm allowed out. Nearly. Shh."),
  r('pell', 'weapon', "New sword! Is it heavy? It looks heavy."),
  r('pell', 'pet', "Can I give it a lantern-name? I name everything."),

  r('sable', 'hurt', "You're bleeding on the street. Fix it."),
  r('sable', 'late', "Out past dark again. Careless."),
  r('sable', 'weapon', "New blade. It won't fight for you."),
  r('sable', 'pet', "Your animal's watching me. Tell it to stop."),

  r('percy', 'hurt', "Good heavens, you're hurt! Shall I fetch someone? I'll fetch someone."),
  r('percy', 'weapon', "I say, a new weapon! Very dashing. Is it regulation?"),
  r('lisle', 'hurt', "You are injured. Note it, then see to it."),
  r('lisle', 'weapon', "A new weapon. Declared, I trust."),
  r('calloway', 'hurt', "You dropped your guard. That's what that is."),
  r('calloway', 'weapon', "New blade. Show me your grip. ...No. Wider."),
  r('gaunt', 'hurt', "Damaged goods sell cheap. Mind yourself."),
  r('gaunt', 'weapon', "Now that has a resale value."),
  r('thessaly', 'hurt', "You are leaking. Go away and stop."),
  r('thessaly', 'weapon', "A new toy. How sweet."),

  // step 4e: the townsfolk placed in town (placeholders for Drew)
  r('linnet', 'hurt', "You're hurt. Sit. I'll look at you the way I look at a cracked bowl: kindly."),
  r('linnet', 'weapon', "New blade? Let me see the maker's mark. ...Hm. Recent. Honest work."),
  r('goldie', 'hurt', "Oh, you're limping! Lio. Now. I'll mind your things. I'm good at minding things."),
  r('goldie', 'weapon', "Ooh, shiny. Don't point it at anything with fur."),
  r('goldie', 'pet', "Look at you two! Who's a good— both of you. Both of you are."),
  r('calder', 'hurt', "You're bleeding on a good song. Go and get that seen to."),
  r('calder', 'weapon', "A new blade. Every hero's second verse starts with one."),
  r('calder', 'late', "Late, friend. The best songs are. Go home anyway."),
  r('nell', 'hurt', "You're grey as dough. Sit down before you fall down."),
  r('nell', 'weapon', "New sword? Don't cut bread with it. I've seen people try."),
  r('rusk', 'hurt', "You're hurt. Hospital's up the Gate Quarter. Then come and sit by my fire."),
  r('rusk', 'weapon', "New blade. Mind it in my tavern."),
  r('agathe', 'hurt', "Look at the state of you! Soup. Bed. In that order."),
  r('agathe', 'weapon', "Put that away before you sit at my table."),
  r('agathe', 'late', "Out at this hour! Home, love. Or the inn. Somewhere with a blanket."),
  r('maddy', 'hurt', "You're hurt. Eat first. Then the healer. Then eat again."),
  r('maddy', 'weapon', "New knife? Bigger than mine. Mine's sharper."),
  r('bastian', 'hurt', "That wants seeing to. I'm not saying where. The Hospital. I said it."),
  r('bastian', 'weapon', "New blade. Somebody will be coming to see me about that."),
  r('jory', 'hurt', "Ooh, you look rough. Salve? Very good salve. Discount for the bleeding."),
  r('jory', 'weapon', "Nice blade! Where'd you get it? I could get you two."),
  r('marten', 'hurt', "Oh, dear. You're hurt. Sit with me. Sitting helps. It's helped me for eighty years."),
  r('marten', 'weapon', "A new sword. The knight on the plaque had one like it. Bigger. Shinier. In my memory."),
  r('sully', 'hurt', "You're hurt! Hot water for that. And a healer. Hot water first."),
  r('sully', 'weapon', "New blade! Changes the odds. I'll have to redo the book."),
  r('hale', 'hurt', "You're injured. Report to the Hospital. That is an order. ...Advice. Strong advice."),
  r('hale', 'weapon', "New weapon. Register it at the Bureau. I'll know if you don't."),
  r('odessa', 'hurt', "You're hurt! Don't let the children see. They'll want to know how and then they'll want to try it."),
  r('odessa', 'weapon', "A new sword. The children are going to have so many questions."),
  r('abe', 'hurt', "You look like I feel. Get it seen to. Don't be like me."),
  r('abe', 'weapon', "Good blade. Could cut a lot of thistles with that."),
  r('sunny', 'hurt', "Oh, you poor thing. Here. Sit on the wool. It's soft."),
  r('sunny', 'weapon', "New sword. Keep it away from Kit."),
  r('tilly', 'hurt', "You're hurt. I'm writing it down. Then I'm getting a grown-up."),
  r('tilly', 'weapon', "New weapon. Noted. Is it registered? It should be registered."),
  r('kit', 'hurt', "Are you dying? You look like you're dying. Can I have your sword?"),
  r('kit', 'weapon', "WHOA. Can I hold it? I won't steal it. I'll steal something else."),
  r('kit', 'pet', "AN ANIMAL. Can it come home with me?"),
];
