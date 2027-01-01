"""Times a film to a real voice recording, all on your own computer.
First save your recording as out/NAME.voice.wav, then: python tools/align.py NAME
Needs: pip install faster-whisper   (downloads a small speech model the first time)"""
import difflib, json, re, sys
import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

name = sys.argv[1]
wav = f'out/{name}.voice.wav'
lines = [l.split() for l in open(f'films/{name}.txt') if l.strip()]
script = [w for l in lines for w in l]
sound, rate = sf.read(wav, always_2d=True)
sound = sound.mean(axis=1)
length = len(sound) / rate
sound = np.interp(np.arange(0, len(sound), rate / 16000), np.arange(len(sound)), sound).astype(np.float32)
segments, _ = WhisperModel('base.en', device='cpu', compute_type='int8').transcribe(sound, word_timestamps=True)
heard = [(w.word, float(w.start), float(w.end)) for s in segments for w in s.words]
if not heard:
    sys.exit('No speech was heard in ' + wav)
key = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
at = [None] * len(script)
match = difflib.SequenceMatcher(None, [key(w) for w in script], [key(h[0]) for h in heard], autojunk=False)
for a, b, n in match.get_matching_blocks():
    for i in range(n):
        at[a + i] = heard[b + i][1:]
missed = [w for w, x in zip(script, at) if x is None]

# Words that were not recognised share the space between their neighbours.
i = 0
while i < len(at):
    if at[i]:
        i += 1
        continue
    j = i
    while j < len(at) and not at[j]:
        j += 1
    lo = at[i - 1][1] if i else 0
    hi = max(at[j][0] if j < len(at) else length, lo + .06 * (j - i))
    for k in range(i, j):
        at[k] = (lo + (hi - lo) * (k - i) / (j - i), lo + (hi - lo) * (k - i + 1) / (j - i))
    i = j

words = [[re.sub(r'[.,?!"]+$', '', w), a, b, False] for w, (a, b) in zip(script, at)]
mk, k = [], 0
for l in lines:
    mk.append([at[k][0], at[k + len(l) - 1][1]])
    k += len(l)
json.dump({'T': length + 1.2, 'mk': mk, 'words': words}, open(f'films/{name}.time.json', 'w'))
print(f'{name}: {len(script) - len(missed)} of {len(script)} words matched.', 'Check these:' if missed else '', *missed)
