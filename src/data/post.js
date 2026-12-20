// Letters (WORLD_PLAN.md §6, "Favours and letters"; step 4e). The wagon brings the post on Gale-day (systems/post.js):
// each of these comes once, the first Gale-day its `when` holds, and waits in the letterbox at your gate. A favour
// whose giver came looking for you and missed you comes as a letter too, written from the favour (systems/post.js).
// `lines` are read in the dialogue box as the letter. Every letter is a placeholder for Drew.
const talks = (s, id, n) => (s.talk?.n?.[id] || 0) >= n;
const done = (s, q) => (s.quests?.completed || []).includes(q);
const hearts = (s, id, n) => (s.bonds?.[id]?.pts || 0) >= n * 100;

export const LETTERS = [
  { id: 'l_welcome', from: 'Mira Ashdown', title: 'Bureau of Ascendancy: Notice of Registration', when: (s) => done(s, 'q_register'),
    lines: ['A printed form, filled in by hand: registered, F-rank, resident at the old house past the plaza.',
      'At the bottom, smaller, in the same hand: “Welcome to Emberhollow. The form doesn\'t have a box for that, so I\'ve written it here. M.”'] },
  { id: 'l_odessa_class', from: "Miss Finch's pupils", title: 'Drawings', when: (s) => talks(s, 'odessa', 1),
    lines: ['Four drawings folded together. One is of you, very tall, with a sword bigger than you are. One is a frog.',
      'A note in a teacher\'s hand: “We did “people who help” this week. You came up. So did the frog. — O. Finch”'] },
  { id: 'l_goldie_news', from: 'Goldie Moray', title: 'Shelter News, Issue One (of One)', when: (s) => talks(s, 'goldie', 1),
    lines: ['Written in four colours of ink, with paw prints: “THE GOAT HAS BEEN ADOPTED. Admiral is still brave. Mrs Puddle had kittens, which we did not know was possible.”',
      '“Visitors welcome! Wear a coat you don\'t mind getting muddy. — Goldie (and Admiral)”'] },
  { id: 'l_jory_list', from: 'Jory Tallow', title: 'Goods Lately Come By', when: (s) => talks(s, 'jory', 2),
    lines: ['A list on the back of a feed bill: pans (very good), pins, string, honey, a bell, “something in a box, ask”.',
      'At the bottom: “Prices on request. Questions on request. Answers not guaranteed. — J.T.”'] },
  { id: 'l_tilly_report', from: 'Tilly Whitlock', title: 'Assessment (Unofficial)', when: (s) => talks(s, 'tilly', 2),
    lines: ['Ruled into neat columns. Boots: muddy. Kindness: high. Rank: F (official), “more than they say” (mine).',
      '“Please don\'t show this to Miss Ashdown. I haven\'t finished being an assessor yet. — T. Whitlock, aged 9”'] },
  { id: 'l_sully_odds', from: 'Sully Brook', title: 'The Book (Extract)', when: (s) => talks(s, 'sully', 2),
    lines: ['A page torn from a betting book. “The newcomer: to reach E-rank by spring, 4 to 1. To stay the year, evens. To be liked by Garrick, 20 to 1.”',
      'Underneath: “Prove me wrong and I\'ll stand you a bath. — S.B., Captain (ret.)”'] },
  { id: 'l_agathe_supper', from: 'Mother Agathe', title: 'A Note', when: (s) => talks(s, 'agathe', 3),
    lines: ['On inn paper: “There is a place at my table on Hearth-days and you are not using it. Maddy has noticed. I have noticed.”',
      '“Come and eat. — A. Penny”'] },
  { id: 'l_calder_song', from: 'Calder Strand', title: 'A Song Sheet', when: (s) => hearts(s, 'calder', 2),
    lines: ['Two verses in a neat hand, with the tune marked above in little dots. The second verse has a gap in it where a name should go.',
      '“I\'m leaving the space until I know how the story goes. — C.”'] },
  { id: 'l_pell_verse', from: 'Pell Crane', title: 'The Fountain Song, Second Verse', when: (s) => done(s, 'fv_marten_verse'),
    lines: ['“The water wakes, the water warms, / the hearth is kept through all the storms.” Written out three times, the last time with a little drawing of the fountain.',
      '“Grandpa sang it all evening. Thank you. Don\'t tell anyone I sang it in the bath. — P.”'] },
  { id: 'l_hale_thanks', from: 'Sgt. B. Hale', title: 'Official Correspondence', when: (s) => done(s, 'fv_hale_poem'),
    lines: ['“I have made a note of your discretion in delivering my report. The commendation is unofficial, but you have my thanks.”',
      '“Regarding any rhymes for “Odessa”: none are needed. — B.H.”'] },
];
