"""Original AMC soundtrack synthesizer. Requires Python, numpy, scipy, ffmpeg.
No external sound samples or existing music. Render into assets/audio/."""
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
import subprocess,tempfile,wave
ROOT=Path(__file__).resolve().parents[1]/'assets/audio'
SR=32000
rng=np.random.default_rng(2711)
def filt(x, cutoff, typ='lowpass'):
 return sosfilt(butter(2,cutoff,fs=SR,btype=typ,output='sos'),x)
def hz(m): return 440*2**((m-69)/12)
def env(t,attack=.02,release=.5):
 return np.minimum(t/max(attack,.0001),1)*np.minimum((t[-1]-t)/max(release,.001),1)
def synth(t,m,kind):
 f=hz(m); phase=2*np.pi*f*t
 if kind=='pad':
  return (.53*np.sin(phase+.22*np.sin(2*np.pi*.21*t))+.21*np.sin(phase*1.004)+.15*np.sin(phase*.997)+.07*np.sin(phase*2)+.035*np.sin(phase*3)) * env(t,1.7,2.4)
 if kind=='bell':
  return (np.sin(phase)+.26*np.sin(phase*2.007)*np.exp(-t*1.8)+.13*np.sin(phase*3.01)*np.exp(-t*2.7))*env(t,.012,.25)*np.exp(-t*.85)
 if kind=='bass':
  return (.72*np.sin(phase)+.24*np.sin(2*phase)+.06*np.sin(3*phase))*env(t,.15,.28)
 if kind=='pulse':
  return (np.sin(phase)+.11*np.sin(phase*2.01))*env(t,.012,.16)*np.exp(-t*8)
 return np.zeros_like(t)
def mixnote(out, start, dur, pitch, kind, gain, pan=0):
 t=np.arange(round(dur*SR))/SR; sig=synth(t,pitch,kind)*gain
 idx=(np.arange(len(t))+round(start*SR))%len(out)
 out[idx,0]+=sig*np.sqrt((1-pan)/2);out[idx,1]+=sig*np.sqrt((1+pan)/2)
def render(path, out, peak=.66):
 path.parent.mkdir(parents=True,exist_ok=True)
 out=np.nan_to_num(out);out=out/max(np.max(np.abs(out)),1e-5)*peak
 with tempfile.NamedTemporaryFile(suffix='.wav') as f:
  with wave.open(f.name,'wb') as w:
   w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',f.name,'-codec:a','libmp3lame','-q:a','4',str(path)],check=True)
 print(path.name,round(len(out)/SR,2),'s',path.stat().st_size)
def theme(name,chords,melody,bpm,tense=0):
 beat=60/bpm;bar=beat*4;n=round(bar*len(chords)*SR);out=np.zeros((n,2))
 for j,ch in enumerate(chords):
  at=j*bar
  for i,m in enumerate(ch):
   mixnote(out,at-.65,bar+2,m,'pad',.075 if tense else .085,(-.7+i*.45))
  for k in range(4):
   mixnote(out,at+k*beat,beat*.96,ch[0]-12,'bass',.15 if tense else .12,-.02)
   if tense or k in [0,2]:mixnote(out,at+k*beat,.5,ch[0]-24,'pulse',.12 if tense else .06,0)
  for k,m in enumerate(melody[j%len(melody)]):
   if m is not None:mixnote(out,at+k*beat/2,2.4,m,'bell',.075 if tense else .10,(-1 if k%2 else 1)*.38)
 # circular echo & reverb, tail wraps around loop
 wet=out.copy()
 for delay,coef in [(0.16,.13),(.29,.13),(.48,.09),(.78,.07),(1.17,.05)]:
  wet+=np.roll(out[:,::-1],round(delay*SR),axis=0)*coef
 # subtle high-pass air, no clipping
 t=np.arange(n)/SR
 air=filt(rng.standard_normal(n),440)*.009
 air*=.45+.25*np.cos(2*np.pi*t/(n/SR))
 wet[:,0]+=air;wet[:,1]+=np.roll(air,101)
 render(ROOT/'bgm'/f'{name}.mp3',wet)
