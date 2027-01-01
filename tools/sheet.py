"""Puts all stills on one picture, to check a whole film at a glance. python tools/sheet.py"""
import glob
from PIL import Image
f=sorted(glob.glob('out/stills/*.jpg'));c=min(len(f),6);w,h=270,480
o=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,x in enumerate(f):o.paste(Image.open(x).resize((w,h)),(i%c*w,i//c*h))
o.save('out/sheet.jpg',quality=88);print('out/sheet.jpg')
