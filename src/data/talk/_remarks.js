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
  r('mira', 'late', "Even the Bureau's closed. Time for bed?"),
  r('mira', 'weapon', "New weapon? I promise there's no paperwork."),
  r('mira', 'pet', "Oh! You've brought an assistant!"),

  r('garrick', 'hurt', "You're bleeding. Go and see Lio."),
  r('garrick', 'late', "Even the forge is cold. Get some sleep."),
  r('garrick', 'weapon', "New weapon? Let's see how it balances."),
  r('garrick', 'pet', "Keep that little one away from the forge."),

  r('lio', 'hurt', "You're hurt! Let me see."),
  r('lio', 'late', "Shouldn't we both be asleep by now?"),
  r('lio', 'weapon', "Careful with that! I've only so many bandages."),
  r('lio', 'pet', "Oh, hello! Has this little one eaten?"),

  r('tobin', 'hurt', "You're hurt, dear. Sit down a spell."),
  r('tobin', 'late', "Out this late? Mind the step by the fountain."),
  r('tobin', 'weapon', "Is that new? Mind my jars!"),
  r('tobin', 'pet', "There's my favourite customer. And you."),

  r('wren', 'hurt', "You're hurt! Go see Lio, then tell me everything!"),
  r('wren', 'late', "Don't tell Mum I'm out this late!"),
  r('wren', 'weapon', "Where'd you get that? Is it new?"),
  r('wren', 'pet', "Look at those little feet keeping up!"),

  r('hollis', 'hurt', "You're walking crooked. Want an arm?"),
  r('hollis', 'late', "It's getting late. Get home safe."),
  r('hollis', 'weapon', "That's got some heft to it. Good."),
  r('hollis', 'pet', "Got a shadow, have you?"),

  r('pell', 'hurt', "You're bleeding! Grandpa keeps bandages. Want one?"),
  r('pell', 'late', "I'm allowed out this late. Well, almost."),
  r('pell', 'weapon', "Can I draw you holding that?"),
  r('pell', 'pet', "Can I give it a lantern-name? I name everything."),

  r('sable', 'hurt', "You're bleeding. Get that seen to."),
  r('sable', 'late', "Out past dark again. Careless."),
  r('sable', 'weapon', "New weapon. Let's see how you handle it."),
  r('sable', 'pet', "Your animal's watching me. Tell it to stop."),

  r('percy', 'hurt', "Good heavens! You need a healer!"),
  r('percy', 'weapon', "Very dashing! Is it regulation?"),
  r('lisle', 'hurt', "Have that wound treated. I'll need a report."),
  r('lisle', 'weapon', "And where did you acquire that?"),
  r('calloway', 'hurt', "Keep your guard up next time."),
  r('calloway', 'weapon', "Loosen your grip on that new weapon."),
  r('gaunt', 'hurt', "Damaged goods sell cheap. Mind yourself."),
  r('gaunt', 'weapon', "Now that would fetch a good price."),
  r('thessaly', 'hurt', "Kindly bleed somewhere else."),
  r('thessaly', 'weapon', "A new toy. How sweet."),

  // step 4e: the townsfolk placed in town (placeholders for Drew)
  r('linnet', 'hurt', "Sit down. Let me see the damage."),
  r('linnet', 'weapon', "May I see the maker's mark on that?"),
  r('goldie', 'hurt', "Lio can patch you up! Hurry!"),
  r('goldie', 'weapon', "Ooh, shiny. Don't point it at anything with fur."),
  r('goldie', 'pet', "Look at you two! What a pair!"),
  r('calder', 'hurt', "You're bleeding! The song can wait."),
  r('calder', 'weapon', "New weapon? I'll have to change the song."),
  r('calder', 'late', "It's late, friend. One last song, then home."),
  r('nell', 'hurt', "You're grey as dough. Sit down before you fall down."),
  r('nell', 'weapon', "Mind the bread rack with that thing!"),
  r('rusk', 'hurt', "You need a healer, friend."),
  r('rusk', 'weapon', "Keep that out of a tavern brawl."),
  r('agathe', 'hurt', "You need some soup and a good night's sleep."),
  r('agathe', 'weapon', "Put that away before you sit at my table."),
  r('agathe', 'late', "Still out, love? There's a bed at the inn."),
  r('maddy', 'hurt', "Go see the healer. You can eat when you're patched up."),
  r('maddy', 'weapon', "Be careful where you swing that, love."),
  r('bastian', 'hurt', "You're hurt. Let me take a look."),
  r('bastian', 'weapon', "New weapon? I'd better stock up on bandages."),
  r('jory', 'hurt', "You're bleeding! Have you got any salve?"),
  r('jory', 'weapon', "Fine work! Who sold you that?"),
  r('marten', 'hurt', "Sit with me a moment, dear. You're hurt."),
  r('marten', 'weapon', "That reminds me of the old guard."),
  r('sully', 'hurt', "I'll get hot water. You find a healer!"),
  r('sully', 'weapon', "New weapon? I'll have to change the odds!"),
  r('hale', 'hurt', "Find a healer. That's an order."),
  r('hale', 'weapon', "Careful with that in the square, Ascendant."),
  r('odessa', 'hurt', "You're hurt! Please sit down a minute."),
  r('odessa', 'weapon', "The children will want a demonstration."),
  r('abe', 'hurt', "You look worse than I feel. Rest up."),
  r('abe', 'weapon', "How's that new weapon holding up?"),
  r('sunny', 'hurt', "Oh, love. I've some cloth for that cut."),
  r('sunny', 'weapon', "Please keep that well away from Kit."),
  r('tilly', 'hurt', "You're hurt! Where's a grown-up?"),
  r('tilly', 'weapon', "Would the Bureau let me carry one?"),
  r('kit', 'hurt', "Are you dying? Can I have your stuff?"),
  r('kit', 'weapon', "Can I hold it? Just for a second!"),
  r('kit', 'pet', "Can it come home with me? Please?"),
];
