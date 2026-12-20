"""Remove unused MP3 frame space after mastering. Requires go-mp3packer and FFmpeg."""
from hashlib import sha256
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

PUBLIC = Path(__file__).resolve().parents[1] / 'public'


def decoded(path):
    # Include the entire decoded stream, including the samples at both loop seams.
    raw = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(path), '-f', 'f32le', '-'])
    if not raw:
        raise ValueError(f'Empty recording: {path}')
    return len(raw), sha256(raw).digest()


def compact(path):
    with TemporaryDirectory(dir=path.parent) as tmp:
        candidate = Path(tmp) / path.name
        # Only move the encoded data. Rewriting Huffman codes can introduce
        # small rounding differences in WebKit's decoder.
        subprocess.run(['mp3packer', '-n', '-q', str(path), str(candidate)], check=True)
        if candidate.stat().st_size >= path.stat().st_size:
            return
        if decoded(path) != decoded(candidate):
            raise ValueError(f'Repack changed decoded audio: {path}')
        candidate.chmod(path.stat().st_mode)
        candidate.replace(path)


if __name__ == '__main__':
    for group in ('music', 'ambience', 'sfx'):
        files = sorted((PUBLIC / group).glob('*.mp3'))
        before = sum(p.stat().st_size for p in files)
        for p in files:
            compact(p)
        after = sum(p.stat().st_size for p in files)
        print(f'{group}: {len(files)} files, {before:,} to {after:,} bytes')
