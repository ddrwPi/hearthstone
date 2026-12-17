// Every talk file. Add a new person's file here and nowhere else.
import mira from './mira.js';
import garrick from './garrick.js';
import lio from './lio.js';
import tobin from './tobin.js';
import sable from './sable.js';
import wren from './wren.js';
import hollis from './hollis.js';
import pell from './pell.js';
import percy from './percy.js';
import thessaly from './thessaly.js';
import calloway from './calloway.js';
import lisle from './lisle.js';
import gaunt from './gaunt.js';
// step 4e: the townsfolk in the canon from the start (WORLD_PLAN.md §10)
import linnet from './linnet.js';
import goldie from './goldie.js';
import jessamy from './jessamy.js';
import rhea from './rhea.js';
import calder from './calder.js';
import nell from './nell.js';
import rusk from './rusk.js';
import agathe from './agathe.js';
import maddy from './maddy.js';
import bastian from './bastian.js';
import jory from './jory.js';
import marten from './marten.js';
import sully from './sully.js';
import hale from './hale.js';
import odessa from './odessa.js';
import abe from './abe.js';
import sunny from './sunny.js';
import tilly from './tilly.js';
import kit from './kit.js';
import EXCHANGES from './_exchanges.js';
import TOWN_LINES from './_town.js';
import REMARKS from './_remarks.js'; // what they say about what is plain to see (WORLD_PLAN.md §6, step 4c)

const TOWN = [...TOWN_LINES, ...REMARKS];

export const TALK = Object.fromEntries([mira, garrick, lio, tobin, sable, wren, hollis, pell, percy, thessaly, calloway, lisle, gaunt,
  linnet, goldie, calder, nell, rusk, agathe, maddy, bastian, jory, marten, sully, hale, odessa, abe, sunny, tilly, kit, jessamy, rhea].map((f) => [f.id, f]));
export { EXCHANGES, TOWN };
