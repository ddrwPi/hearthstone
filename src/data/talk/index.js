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
import EXCHANGES from './_exchanges.js';
import TOWN from './_town.js';

export const TALK = Object.fromEntries([mira, garrick, lio, tobin, sable, wren, hollis, pell, percy, thessaly, calloway, lisle, gaunt].map((f) => [f.id, f]));
export { EXCHANGES, TOWN };
