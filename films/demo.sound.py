"""Sound for the demo. Run from the main folder: python films/demo.sound.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from sound import Mix
m = Mix('demo'); a, e = m.a, m.e
CHORDS = [(293.7, 370, 440), (246.9, 293.7, 370), (196, 246.9, 293.7), (220, 277.2, 329.6)]
m.bed(0, a(2) - .1, 112, CHORDS, [880, 740, 587, 0, 740, 880, 988, 0])   # happy music
m.pad(a(2), a(4), [146.8, 220, 293.7], .025)                            # quiet part
for i in range(1, 5): m.whoosh(a(i))                                    # each cut
for j in range(5): m.step(a(1) + .2 + j * .37, .2)                      # footsteps
m.spark(a(4) + .2); m.heart(a(4) + .5)
m.bed(a(4), m.T - .5, 120, CHORDS, [880, 988, 1175, 0, 988, 880, 740, 0])
m.finish()
