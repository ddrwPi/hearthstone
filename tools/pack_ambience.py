"""Master the selected ElevenLabs ambience loops from <generation_id>.mp3 files."""
from pathlib import Path
import json
import re
import subprocess
import sys

import numpy as np

# Recording, low cut (Hz), high cut (Hz), integrated target (LUFS).
TAKES = {
    'town_day': ('pxdlyNFAuHIO6jPRQw5G', 95, 10000, -22),
    'town_night': ('ropkSXlKvqAPG5wks7q3', 75, 7500, -24),
    'town_rain': ('45920rl4YAWvRfzzbXyq', 65, 9000, -23),
    'tavern': ('5iBNe95CgUQwmy7w2tCN', 105, 4500, -23),
    'fountain': ('0D95tlf5Xv9AMuWAIezH', 85, 10500, -22),
}
DEST = Path(__file__).resolve().parents[1] / 'public/ambience'
RAW = ['-f', 'f32le', '-ar', '48000', '-ac', '2']


def pack(folder):
    DEST.mkdir(parents=True, exist_ok=True)
    for name, (take, low, high, target) in TAKES.items():
        data = subprocess.check_output([
            'ffmpeg', '-nostdin', '-v', 'error', '-i', str(folder / f'{take}.mp3'),
            '-af', f'highpass=f={low},lowpass=f={high}', *RAW, '-'])
        # Blend the two ends. The middle of the original recording becomes the seam.
        src = np.frombuffer(data, dtype='<f4').reshape(-1, 2)
        n = 24000
        angle = np.linspace(0, np.pi / 2, n)[:, None]
        blend = src[-n:] * np.cos(angle) + src[:n] * np.sin(angle)
        audio = np.concatenate([src[n:-n], blend]).astype('<f4')
        # Measure above the loudness gate even on very soft original recordings.
        audio *= .8 / np.abs(audio).max()
        log = subprocess.run(['ffmpeg', '-hide_banner', *RAW, '-i', '-',
                              '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                             input=audio.tobytes(), stderr=subprocess.PIPE, check=True).stderr
        measured = json.loads(re.search(rb'\{[^{}]*"input_i"[^{}]*\}', log).group())
        gain = 10 ** ((target - float(measured['input_i'])) / 20)
        # Only soften rare sharp raindrops and dish transients.
        audio = .8 * np.tanh(audio * gain / .8)
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *RAW, '-i', '-',
                        '-c:a', 'libmp3lame', '-b:a', '144k', str(DEST / f'{name}.mp3')],
                       input=audio.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    pack(Path(sys.argv[1]))
