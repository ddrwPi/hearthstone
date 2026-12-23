// Keep the narrative text selectable. Open the film with only the artwork visible.
import { readFileSync, writeFileSync } from 'node:fs';
const f = process.argv[2],
  mp4 = readFileSync(f);
function boxes(low, high) {
  const entries = {};
  for (let p = low; p + 8 <= high;) {
    const n = mp4.readUInt32BE(p),
      kind = mp4.toString('ascii', p + 4, p + 8);
    if (n < 8 || p + n > high) throw Error('Bad atom size');
    (entries[kind] ??= []).push({ data: p + 8, end: p + n });
    p += n;
  }
  return entries;
}
function child(b) {
  return boxes(b.data, b.end);
}
const moov = boxes(0, mp4.length).moov[0],
  tracks = child(moov).trak;
let matched = 0;
for (const track of tracks) {
  const { tkhd, mdia } = child(track),
    tag = child(mdia[0]).hdlr[0].data + 8,
    kind = mp4.toString('ascii', tag, tag + 4);
  if (['sbtl', 'subt', 'text'].includes(kind)) {
    mp4[tkhd[0].data + 3] &= 254;
    matched++;
  }
}
if (matched !== 1) throw Error('Unexpected track count');
writeFileSync(f, mp4);
