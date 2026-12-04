"""Rebuild showcases from original captures, never from a retimed export.

Usage: FFMPEG=/path/to/ffmpeg python3 scripts/edit-intros.py /path/to/captures
The directory must contain {kaaya,dolly,ka,uc8}-intro-original.webm.
"""
import concurrent.futures
import os
from pathlib import Path
import subprocess
import sys
import tempfile

FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
SOURCE_DIR = Path(sys.argv[1])
OUTPUT_DIR = Path('public/work/captures')
# One continuous interval and one speed per project, retaining the finished identity.
EDITS = {
    'kaaya': (16, 39, 9.8),
    'dolly': (62, 143, 10.5),
    'ka': (11, 46, 9.8),
    'uc8': (6, 24.8, 9.2),
}


def render(item):
    name, (start, end, duration) = item
    source = SOURCE_DIR / f'{name}-intro-original.webm'
    filters = ','.join([
        f'trim=start={start}:end={end}',
        'setpts=PTS-STARTPTS',
        'scale=800:500',
        # Keep periodic anchor frames, including during the final logo hold.
        'mpdecimate=max=6:hi=640:lo=256:frac=0.25',
        f'setpts=PTS/{(end - start) / duration}',
        'minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff',
        'tpad=stop_mode=clone:stop_duration=1',
        f'trim=duration={duration}',
        'format=yuv420p',
    ])
    log_path = Path(tempfile.gettempdir()) / f'infin8x-{name}-encode.log'
    with log_path.open('w') as log:
        subprocess.run([
            FFMPEG, '-y', '-threads', '2', '-i', str(source), '-vf', filters,
            '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20',
            '-movflags', '+faststart', str(OUTPUT_DIR / f'{name}-intro.mp4'),
        ], stdout=log, stderr=log, check=True)
    print(f'{name}: complete (log: {log_path})', flush=True)


if __name__ == '__main__':
    names = sys.argv[2:] or EDITS.keys()
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(render, ((name, EDITS[name]) for name in names)))
