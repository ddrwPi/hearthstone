"""Pack selected ElevenLabs <generation_id>.mp3 files. See SOUND_EFFECTS.md."""
from pathlib import Path
import json
import subprocess
import sys

import numpy as np

import pack_watch_fire

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public/sfx'
MS = 48  # 48 kHz
GAP = 80  # Allow for decoder padding. Never play the start of a neighbouring effect.


def prepare(path, key):
    # Roll off rumble and soften the brightest metallic transients before matching levels.
    low_cut = 620 if key == 'art_rift_slash' else 42
    data = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-nostdin', '-i', str(path), '-ac', '1', '-ar', '48000',
        '-af', f'highpass=f={low_cut},treble=g=-4:f=5800', '-f', 'f32le', '-'])
    audio = np.frombuffer(data, dtype='<f4')
    frames = len(audio) // (5 * MS)
    rms = np.mean(audio[:frames * 5 * MS].reshape(frames, -1)**2, axis=1)**0.5
    if rms.max() < 1e-5:
        raise ValueError(f'Silent take {path}')
    start = max(0, np.flatnonzero(rms > rms.max() * .085)[0] - 1)
    if key == 'art_rift_slash':
        start = 0  # The chirp positions below are relative to the original take.
    end = min(frames, np.flatnonzero(rms > rms.max() * .025)[-1] + 5)
    # Keep short actions inside their repetition interval. Centre text taps on
    # the first clear nib strike so they don't turn into a sustained rustle.
    if key == 'blip':
        start = max(0, np.flatnonzero(rms > rms.max() * .55)[0] - 2)
        end = min(end, start + 10)
    if key == 'step' or key.startswith('step_'):
        end = min(end, start + 32)
    x = audio[start * 5 * MS:end * 5 * MS].copy()
    fade = min(24 * MS, len(x) // 4)
    x[:MS] *= np.linspace(0, 1, MS)
    x[-fade:] *= np.linspace(1, 0, fade)
    # Match the loudest 70 ms, leaving headroom for overlapping attacks. Give
    # airy, high-frequency clips a softer target than low, physical impacts.
    high = np.mean(np.diff(x)**2) / np.mean(x**2)
    target = .175 / np.sqrt(1 + high * 1.5)
    power = np.convolve(rms**2, np.ones(14) / 14, 'same').max()
    return x * min(.74 / np.abs(x).max(), target / np.sqrt(power))


# The small tinder ignition supports Beacon only.
BEACON_IGNITION = 'aSYXDVjvLaFvXXUoQqbs'

# Add body to airy blades and readable midrange to a few bass-heavy strikes.
# Values are (supporting take, playback rate, amplitude, delay in ms).
LAYERS = {
    'step_grass': ('step_dirt', 1.08, .45, 0),
    'skillup': ('bond', 1.58, .51, 0),
    'system': ('ui_move', 1.2, .56, 0),
    'weapon_lance': ('weapon_duellist_edge', 1.16, .41, 8),
    'player_dodge': ('weapon_unarmed', 1.36, .55, 12),
    'art_beacon': ('beacon_ignition', 1.28, .42, 0),
    'art_beacon_mastered': ('art_hearth_ward', .87, .5, 70),
    'foe_shield_attack': ('ember_guard', 1.32, .48, 0),
    'foe_flank_attack': ('weapon_unarmed', 1.24, .38, 0),
    'foe_root_attack': ('player_snare', .72, .74, 16),
    'trade_salvage': ('trade_mine', .71, .43, 73),
    'foe_dummy_hurt': ('trade_chop', .8, .68, 0),
    'foe_cragback_hurt': ('foe_cragback_attack', 2.1, .62, 0),
    'foe_warden_slam': ('trade_bellows', .57, .55, 5),
    'foe_warden_awaken': ('foe_warden_charge', .68, .61, 0),
    'foe_warden_sweep': ('weapon_halberd', .64, .65, 0),
    'foe_warden_hurt': ('trade_mine', .76, .4, 0),
    'ally_hold': ('trade_chop', .83, .53, 0),
    'trade_water': ('trade_drip', 1.36, .35, 65),
}


def mix(name, x, clips):
    if name not in LAYERS:
        return x
    other, rate, level, delay = LAYERS[name]
    y = clips[other][0]
    count = round(len(y) / rate / MS) * MS
    layer = np.interp(np.linspace(0, len(y) - 1, count), np.arange(len(y)), y)
    pos = delay * MS
    result = np.pad(x, (0, max(0, pos + count - len(x))))
    result[pos:pos + count] += layer * level
    return result * min(1, .77 / np.abs(result).max())


# A close blade pass and a wider rush of air, baked into the existing takes.
# Both play under each weapon's own sound, with a different balance on the return.
SWISHES = ['dnfC3I2EmsqoboMkk5aD', 'mlPRFTqnzxLMDe4tTmr4']
# Motion rate, weapon texture level, tail in ms. The arc crosses the target
# in its first 106 ms (132 for a finisher). Leave space before the next cut.
BLADES = {
    'weapon_rusty_sword': (.94, .65, 190),
    'weapon_honed_sword': (1.10, .50, 175),
    'weapon_iron_sword': (.80, .87, 215),
    'weapon_fang_sword': (1.04, .94, 185),
    'weapon_chaos_blade': (.75, 1.05, 225),
    'weapon_guard_sabre': (.97, .92, 190),
    'weapon_duellist_edge': (1.23, .76, 160),
    'weapon_dawnbrand': (.88, .80, 225),
}


def blade(name, texture, swishes, alternate):
    rate, level, duration = BLADES[name]
    t = np.arange(duration * MS) / MS

    def align(x, speed, at):
        # Align each layer's loudest 10 ms to the moving edge of the arc.
        n = 10 * MS
        peak = np.argmax(np.mean(x[:len(x) // n * n].reshape(-1, n)**2, axis=1))
        start = max(0, peak * 10 + 5 - at * speed)
        return np.interp((start + t * speed) * MS, np.arange(len(x)), x, right=0)

    close, wide = swishes
    motion = align(close, rate, 37) * (.65 if alternate else .91)
    motion += align(wide, rate * 1.12, 48) * (.76 if alternate else .51)
    y = motion + align(texture, 1, 36) * level
    y *= np.interp(t, [0, 9, 56, duration * .70, duration - 1], [0, .72, 1, .36, 0])
    rms = np.mean(y[:90 * MS]**2)**.5
    return y * min(.74 / np.abs(y).max(), .16 / rms)


# Supporting ElevenLabs takes. Only the two finished sounds go into the game.
RIFT_LAYERS = {
    'current': 'DnDFUgDgMcLGnqryfKsD',
    'arcs': 'iBZo3XKDZZ5wJrbklmct',
    'snap': '4HqrtY1YSOT0Juk1qaVR',
    'steel': 'tu7I5ZHcJMQF5yj7ZmFF',
}


def rift(folder, clips, swishes):
    layers = {k: prepare(folder / f'{take}.mp3', k) for k, take in RIFT_LAYERS.items()}
    chirr = clips['art_rift_slash'][0]
    steel = clips['art_rift_cut'][0]

    def part(x, ms, start=0, rate=1, bend=0):
        t = np.arange(ms * MS)
        pos = start * MS + t * (rate + .5 * bend * t / len(t))
        return np.interp(pos, np.arange(len(x)), x, right=0)

    # Short, overlapping pitch sweeps from the recorded discharge. The longest
    # dash uses 280 ms plus contact pauses. Release the surplus in the player.
    charge = .49 * part(layers['current'], 400) + .72 * part(layers['arcs'], 400)
    for i, (start, rate) in enumerate([
        (1950, .68), (2440, 1.18), (1980, .83), (640, .74), (3270, .79),
        (1940, 1.15), (2500, .68), (600, .65), (2010, .81), (2400, 1.24),
    ]):
        burst = part(chirr, 58, start, rate, -.32 if i % 2 else .37)
        burst *= np.hanning(len(burst))**.6
        at = i * 38 * MS
        charge[at:at + len(burst)] += burst * (.076 / np.mean(burst**2)**.5)
    charge *= np.interp(np.arange(len(charge)) / MS, [0, 4, 135, 350, 399], [0, .75, 1, 1, 0])

    # A dry arc breaks at the leading edge. Leave room for the drawn steel
    # and the same close blade pass used by the player's normal attacks.
    cut = .80 * part(steel, 360, rate=.76) + .60 * part(layers['steel'], 360, rate=1.1)
    cut += .67 * part(layers['snap'], 360) + .58 * part(clips['weapon_iron_sword'][0], 360, rate=.86)
    cut += .76 * part(swishes[0], 360, 32, .78)
    cut *= np.interp(np.arange(len(cut)) / MS, [0, 2, 50, 145, 270, 359], [0, .87, 1, .75, .37, 0])
    for key, audio in [('art_rift_slash', charge), ('art_rift_cut', cut)]:
        clips[key] = [audio * min(1, .74 / np.abs(audio).max())]


def encode(bank, audio):
    channels = audio.shape[1] if audio.ndim == 2 else 1
    bitrate = '192k' if channels == 2 else '128k'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', str(channels),
                    '-i', '-', '-c:a', 'libmp3lame', '-b:a', bitrate, str(DEST / f'{bank}.mp3')],
                   input=audio.astype('<f4').tobytes(), check=True)


def pack(folder):
    banks = json.loads((ROOT / 'tools/sfx_takes.json').read_text())
    clips = {key: [prepare(folder / f'{take}.mp3', key) for take in ids]
             for group in banks.values() for key, ids in group.items() if ids != ['mix:watch-fire']}
    clips['beacon_ignition'] = [prepare(folder / f'{BEACON_IGNITION}.mp3', 'beacon_ignition')]
    swishes = [prepare(folder / f'{take}.mp3', 'swing') for take in SWISHES]
    rift(folder, clips, swishes)
    DEST.mkdir(parents=True, exist_ok=True)
    lines = ['// Generated by tools/pack_sfx.py. Each take is [start ms, duration ms].',
             'export const SFX_BANKS = {']
    gap = np.zeros(GAP * MS, dtype='<f4')
    for bank, group in banks.items():
        if bank == 'watch-fire':
            # This sweep needs both channels. It occupies its own file without the mono bank gaps.
            sweep = pack_watch_fire.render(clips['art_ember_bolt'], clips['art_beacon'][0])
            lines.extend(["  'watch-fire': {", f'    art_watch_fire: [0, {len(sweep) // MS}],', '  },'])
            encode(bank, sweep)
            continue
        lines.append(f'  {bank}: {{')
        pieces, offset = [gap], GAP
        for key in group:
            ranges = []
            for i, take in enumerate(clips[key]):
                x = mix(key, take, clips)
                if key in BLADES:
                    x = blade(key, x, swishes, i)
                duration = len(x) // MS
                pieces.extend([x, gap])
                ranges.extend([offset, duration + 30])
                offset += duration + GAP
            lines.append(f'    {key}: {ranges},')
        lines.append('  },')
        encode(bank, np.concatenate(pieces))
    (ROOT / 'src/data/sfx_index.js').write_text('\n'.join(lines + ['};', '']))


if __name__ == '__main__':
    pack(Path(sys.argv[1]))