theme('last-wall',[[38,53,57,60],[34,53,57,62],[41,52,55,60],[36,51,55,58],[38,53,57,60],[34,53,57,62],[41,52,55,60],[36,53,57,60]],[[74,None,69,None,65,None,67,None],[72,None,None,69,None,65,None,None],[67,None,72,None,76,None,72,None],[70,None,67,None,None,65,None,None]],58)
theme('beneath-cardium',[[36,48,55,62],[32,48,51,58],[39,51,55,62],[34,50,53,60],[36,48,55,62],[32,48,51,58],[39,51,55,62],[34,50,53,60]],[[72,None,None,67,None,None,62,None],[70,None,67,None,None,None,63,None],[74,None,67,None,63,None,None,None],[72,None,None,65,None,None,62,None]],68)
theme('crimson-petal',[[38,50,53,57],[37,49,52,56],[34,46,53,58],[33,45,51,57],[38,50,53,57],[37,49,52,56],[34,46,53,58],[36,48,53,57]],[[81,None,77,76,None,73,None,77],[80,None,76,None,72,None,75,None],[77,None,70,None,74,None,65,None],[75,73,None,69,None,72,69,None]],82,1)
theme('after-the-wall',[[38,57,60,65],[34,57,62,65],[41,60,64,67],[36,55,60,64],[38,57,60,65],[34,57,62,65]],[[77,None,72,None,69,None,None,None],[74,None,None,81,None,77,None,None],[79,None,76,None,72,None,None,None],[76,None,72,None,67,None,None,None]],54)
# Environmental loops, each with a coherent texture
for i,(name,low,high,base) in enumerate([('terminal',90,450,55),('residential',220,1000,73),('production',75,310,42),('abyss',45,160,32),('processing',100,500,49)]):
 dur=12;n=dur*SR;t=np.arange(n)/SR;raw=rng.normal(size=n)
 a=filt(raw,high)-filt(raw,low);a=a/(np.std(a)+1e-6)
 tone=.35*np.sin(2*np.pi*base*t)+.12*np.sin(2*np.pi*base*2*t)
 # phase integer cycles for ripple; crossfade edges of noise for loop
 signal=.17*a*(.7+.3*np.cos(2*np.pi*t/6))+.48*tone
 fade=round(.22*SR);w=np.linspace(0,1,fade)
 signal[:fade]=signal[:fade]*w+signal[-fade:]*(1-w)
 stereo=np.stack([signal,np.roll(signal,67)],1)
 render(ROOT/'ambience'/f'{name}.mp3',stereo,.27)
def effect(name,notes,seconds,noise=0):
 out=np.zeros((int(seconds*SR),2));t=np.arange(len(out))/SR
 for start,dur,m,kind,gain,pan in notes:mixnote(out,start,min(dur,seconds-start-.001),m,kind,gain,pan)
 if noise:
  s=filt(rng.normal(size=len(t)),2600)*env(t,.01,.2)*np.exp(-t*5)*noise
  out[:,0]+=s;out[:,1]+=np.roll(s,11)
 render(ROOT/'sfx'/f'{name}.mp3',out,.48)
effect('boot',[(0,.7,42,'bass',.25,0),(.1,.65,62,'bell',.25,-.3),(.24,.65,69,'bell',.2,.3),(.48,.9,74,'bell',.22,0)],1.5,.05)
# V1.10 — approved BUS SWITCH #01 lowered by 11%. Re-encode actual PCM master.
def bus_touch(name):
 master=Path(__file__).resolve().parent/'touch-bus-switch.wav'
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(master),'-map_metadata','-1','-c:a','libmp3lame','-b:a','128k',str(ROOT/'sfx'/f'{name}.mp3')],check=True)

bus_touch('select')
bus_touch('transfer')
effect('unlock',[(0,.8,62,'bell',.2,-.4),(.2,.8,69,'bell',.24,.4),(.4,1.1,74,'bell',.28,0)],1.55,.02)
effect('alarm',[(0,.30,49,'bass',.32,-.35),(.37,.30,48,'bass',.32,.35),(.73,.30,49,'bass',.3,-.35)],1.15,.05)
effect('response',[(0,.45,74,'bell',.3,-.1),(.09,.55,77,'bell',.2,.2)],.75,.03)
