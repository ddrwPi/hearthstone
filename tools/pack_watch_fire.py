"""Build the stereo Watch-fire sweep from the prepared Arts recordings."""

import numpy as np

MS = 48  # 48 kHz


def render(ember_bolt, beacon):
    rng = np.random.default_rng(251)
    t = np.arange(1080 * MS) / MS
    mix = np.zeros((len(t), 2))

    def add(x, pan):
        a = (pan + 1) * np.pi / 4
        mix[:, 0] += x * np.cos(a)
        mix[:, 1] += x * np.sin(a)

    def take(clip, position):
        return np.interp(position * MS, np.arange(len(clip)), clip, left=0, right=0)

    # One pass around the caster. Keep the weight near centre so the sweep
    # also reads on a single speaker. The two jets meet as the rim catches.
    turn = np.clip((t - 60) / 480, 0, 1)
    pan = .74 * np.sin(2 * np.pi * turn)
    swell = np.interp(t, [0, 55, 120, 245, 365, 422, 505, 585, 730, 960, 1080],
                      [0, 0, .24, .45, .92, 1, .69, .38, .14, .022, 0])
    add(take(ember_bolt[1], (365 - t) * .62) * swell * .50, pan)
    add(take(ember_bolt[0], (t - 387) * .57) * swell * .63, pan)
    add(take(beacon, 135 + t * .90) * swell * .82, .18 * pan)

    # Turbulent air pitches up on approach and drops as the blade passes.
    # Different eddies in the left and right channels widen the flame.
    rate = np.interp(t, [0, 150, 315, 390, 490, 660, 1080], [.65, .82, 1.35, 1.42, .8, .54, .45])
    pos = np.cumsum(rate)
    freq = np.fft.rfftfreq(2 * len(t), 1 / 48000)

    def gust(hz, width):
        spectrum = np.fft.rfft(rng.normal(size=2 * len(t)))
        spectrum *= np.exp(-.5 * (np.log2(np.maximum(freq, 1) / hz) / width)**2)
        air = np.fft.irfft(spectrum)
        return np.interp(pos, np.arange(len(air)), air) / air.std()

    for side, gain in [(pan, .108), (-.83, .047), (.83, .047)]:
        air = gust(157, .67) + .75 * gust(456, .51) + .41 * gust(1370, .73) + .16 * gust(4000, .65)
        add(air * swell * gain * (1 + .15 * gust(21, .7)), side)

    # Short, irregular ember snaps fan out and outlive the rush of air.
    for at in [61, 98, 113, 195, 271, 324, 379, 440, 471, 513, 528, 544,
               565, 593, 632, 676, 702, 713, 782, 847, 884, 979]:
        age = np.maximum(t - at, 0)
        decay = (1 - np.exp(-age / .23)) * np.exp(-age / rng.uniform(1.9, 6))
        spark = gust(rng.uniform(2200, 4900), .57)
        add(spark * decay * rng.uniform(.025, .066) * min(1, (1080 - at) / 430), rng.uniform(-.88, .88))

    # Match the packer's 70 ms combat level while leaving room for overlapping attacks.
    energy = np.mean(mix.reshape(-1, 5 * MS, 2)**2, axis=(1, 2))
    rms = np.sqrt(np.convolve(energy, np.ones(14) / 14, 'valid').max())
    return mix * min(.74 / np.abs(mix).max(), .167 / rms)
