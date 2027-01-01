"""Sound effects and simple music made with maths, no sample files. Used by films/NAME.sound.py"""
import json, os, subprocess
import numpy as np, soundfile as sf
SR=48000
tt=lambda d:np.arange(int(d*SR))/SR
class Mix:
    def __init__(s,name,seed=3):
        """Loads films/NAME.time.json, and out/NAME.voice.wav when there is one."""
        J=json.load(open(f'films/{name}.time.json'));s.name=name;s.R=np.random.default_rng(seed);s.T=J['T'];s.mk=J['mk'];s.W=J['words']
        k=int((s.T+4)*SR);s.v,s.m,s.fx=np.zeros(k),np.zeros(k),np.zeros(k);p=f'out/{name}.voice.wav'
        if os.path.exists(p):v=sf.read(p)[0];s.v[:len(v)]=v
    def a(s,i):return s.mk[i][0]   # when line i starts
    def e(s,i):return s.mk[i][1]   # when line i ends
    def add(s,b,t,x):
        i=max(0,int(t*SR));j=min(len(b),i+len(x));b[i:j]+=x[:j-i]
    def noise(s,d,lo,hi):
        N=int(d*SR);F=np.fft.rfft(s.R.normal(size=N));f=np.fft.rfftfreq(N,1/SR);F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/(.5*np.log(hi/lo)))**2);y=np.fft.irfft(F,N);return y/abs(y).max()
    def whoosh(s,t,d=.32,g=.22):x=tt(d);s.add(s.fx,t-d*.6,g*s.noise(d,500,3500)*np.sin(np.pi*x/d)**2)
    def pop(s,t,f=520,g=.25):x=tt(.13);s.add(s.fx,t,g*np.sin(2*np.pi*(f*x+f*2.4*x*x))*np.exp(-x*26))
    def step(s,t,g=.4):x=tt(.16);s.add(s.fx,t,g*(np.sin(2*np.pi*(70+60*np.exp(-x*50))*x)*np.exp(-x*30)+.35*s.noise(.16,700,2500)*np.exp(-x*60)))
    def spark(s,t,g=.08):
        for i,f in enumerate([1568,1976,2349,3136]):x=tt(.7);s.add(s.fx,t+i*.055,g*np.sin(2*np.pi*f*x)*np.exp(-x*7))
    def boom(s,t,g=.7,d=1.4):x=tt(d);s.add(s.fx,t,g*(np.sin(2*np.pi*(36*x+7*(1-np.exp(-x*9))))*np.exp(-x*2.8)+.3*s.noise(d,60,400)*np.exp(-x*4)))
    def clang(s,t,g=.25):x=tt(1.0);s.add(s.fx,t,g*sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*q) for f,a,q in[(1240,.5,6),(2130,.4,8),(3370,.3,10),(4710,.2,14)]))
    def crackle(s,t,g=.35,n=3):
        for i in range(n):x=tt(.07);s.add(s.fx,t+i*.085+s.R.random()*.03,g*s.noise(.07,900,6000)*np.exp(-x*60))
    def laugh(s,t,d,g=.07):   # crowd giggle made of short vowel bursts
        for _ in range(int(d*26)):
            a=t+s.R.random()*d;f=s.R.choice([260,310,370,440,520])*(1+s.R.random()*.12);x=tt(.11);s.add(s.fx,a,g*(np.sin(2*np.pi*f*x)+.6*np.sin(4*np.pi*f*x)+.5*np.sin(6*np.pi*f*x))*np.sin(np.pi*x/.11)**2)
    def rain(s,a,b,g=.07):x=tt(b-a);s.add(s.fx,a,g*s.noise(b-a,900,9000)*np.minimum(1,x/.3)*np.minimum(1,(x[-1]-x)/.4))
    def thunder(s,t,g=.5):x=tt(2.2);s.add(s.fx,t,g*s.noise(2.2,35,260)*np.exp(-x*1.7)*(1-np.exp(-x*30)))
    def roar(s,t,g=.4,d=1.5):x=tt(d);f=95+50*np.sin(np.pi*x/d);p=2*np.pi*np.cumsum(f)/SR;s.add(s.fx,t,g*(np.tanh(3*np.sin(p+2.5*np.sin(p*.5)))*.5+.6*s.noise(d,120,1400))*np.sin(np.pi*x/d)**.7)
    def pluck(s,t,f,g,d=.5,q=8):x=tt(d);s.add(s.m,t,g*(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)+.12*np.sin(6*np.pi*f*x))*np.exp(-x*q)*np.minimum(1,x/.004))
    def bed(s,a,b,bpm,ch,mel,g=.05):
        q=60/bpm/2;i=0;t=a
        while t<b-.05:
            c=ch[(i//8)%len(ch)]
            if i%4==0:s.pluck(t,c[0]/2,g*1.5,.5,6)
            if i%4==2:[s.pluck(t,f,g*.5,.3,12) for f in c]
            if mel[i%len(mel)]:s.pluck(t,mel[i%len(mel)],g*.8,.4,9)
            if i%2:x=tt(.04);s.add(s.m,t,g*.25*s.noise(.04,5000,12000)*np.exp(-x*90))
            i+=1;t+=q
    def pad(s,a,b,fs,g=.03):x=tt(b-a);s.add(s.m,a,g*sum(np.sin(2*np.pi*f*x+.8*np.sin(x*.9+f)) for f in fs)*np.minimum(1,x/.5)*np.minimum(1,(x[-1]-x)/.25))
    def piano(s,a,b,P,st=.3,g=.075):
        i=0;t=a
        while t<b:
            c=P[(i//4)%len(P)];s.pluck(t,c[i%4],g,1.6,2.6)
            if i%4==0:s.pluck(t,c[0]/2,g*1.2,2.2,1.8)
            i+=1;t+=st
    def drum(s,a,b,bpm,g=.4):
        q=60/bpm/2;i=0;t=a
        while t<b:
            x=tt(.25)
            if i%4==0:s.add(s.m,t,g*np.sin(2*np.pi*(55+70*np.exp(-x*40))*x)*np.exp(-x*12))
            elif i%2==0 or i%8 in(5,7):s.add(s.m,t,g*.3*s.noise(.25,900,6000)*np.exp(-x*26))
            i+=1;t+=q
    def bell(s,t,g=.4,d=2.6):x=tt(d);s.add(s.fx,t,g*sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*q) for f,a,q in[(392,.35,1.6),(784,.4,2),(941,.25,2.6),(1176,.25,3.4),(1570,.12,5)]))
    def tone(s,t,f0,f1,d,g=.2,vib=0):x=tt(d);f=f0+(f1-f0)*x/d+vib*np.sin(2*np.pi*7*x);s.add(s.fx,t,g*np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**.5)
    def hiss(s,t,d,g=.06,lo=2500,hi=9000):x=tt(d);s.add(s.fx,t,g*s.noise(d,lo,hi)*np.minimum(1,x/.1)*np.minimum(1,(x[-1]-x)/.15))
    def sob(s,t,g=.06):
        for j in range(3):s.tone(t+j*.2,430-j*30,330-j*30,.15,g,12)
    def heart(s,t,g=.4):
        for o in(0,.22):x=tt(.2);s.add(s.fx,t+o,g*np.sin(2*np.pi*(52+40*np.exp(-x*40))*x)*np.exp(-x*18))
    def finish(s):
        """Lowers the music under the voice, evens the loudness, writes out/NAME.wav"""
        w=int(.12*SR);e=np.convolve(np.abs(s.v),np.ones(w)/w,'same');n=int(s.T*SR);x=(s.v+s.m*(1-.45*np.clip(e/.06,0,1))*1.15+s.fx*.75)[:n];x=np.tanh(x*1.5)/1.25;f=int(.5*SR);x[-f:]*=np.linspace(1,0,f)
        os.makedirs('out',exist_ok=True);raw=f'out/{s.name}.raw.wav';sf.write(raw,x,SR)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af','loudnorm=I=-14:TP=-1.2:LRA=9','-ar','48000',f'out/{s.name}.wav'],check=True);os.remove(raw);print(f'out/{s.name}.wav',round(s.T,1),'s')
