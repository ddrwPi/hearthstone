// Every talk file. Add a new person's file here and nowhere else.
import mira from './mira.js';
import garrick from './garrick.js';
import lio from './lio.js';
import tobin from './tobin.js';
import sable from './sable.js';
import wren from './wren.js';
import hollis from './hollis.js';
import pell from './pell.js';
import EXCHANGES from './_exchanges.js';
import TOWN from './_town.js';

export const TALK = Object.fromEntries([mira, garrick, lio, tobin, sable, wren, hollis, pell].map((f) => [f.id, f]));
export { EXCHANGES, TOWN };
