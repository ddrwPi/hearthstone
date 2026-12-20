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
  r('mira', 'hurt', "You're hurt! The paperwork can wait."),
  r('mira', 'late', "It's late. Even the Bureau sleeps. Eventually."),
  r('mira', 'weapon', "New weapon? Register it. I'm joking. Mostly."),
  r('mira', 'pet', "Your animal is not a registered Ascendant. It may stay anyway."),

  r('garrick', 'hurt', "You're bleeding. Go and see Lio."),
  r('garrick', 'late', "Even the forge is cold. Get some sleep."),
  r('garrick', 'weapon', "Who made that? Let me see the edge."),
  r('garrick', 'pet', "Keep it off the anvil."),

  r('lio', 'hurt', "Stop. Let me look at that. No, stop walking."),
  r('lio', 'late', "Shouldn't we both be asleep by now?"),
  r('lio', 'weapon', "New blade? Mind your fingers, please!"),
  r('lio', 'pet', "Oh, hello, you. Has it eaten? It looks like it's eaten."),

  r('tobin', 'hurt', "Look at the state of you! Sit. I'll fetch something."),
  r('tobin', 'late', "Out this late? Mind the step by the fountain."),
  r('tobin', 'weapon', "Is that new? Mind my jars!"),
  r('tobin', 'pet', "There's my favourite customer. And you."),

  r('wren', 'hurt', "You're hurt! Go see Lio, then tell me everything!"),
  r('wren', 'late', "Mum'll skin me if she sees me out. You didn't see me."),
  r('wren', 'weapon', "Is that new?! Where'd you get it? Can I write it down?"),
  r('wren', 'pet', "It's following you! That's the sweetest thing I've ever seen."),

  r('hollis', 'hurt', "You're walking crooked. Want an arm?"),
  r('hollis', 'late', "It's getting late. Get home safe."),
  r('hollis', 'weapon', "That's got some heft to it. Good."),
  r('hollis', 'pet', "Got a shadow, have you?"),

  r('pell', 'hurt', "You're bleeding! Grandpa keeps bandages. Want one?"),
  r('pell', 'late', "I'm allowed out this late. Well, almost."),
  r('pell', 'weapon', "New sword! Is it heavy? It looks heavy."),
  r('pell', 'pet', "Can I give it a lantern-name? I name everything."),

  r('sable', 'hurt', "You're bleeding on the street. Fix it."),
  r('sable', 'late', "Out past dark again. Careless."),
  r('sable', 'weapon', "New blade. It won't fight for you."),
  r('sable', 'pet', "Your animal's watching me. Tell it to stop."),

  r('percy', 'hurt', "Good heavens, you're hurt! Shall I fetch someone? I'll fetch someone."),
  r('percy', 'weapon', "I say, a new weapon! Very dashing. Is it regulation?"),
  r('lisle', 'hurt', "Have that wound treated. I'll need a report."),
  r('lisle', 'weapon', "A new weapon. Declared, I trust."),
  r('calloway', 'hurt', "Keep your guard up next time."),
  r('calloway', 'weapon', "New blade. Show me your grip. ...No. Wider."),
  r('gaunt', 'hurt', "Damaged goods sell cheap. Mind yourself."),
  r('gaunt', 'weapon', "Now that would fetch a good price."),
  r('thessaly', 'hurt', "Kindly bleed somewhere else."),
  r('thessaly', 'weapon', "A new toy. How sweet."),

  // step 4e: the townsfolk placed in town (placeholders for Drew)
  r('linnet', 'hurt', "Sit down. Let me see the damage."),
  r('linnet', 'weapon', "May I see the maker's mark on that?"),
  r('goldie', 'hurt', "Go see Lio! I'll mind your things."),
  r('goldie', 'weapon', "Ooh, shiny. Don't point it at anything with fur."),
  r('goldie', 'pet', "Look at you two! What a pair!"),
  r('calder', 'hurt', "You're bleeding! The song can wait."),
  r('calder', 'weapon', "A new blade. Every hero's second verse starts with one."),
  r('calder', 'late', "It's late, friend. One last song, then home."),
  r('nell', 'hurt', "You're grey as dough. Sit down before you fall down."),
  r('nell', 'weapon', "New sword? Don't cut bread with it. I've seen people try."),
  r('rusk', 'hurt', "The Hospital's in the Gate Quarter. Go on."),
  r('rusk', 'weapon', "New blade. Mind it in my tavern."),
  r('agathe', 'hurt', "You need some soup and a good night's sleep."),
  r('agathe', 'weapon', "Put that away before you sit at my table."),
  r('agathe', 'late', "Still out, love? There's a bed at the inn."),
  r('maddy', 'hurt', "Go see the healer. I'll keep your supper warm."),
  r('maddy', 'weapon', "New knife? Bigger than mine. Mine's sharper."),
  r('bastian', 'hurt', "You're hurt. Let me take a look."),
  r('bastian', 'weapon', "New blade? I'd better stock up on bandages."),
  r('jory', 'hurt', "Need salve? I'll knock a bit off for you."),
  r('jory', 'weapon', "Nice blade! Where'd you get it? I could get you two."),
  r('marten', 'hurt', "Sit with me a moment, dear. You're hurt."),
  r('marten', 'weapon', "The knight in the square had a sword like that."),
  r('sully', 'hurt', "I'll get hot water. You find a healer!"),
  r('sully', 'weapon', "That new blade changes the odds!"),
  r('hale', 'hurt', "Report to the Hospital. That's an order."),
  r('hale', 'weapon', "New weapon. Register it at the Bureau. I'll know if you don't."),
  r('odessa', 'hurt', "You're hurt! Don't let the children see. They'll want to know how and then they'll want to try it."),
  r('odessa', 'weapon', "A new sword. The children are going to have so many questions."),
  r('abe', 'hurt', "You look like I feel. Get it seen to. Don't be like me."),
  r('abe', 'weapon', "Good blade. Could cut a lot of thistles with that."),
  r('sunny', 'hurt', "Oh, you poor thing. Here. Sit on the wool. It's soft."),
  r('sunny', 'weapon', "New sword. Keep it away from Kit."),
  r('tilly', 'hurt', "You're hurt. I'm writing it down. Then I'm getting a grown-up."),
  r('tilly', 'weapon', "Have you registered that new weapon yet?"),
  r('kit', 'hurt', "Are you dying? You look like you're dying. Can I have your sword?"),
  r('kit', 'weapon', "WHOA. Can I hold it? I won't steal it. I'll steal something else."),
  r('kit', 'pet', "AN ANIMAL. Can it come home with me?"),
];
