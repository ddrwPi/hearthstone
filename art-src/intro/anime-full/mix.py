"""Rebuild the 54-second intro mix and separate game music and FX stems with Python, NumPy, SciPy, ffmpeg.
Usage: python3 mix.py [project-root [output-directory]]
Outputs mix.wav, score.mp3, fx.mp3 and Hearthmark-music-and-effects.mp3.
The seven recorded voice clips are never shortened or time-stretched.
"""

import sys
from functools import lru_cache
from fractions import Fraction
from pathlib import Path
import numpy as np
from scipy import signal as sig, ndimage
import subprocess as sp, re, json

DIR = Path(sys.argv[2]).expanduser().resolve() if len(sys.argv) > 2 else Path(__file__).resolve().parent
DIR.mkdir(parents=True, exist_ok=True)
ROOT = Path(sys.argv[1]).expanduser().resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[3]
SRC = ROOT / "public"
R = 48000
N = 54 * R
T = np.arange(N) / R
rng = np.random.default_rng(192286)
raw = ["-f", "f32le", "-ar", str(R), "-ac", "2"]
g = lambda d: 10 ** (d / 20)
db = lambda a: 20 * np.log10(np.maximum(1e-9, a))
pk = lambda x: np.max(np.abs(x))


def read(f):
    return (
        np.frombuffer(sp.check_output(["ffmpeg", "-v", "error", "-i", str(SRC / (f + ".mp3")), *raw, "-"]), "<f4")
        .reshape(-1, 2)
        .astype(float)
    )


def measure(x):
    log = sp.run(
        ["ffmpeg", "-v", "info", *raw, "-i", "-", "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        input=x.astype("<f4").tobytes(),
        stderr=sp.PIPE,
        check=True,
    ).stderr
    data = json.loads(re.search(rb'\{[^{}]*"input_i"[^{}]*\}', log).group())
    return float(data["input_i"]), float(data["input_tp"])


def target(x, l):
    return x * g(l - measure(x)[0])


def filt(x, f, b="bandpass", n=2):
    return sig.sosfilt(sig.butter(n, f, b, fs=R, output="sos"), x, axis=0)


def amp(x, pts):
    return x * np.interp(np.arange(len(x)) / R, *zip(*pts)).reshape((len(x),) + (1,) * (x.ndim - 1))


def ramp(x):
    return 0.5 - 0.5 * np.cos(np.pi * np.clip(x, 0, 1))


def ends(x, a=0.002, b=0.03):
    t = np.arange(len(x)) / R
    return x * (ramp(t / a) * ramp((t[-1] - t) / b)).reshape((len(x),) + (1,) * (x.ndim - 1))


def buf():
    return np.zeros((N, 2))


def put(dst, pos, x):
    start = round(pos * R)
    ln = min(len(x), len(dst) - start)
    dst[start : start + ln] += x[:ln]


def echo(x, delay, decay, lp):
    out = buf()
    for ch in range(2):
        t = np.arange(round(decay * R)) / R
        h = filt(rng.standard_normal(len(t)), [240, lp])
        h = h * np.exp(-6.5 * t / decay) * ramp(t / 0.014)
        h /= np.sqrt(np.sum(h * h))
        y = sig.fftconvolve(np.mean(x, axis=1), h)
        offset = int(delay * R)
        out[offset:, ch] = y[: N - offset]
    return out


def mod(x, s):
    return x * s[:, None]


def write(x, f):
    sp.run(
        ["ffmpeg", "-loglevel", "error", "-y", *raw, "-i", "-", "-c:a", "pcm_s24le", str(DIR / f)],
        input=x.astype("<f4").tobytes(),
        check=True,
    )


# Seven uncut narration clips. Small gain rides keep the quiet ends of the phrases intelligible.
vo = buf()
starts = [0.30, 6.69, 12.75, 19.75, 31.75, 39.00, 46.25]
calibration = []
for i, beats in enumerate(
    [
        [
            (0, -0.8),
            (0.45, -0.8),
            (1.24, 0.55),
            (1.57, 0),
            (2.55, 0),
            (2.97, 0.8),
            (3.29, 0.9),
            (3.71, 1.9),
            (3.88, 2.25),
            (4.4, 2),
        ],
        [
            (0, -0.45),
            (0.9, -0.5),
            (1.65, 0),
            (2, 0.45),
            (2.42, 0.7),
            (3.15, 0.5),
            (3.94, 0.5),
            (4.17, 1.3),
            (4.44, 2.1),
            (4.95, 1.4),
        ],
        [
            (0, -0.7),
            (0.73, 0),
            (1.5, 0),
            (2.2, 0.4),
            (3.05, -0.8),
            (3.4, 0.6),
            (4.52, 0.85),
            (5.14, 1.25),
            (5.81, 1.7),
        ],
        [
            (0, -0.7),
            (1.05, 0.5),
            (1.63, -1),
            (2.45, -0.5),
            (3, 0.1),
            (4.15, 1.75),
            (4.6, 1.5),
            (5.31, -0.8),
            (5.88, -1.15),
            (6.6, 0.05),
            (7.44, 0.8),
            (7.97, -0.5),
            (8.71, 1.1),
            (9.38, 0),
            (9.86, 0.8),
            (10.14, 1.75),
            (10.99, 2.25),
        ],
        [
            (0, -0.6),
            (0.55, -0.25),
            (1.18, -0.5),
            (1.46, 1.1),
            (2, 0.9),
            (2.8, -0.35),
            (3.42, 0.32),
            (4.25, 1),
            (4.92, 1.45),
            (5.6, 0.42),
            (6.13, 1.05),
        ],
        [
            (0, 3.8),
            (0.94, 3.8),
            (1.04, 1.2),
            (1.13, 2.6),
            (1.38, 3.6),
            (2, 4.1),
            (2.72, -0.9),
            (3.51, -0.65),
            (4.75, -0.3),
            (5.04, 0.3),
            (5.85, 1.35),
        ],
        [
            (0, -1.48),
            (0.44, -1.25),
            (1, 0.25),
            (1.8, 0),
            (2.23, 1.17),
            (2.6, -0.37),
            (3.19, -0.5),
            (3.6, 0.3),
            (4.2, 0.74),
            (4.95, 1.28),
            (5.29, 1.8),
            (6.02, 2.3),
        ],
    ]
):
    pos = starts[i]
    x = read(f"vo/narrator_intro_0{i}")
    # ffmpeg folds the mono file to stereo at -3.01 dB per channel.
    # Restore unity to match the mono files played by the game.
    rawlevel = measure(x * np.sqrt(2))[0]
    calibration.append(rawlevel - (-20.9))
    x = filt(x, 52, "highpass")
    x = amp(x, [(s, g(db)) for s, db in beats])
    x = target(x, -20.9)
    put(vo, pos, x)
# A short, very quiet dark early reflection to place the speaker.
vo += echo(vo, 0.029, 0.69, 4000) * 0.033
# Smooth a 10 ms speech envelope to ease the bed down before each phrase.
a = np.abs(vo[:, 0]).reshape(-1, 480)
vad = np.clip((db(np.mean(a * a, axis=1) ** 0.5) + 45) / 20, 0, 1)
vad = ndimage.gaussian_filter1d(ndimage.maximum_filter1d(vad, 16), 5)
duck = np.interp(T, np.arange(len(vad)) * 0.01 + 0.005, vad)
# The approved narration above stays on its original clock. All sources below
# are local ElevenLabs renders, documented in elevenlabs/manifest.json.


@lru_cache(maxsize=None)
def source(name):
    path = Path(__file__).resolve().parent / "elevenlabs" / (name + ".mp3")
    data = sp.check_output(["ffmpeg", "-v", "error", "-i", str(path), *raw, "-"])
    return np.frombuffer(data, "<f4").reshape(-1, 2).astype(float)


def edit(name, start=0, end=None, rate=1, band=(42, 15500), fades=(0.006, 0.09)):
    clip = source(name)[round(start * R) : None if end is None else round(end * R)]
    if rate < 0:
        clip = clip[::-1]
    if abs(rate) != 1:
        ratio = Fraction(1 / abs(rate)).limit_denominator(512)
        clip = sig.resample_poly(clip, ratio.numerator, ratio.denominator, axis=0)
    return ends(filt(clip, band), *fades)


def ride(x, points):
    """Gain in dB at each key. Smooth between keys without changing the timing."""
    return mod(x, g(np.interp(np.arange(len(x)) / R, *zip(*points))))


def level(x, rms_db, peak_db):
    # Measure the strongest 120 ms. Long tails mustn't drive short hits too loud.
    count = min(len(x), round(0.120 * R))
    power = ndimage.uniform_filter1d(np.mean(x * x, axis=1), count, mode="constant")
    gain = min(g(rms_db) / np.sqrt(power.max()), g(peak_db) / pk(x))
    return x * gain


def stereo(x, pan=0, width=1):
    center = x.mean(axis=1, keepdims=True)
    return (center + width * (x - center)) * np.sqrt([1 - pan, 1 + pan])


# Preserve the original music's timing. Make space for speech where the
# string section comes forward, and control the low D pedal on smaller speakers.
score = source("score")
assert len(score) == N, "Expected a 54-second score"
score = filt(score, 33, "highpass")
low = sig.sosfiltfilt(sig.butter(2, 105, fs=R, output="sos"), score, axis=0)
presence = sig.sosfiltfilt(sig.butter(2, [730, 3200], btype="bandpass", fs=R, output="sos"), score, axis=0)
score = score - 0.29 * low - 0.19 * mod(presence, duck)
del low, presence
music = ride(
    score,
    [
        (0, -1),
        (2.91, -1),
        (3.37, -8),
        (4.19, -5),
        (5.19, 1),
        (6.58, 0.25),
        (8.36, -1.4),
        (10.44, -2.4),
        (11.99, 1),
        (13.38, -2),
        (14.32, -3),
        (15.19, -7.5),
        (16.85, -7),
        (17.82, -9.3),
        (18.42, -9),
        (18.86, -3.4),
        (19.47, -3.8),
        (19.91, -7),
        (21.27, -8.5),
        (22.69, -9.5),
        (24.31, -8.7),
        (24.71, -5.2),
        (25.11, -8.6),
        (26.3, -7.2),
        (27.13, 1),
        (28.52, 2.1),
        (29.03, -1),
        (30.72, -1),
        (31.29, 3.5),
        (32.04, 1.2),
        (33.62, 1.6),
        (34.12, 4.1),
        (35.47, 2),
        (36.93, 1),
        (37.28, -13),
        (37.9, -15),
        (38.66, -4),
        (39.29, 0),
        (40.89, 0.5),
        (41.46, 3.3),
        (42.09, 1.1),
        (44.91, 2.7),
        (45.67, 3.8),
        (46.39, -1.6),
        (47.9, -2.3),
        (48.5, -4),
        (51.84, -4),
        (53.94, -14),
    ],
)
# A light musical answer at the first sunrise and a full cadence when the
# trees give way to Emberhollow. Lift the quiet acoustic decay under the gate.
opening = edit("arrival", 0, 2.14, 1, (170, 7500), (0.045, 0.64))
put(music, 0.095, level(opening, -34, -22))
put(music, 18.66, level(opening, -33, -20))
coda = edit("arrival", 0, 7.6, 1, (81, 8400), (0.035, 0.93))
coda = ride(coda, [(0, -4), (0.37, -4), (1.21, 5), (2.9, 8), (3.85, 12), (5, 15), (6.42, 14)])
put(music, 48.33, coda[: N - round(48.33 * R)])
# Revoice the harp pickup as a three-note answer on the cut into the square.
for at, pitch, gain in [(49.83, 1.123, -34.7), (50.63, 1.26, -34), (51.38, 1.5, -34.5), (52.24, 1, -30.4)]:
    note = edit("arrival", 0, 2.2, pitch, (232 * pitch, 6200), (0.034, 0.55))
    put(music, at, level(note, gain, -19))
# Leave space for the last consonants of "glass", "power" and "assessment".
music = ride(
    music,
    [
        (0, 3.8),
        (2.35, 3.8),
        (3.2, 0),
        (4.1, 0),
        (4.69, -1.7),
        (5.11, 0),
        (11.47, -0.4),
        (11.79, -2),
        (12.22, 0),
        (17.62, 0),
        (18.31, -1.8),
        (18.53, -2.5),
        (18.92, 0),
        (50.86, 0),
        (51.26, -4.1),
        (52.10, -4.3),
        (52.32, -5.2),
        (52.77, -0.8),
        (54, -0.9),
    ],
)
music = ends(mod(music, g(-3.35 * duck)), 0.09, 0.94)
del score, coda

fx = buf()


def cue(name, at, loudness, peak, pan=0, width=1, **kwargs):
    clip = stereo(edit(name, **kwargs), pan, width)
    if name in ("fire", "rain"):
        # Tame a few very close twig pops and drops without losing the continuous bed.
        threshold = np.sqrt(np.mean(clip**2)) * (10 if name == "rain" else 18)
        clip = threshold * np.tanh(clip / threshold)
    put(fx, at, level(clip, loudness, peak))


# The bright splinter leads, then the low shock arrives as the fracture spreads.
cue("fire", 0.02, -38.5, -22, -0.39, end=3.48, rate=0.93, band=(90, 7800), fades=(0.08, 0.58))
cue("glass", 3.395, -34, -22, 0.28, 0.62, end=0.36, rate=0.51, band=(370, 7600), fades=(0.002, 0.29))
cue("fracture", 3.40, -26.8, -17.5, 0.08, rate=1.68, band=(37, 4200))
cue("glass", 4.153, -32.2, -20.5, -0.15, 0.91, rate=0.82, band=(450, 10200), fades=(0.003, 0.46))
cue("fracture", 4.127, -27, -17, -0.10, rate=1.17, band=(33, 850))
# Match the gust in the witness shot, falling Chaos and the narrow tear in the road.
cue("breach", 5.68, -37.5, -25, -0.20, start=1.50, end=2.8, rate=0.95, band=(160, 2800), fades=(0.40, 0.44))
cue("breach", 7.07, -30.2, -18, 0.18, 0.91, rate=1.19, band=(53, 6700), fades=(0.38, 0.6))
cue("glass", 8.38, -37, -23, 0.27, 0.88, start=0.11, end=1.59, rate=0.71, band=(850, 8200))
cue("breach", 10.31, -31.4, -18.7, 0.28, start=1.28, end=2.99, rate=1.15, band=(65, 6200), fades=(0.50, 0.31))
cue("fracture", 10.794, -27.4, -17.1, 0.19, rate=1.97, band=(47, 1630))

# The front paw contacts the puddle at frame 330. Let the threat come forward
# in the pause after "roads", then clear the cut to the cart.
growl = edit("hound", 0, 1.54, 0.535, (70, 4650), (0.25, 0.53))
growl = ride(growl, [(0, -2), (0.66, -2), (1.31, -7), (1.75, -6), (2.22, 1), (2.60, -1)])
put(fx, 12.76, level(stereo(growl, -0.18), -27.3, -16))
cue("splash", 13.645, -28.2, -15.2, 0.04, rate=0.82, band=(55, 10400))
cue("timber", 15.635, -35, -22, -0.33, start=0.37, end=1.25, rate=0.76, band=(75, 4800))
# The same bowed glass recurs as other people Awaken and at the Registry.
# The original harmonics around 376 and 501 Hz transpose to A and D.
cue("mark", 17.16, -31.4, -19, 0.06, rate=1.17, band=(118, 7800), fades=(0.28, 0.46))
cue("timber", 18.475, -29.8, -16.6, -0.26, start=0.69, end=2.06, rate=0.87, band=(70, 6700))
cue("mark", 20.83, -36, -23, -0.26, rate=1.745, band=(435, 9500))
cue("mark", 21.82, -37, -23, 0.25, rate=1.48, band=(420, 9500))
cue("paper", 24.55, -35.6, -22.4, 0.38, end=0.93, rate=1.1)
cue("mark", 25.80, -35.4, -23.8, -0.20, rate=1.316, band=(240, 7000))
# A velvet case settles. Only the two ends of the S-to-F sweep get accents.
cue("seal", 27.915, -32.1, -17, -0.10, rate=0.81, band=(60, 6200))
cue("mark", 28.865, -38.5, -23.5, -0.37, end=2.3, rate=2.34, band=(530, 5200))
cue("coins", 29.126, -36.5, -22.6, -0.42, end=0.22, rate=0.91, band=(1200, 8600))
cue("seal", 30.333, -33.7, -19.6, 0.42, rate=0.685, band=(83, 3300))
cue("village", 31.76, -43.7, -29.7, 0.29, start=0.23, end=3.9, rate=0.976, band=(725, 4650), fades=(0.38, 0.54))
cue("coins", 35.905, -32.5, -18, -0.16, end=1.21, rate=0.937, band=(320, 11100), fades=(0.003, 0.2))
# The empty tray cuts out the cluster of coins. One dull, isolated coin remains.
cue("coins", 37.254, -35, -21.5, 0.06, start=0.397, end=0.65, rate=0.56, band=(270, 4100))
# Rain prelaps the empty doorstep, then dies away as the book opens.
cue("rain", 38.44, -35.5, -17.5, 0, 0.94, start=0.36, end=4.61, rate=0.973, band=(85, 8100), fades=(0.66, 0.99))
cue("fire", 38.94, -40, -25, -0.2, start=0.11, end=2.87, rate=0.94, band=(128, 7200))
cue("paper", 41.31, -31.7, -18, -0.21, end=0.94, rate=0.98, band=(143, 8400))
cue("mark", 41.45, -36.4, -23, 0.28, rate=0.88, band=(245, 5600), fades=(0.32, 0.6))
cue("paper", 44.927, -31.9, -18.8, 0.19, start=1.09, end=2.35, rate=1.11, band=(85, 9200))
cue("seal", 45.513, -27.8, -15.6, -0.33, rate=0.92, band=(65, 7400))
cue("village", 47.77, -35.4, -22.7, 0.17, 0.89, rate=0.98, band=(320, 9200), fades=(0.76, 0.78))
cue("fire", 51.36, -42.5, -25, -0.4, end=2.64, rate=0.97, band=(230, 6400))
# A shared short reflection gives the hard cuts room to decay naturally.
fx = ends(mod(fx + 0.135 * echo(fx, 0.023, 0.89, 6100), g(-2.45 * duck)), 0.05, 0.87)

# Match the unmodified game VO's level from line to line. In the movie
# the same recordings already have level rides and a final mastering pass.
points = []
for i, (at, offset) in enumerate(zip(starts, calibration)):
    change = starts[i + 1] if i + 1 < len(starts) else 54
    points.extend([(max(0, at - 0.045), offset), (change - 0.53, offset)])
for name, track in [("score", music), ("fx", fx)]:
    game = ride(track, points)
    sp.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            *raw,
            "-i",
            "-",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "224k" if name == "score" else "192k",
            str(DIR / (name + ".mp3")),
        ],
        input=game.astype("<f4").tobytes(),
        check=True,
    )
    print(name, "mix and game (LUFS, dBTP)", measure(track), measure(game), flush=True)
    del game

# A separate music-and-effects preview makes it easy to hear the sound design.
bed = music + fx
integrated, true_peak = measure(bed)
bed *= g(min(-19.5 - integrated, -2.0 - true_peak))
sp.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        *raw,
        "-i",
        "-",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "256k",
        "-metadata",
        "title=Hearthmark | The Sundering (Music and effects)",
        str(DIR / "Hearthmark-music-and-effects.mp3"),
    ],
    input=bed.astype("<f4").tobytes(),
    check=True,
)
del bed

mix = ends(vo + music + fx, 0.035, 0.28)
mix *= g(-15.85 - measure(mix)[0])
peak = ndimage.maximum_filter1d(np.max(abs(mix), axis=1), round(0.018 * R), origin=-round(0.0035 * R))
gain = ndimage.uniform_filter1d(np.minimum(1, g(-1.95) / np.maximum(peak, 1e-6)), round(0.003 * R))
mix = mod(mix, gain)
print("Master (LUFS, dBTP)", measure(mix), "maximum gain reduction", round(-db(np.min(gain)), 2), flush=True)
write(mix, "mix.wav")
