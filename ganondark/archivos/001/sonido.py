"""Banda sonora original: drones, silencios y detalles cercanos. Todo sintetizado."""
import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
SR=48000; FIN=60.9; N=int(SR*FIN); r=np.random.default_rng(1895); T=np.arange(N)/SR
w=wave.open('/root/rey/v/narration.wav'); v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.; v=resample_poly(v,SR//100,w.getframerate()//100); voz=np.zeros(N); voz[:min(N,len(v))]=v[:N]
import json
for s in json.load(open('/root/rey/v/timeline.json'))['scenes']: # cada frase al mismo nivel percibido
    i,j=int(s['start']*SR),int(min(FIN,s['start']+s['dur'])*SR); x=voz[i:j]; k=np.abs(x)>.02; q=np.sqrt((x[k]**2).mean()); g=np.clip(.185/q,.4,2.2)*(.80 if 'leas' in s['say'] else 1); print(s['say'][:24],'%.3f pico %.2f g %.2f'%(q,abs(x).max(),g)); voz[i:j]*=g
voz=np.where(np.abs(voz)>.6,np.sign(voz)*(.6+.35*np.tanh((np.abs(voz)-.6)/.35)),voz)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def hp(x,a,o=2): return sosfilt(butter(o,a,'high',fs=SR,output='sos'),x)
t_=lambda d: np.arange(int(d*SR))/SR
ru=lambda d: r.normal(0,1,int(d*SR))
cur=lambda *p: np.interp(T,[a for a,_ in p],[b for _,b in p])
def sala(d=3.2,osc=3500,pre=.02,s=1):
    q=np.random.default_rng(s); n=int(d*SR); e=np.exp(-np.arange(n)/SR*6.9/d); I=[np.r_[np.zeros(int(pre*SR)),lp(q.normal(0,1,n)*e,osc)] for _ in range(2)]; return [i/np.sqrt((i**2).sum()) for i in I]
HALL,CUARTO,TEATRO=sala(4.2,2600,.03,1),sala(.7,5200,.005,2),sala(2.8,3200,.045,3)
M=np.zeros((2,N))
def pon(x,t,vol=1,pan=0,ir=None,hum=.5):
    i=int(t*SR); L=[x*np.cos((pan+1)*np.pi/4)*1.414,x*np.sin((pan+1)*np.pi/4)*1.414]
    if ir is not None: L=[np.pad(l,(0,len(h)-1))*(1-hum)+fftconvolve(x,h)*hum*1.0 for l,h in zip(L,ir)]
    for c in(0,1): x2=L[c][:max(0,N-i)]; M[c,i:i+len(x2)]+=x2*vol
nz=lambda x: x/(np.abs(x).max()+1e-9)
# ---- cama grave
def dron(f,sem,n=5,br=220):
    q=np.random.default_rng(sem); x=np.zeros(N)
    for k in range(n): fr=f*(1+q.normal(0,.0035))*np.exp(.0025*np.sin(2*np.pi*T*q.uniform(.03,.11)+q.uniform(0,6))); ph=np.cumsum(fr)/SR+q.uniform(); x+=2*(ph%1)-1
    return lp(lp(x/n,br),br*1.6)
I=cur((0,.55),(1.9,.75),(2.2,.55),(5.3,.6),(5.48,.12),(8.7,.18),(8.9,.5),(12.1,.6),(12.4,.35),(15.6,.75),(15.8,.0),(16.6,.0),(17.2,.45),(21,.65),(24,.75),(24.3,.5),(30.5,.8),(30.72,.0),(32.2,.0),(33.4,.95),(35.3,1.),(36.2,.45),(38,.5),(39.2,.0),(40.25,.0),(40.4,.9),(41.1,.8),(43.8,.95),(45.4,1.2),(46.93,1.45),(46.96,0),(47.6,0),(48.2,.55),(51.9,.95),(52.0,.0),(54.5,.05),(54.9,.5),(56.38,.9),(56.5,.0),(57.0,.28),(60.2,.45),(60.5,0),(61,0))
for c,(a,b) in enumerate(((11,12),(13,14))): M[c]+=.30*I*(dron(36.7,a,5,170)+.75*dron(55.0,b,5,240))
sub=np.sin(2*np.pi*31*T)*(.5+.5*np.sin(2*np.pi*.17*T)); M+=.16*I*sub
# ---- cuerdas disonantes, muy lejos, que suben
def cuerda(f,d,sem,v0=0,v1=1,gl=0):
    q=np.random.default_rng(sem); t=t_(d); x=0
    for k in range(4): fr=f*(1+q.normal(0,.003))*2**(gl*(t/d)**2/12)*(1+.004*np.sin(2*np.pi*q.uniform(4.5,6.5)*t+q.uniform(0,6))); ph=np.cumsum(fr)/SR; x=x+2*(ph%1)-1
    return bp(x/4,260,2600)*np.linspace(v0,v1,len(t))**1.6*np.clip((d-t)/.02,0,1)*(.8+.2*lp(q.normal(0,1,len(t)),9)*20).clip(.3,1.5)
for k,f in enumerate((233.1,246.9,261.6,277.2,349.2,370.0)): pon(cuerda(f,3.1,k+60,.05,1,gl=(1.2 if k%2 else -.8)),43.86,.085,(-.8+k*.32),HALL,.6)
for k,f in enumerate((116.5,123.5,185.)): pon(cuerda(f,5.2,k+80,.2,.8,.6),35.9-5.2+.0,.05,(-.5+k*.5),HALL,.75)
for k,f in enumerate((466.2,493.9,698.5)): pon(cuerda(f,4.2,k+90,.0,1,gl=2),47.8,.030,(-.6+k*.6),HALL,.7)
for k,f in enumerate((311.1,329.6)): pon(cuerda(f,1.5,k+95,.1,1,gl=-1),14.25,.05,(-.4+k*.8),HALL,.7)
# ---- coro sin palabras para Carcosa
def coro(f,d,sem):
    q=np.random.default_rng(sem); t=t_(d); x=0
    for k in range(5): fr=f*(1+q.normal(0,.005))*(1+.006*np.sin(2*np.pi*q.uniform(4.4,5.8)*t+q.uniform(0,6))*np.clip(t/1.2,0,1)); ph=np.cumsum(fr)/SR+q.uniform(); x=x+2*(ph%1)-1
    x=x/5+.05*q.normal(0,1,len(t)); y=bp(x,480,720)*1.+bp(x,950,1250)*.55+bp(x,2400,2900)*.16+lp(x,300)*.25; return y*np.sin(np.pi*np.clip(t/d,0,1))**.8
for k,f in enumerate((110,130.8,138.6,164.8,207.7,220)): pon(coro(f,5.2,k+120),32.5,.19,(-.75+k*.3),HALL,.8)
for k,f in enumerate((98,103.8,146.8)): pon(coro(f,4.2,k+140),36.8 if k else 36.6,.07,(-.5+k*.5),HALL,.9)
for k,f in enumerate((110,116.5)): pon(coro(f,2.2,k+160),58.4,.05,(-.5+k),HALL,.9)
# ---- latido
def latido(v=1):
    a=lambda f0,d: np.sin(2*np.pi*np.cumsum(f0*np.exp(-t_(d)*9)+38)/SR)*np.exp(-t_(d)*13); x=np.zeros(int(.62*SR)); p=a(46,.4); x[:len(p)]+=p; q=a(34,.35)*.7; i=int(.23*SR); x[i:i+len(q)]+=q; return lp(x,190)*v
for q,vv in((.06,.95),(1.05,.85),(1.62,.6),(52.15,.30),(53.2,.0),(56.95,.55),(58.0,.50),(59.05,.42),(60.0,.30)): pon(latido(),q,vv*.50)
def golpe(f=38,d=2.4,v=1): t=t_(d); return (np.sin(2*np.pi*np.cumsum(f*(1+1.2*np.exp(-t*22)))/SR)*np.exp(-t*2.2)+lp(ru(d),150)*8*np.exp(-t*9)*.4)*v
pon(golpe(36,2.6),.02,.26,0,HALL,.3); pon(golpe(30,3),32.4,.5,0,HALL,.35); pon(golpe(32,2.4),18.0,.28,0,HALL,.4)
# ---- detalles
def crujido(d=.8,f=420,sem=1):
    q=np.random.default_rng(sem); n=int(d*SR); x=np.zeros(n); p=0
    while p<n-200: x[p]+=q.uniform(.3,1)*np.sin(np.pi*p/n); p+=int(SR/(q.uniform(26,70)*(1+1.2*p/n)))
    return nz(sum(bp(x,f*k*.92,f*k*1.08)*g for k,g in((1,1),(1.9,.7),(3.1,.45),(4.7,.25))))
def papel(d=.6,sem=1): q=np.random.default_rng(sem); t=t_(d); e=np.sin(np.pi*t/d)**1.4*(.35+np.abs(lp(q.normal(0,1,len(t)),28))*9); return nz(bp(q.normal(0,1,len(t)),1600,9000)*e)
def pluma(d,vel=8,sem=1):
    q=np.random.default_rng(sem); t=t_(d); vv=vel if np.isscalar(vel) else np.interp(t,np.linspace(0,d,len(vel)),vel); ph=np.cumsum(vv)/SR; e=np.abs(np.sin(np.pi*ph))**.6*(.5+.5*(np.sin(ph*.9+1)>-.75)); return nz(bp(q.normal(0,1,len(t)),2200,7800)*e*(1+.8*np.sin(2*np.pi*190*t))+.3*bp(q.normal(0,1,len(t)),500,1100)*e)
def gota(f=900,d=.5): t=t_(d); return np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-((t-.03)/.02)**2)+.35*t/d))/SR)*np.exp(-t*17)*np.clip(t/.004,0,1)
def soplo(d,a=300,b=1500,sub=.5): t=t_(d); e=np.where(t<d*sub,np.sin(np.pi*t/(2*d*sub))**2,np.cos(np.pi*(t-d*sub)/(2*d*(1-sub)))**2); return nz(bp(ru(d),a,b))*e
def viento(d,f=420,sem=3): q=np.random.default_rng(sem); t=t_(d); n=q.normal(0,1,len(t)); m=.5+.5*np.sin(2*np.pi*.23*t+1)*np.sin(2*np.pi*.11*t); return nz(bp(n,f*.6,f*1.2)*(.4+m)+.5*bp(n,f*1.5,f*2.4)*m**2)*np.sin(np.pi*t/d)**.5
pon(viento(3.4,300),2.1,.05,.2,HALL,.5); pon(crujido(.9,330,2),3.0,.085,-.5,HALL,.5); pon(crujido(.6,260,9),4.62,.10,.45,HALL,.6)
pon(soplo(.3,2000,7000,.2),4.5,.03,-.3,CUARTO,.3) # la lámpara parpadea
pon(np.tanh(bp(ru(3.3),55,62)*30)*.5,5.48,.010,.5); pon(crujido(.35,600,4),7.35,.05,.1,CUARTO,.4); [pon(nz(bp(np.r_[1.,np.zeros(1800)],1800,4200)),5.75+k*.5,.020,.7,CUARTO,.4) for k in range(6)] # cuarto: un reloj
pon(papel(.75,5),8.95,.15,.25,CUARTO,.25); pon(papel(.5,6),10.9,.11,-.1,CUARTO,.25); pon(crujido(.5,700,12),9.2,.035,.3,CUARTO,.3)
for q,s in((12.7,1),(15.0,1.35)): pon(soplo(1.1,180,700,.45),q,.11*s,-.15,TEATRO,.6); pon(soplo(1.15,120,480,.4),q+1.15,.12*s,.15,TEATRO,.6) # el telón respira
pon(crujido(.8,180,21),14.7,.09,.6,TEATRO,.6); pon(crujido(.5,210,22),12.9,.05,-.7,TEATRO,.6)
pon(gota(520,.4),16.62,.16,.1,CUARTO,.35); pon(soplo(1.2,2500,8000,.6),16.9,.028,0,CUARTO,.3); pon(gota(380,.5),17.95,.18,-.1,CUARTO,.35); [pon(nz(bp(np.r_[r.uniform(.4,1),np.zeros(900)],1500,6000)),16.9+r.uniform(0,1.9),r.uniform(.01,.035),r.uniform(-.4,.4),CUARTO,.3) for _ in range(26)]
# pasillo: zumbido de tubos que coincide con los parpadeos de la imagen
t=t_(2.05); tt=t+18.99; on=1-.7*((np.sin(tt*41)>.55)&(tt>19.35)&(tt<19.62))-.85*((tt>20.28)&(tt<20.36))-.6*((tt>20.46)&(tt<20.5)); z=sum(np.sin(2*np.pi*f*t)*g for f,g in((120,.6),(240,.5),(360,.22),(720,.12),(1080,.07)))+.10*bp(ru(2.05)[:len(t)],3000,9000); pon(z*on*np.clip(t/.05,0,1)*np.clip((2.05-t)/.03,0,1),18.99,.055,-.1,TEATRO,.15)
for q in(19.36,19.5,19.62,20.28,20.36,20.46): pon(nz(hp(np.r_[1.,r.normal(0,1,500)*np.exp(-np.arange(500)/70)],1800)),q,.06,r.uniform(-.4,.4),TEATRO,.35)
pon(gota(760,.4),20.0,.06,-.6,TEATRO,.6)
pon(pluma(1.5,7,31),22.2,.085,.15,CUARTO,.15); pon(soplo(.9,300,1200),21.1,.03,0,CUARTO,.2)
pon(papel(.5,41),24.4,.09,-.3,CUARTO,.3)
def cristal(f,d=3.5): t=t_(d); return sum(np.sin(2*np.pi*f*k*t+.6*np.sin(2*np.pi*.8*t))*g*np.exp(-t*e) for k,g,e in((1,1,.9),(2.76,.4,1.6),(5.4,.18,2.6)))*np.clip(t/.5,0,1)
pon(cristal(523.3),27.7,.035,-.3,HALL,.6); pon(cristal(554.4),27.9,.030,.3,HALL,.6)
pon(soplo(.35,400,3800,.12),30.70,.26,-.45,CUARTO,.3); pon(golpe(28,1.6),31.12,.30,0,HALL,.3) # la vela se apaga
pon(viento(4.4,520,5),32.2,.085,-.4,HALL,.5); pon(viento(4.,380,6),33,.07,.5,HALL,.5)
ag=lambda d,s: nz(bp(np.random.default_rng(s).normal(0,1,int(d*SR)),250,1100)*(.5+.5*np.sin(2*np.pi*.42*t_(d)+s))**3); pon(ag(5.8,1),35.4,.022,-.4); pon(ag(5.8,4),35.4,.020,.4)
pon(gota(330,.8),36.12,.30,.05,HALL,.65); pon(gota(215,.9),36.2,.16,-.2,HALL,.7); pon(gota(170,1.1),40.25,.30,0,HALL,.6); pon(golpe(27,2.2),40.27,.36,0,HALL,.4); pon(soplo(.9,150,900,.3),40.3,.07,0,HALL,.6)
for k in range(17): q=42.55+abs(r.normal(0,.38)); m=nz(sum(bp(np.r_[1.,np.zeros(3500)],f,f*1.12) for f in(r.uniform(420,620),r.uniform(950,1300)))); pon(m,q,r.uniform(.02,.075),r.uniform(-.9,.9),TEATRO,.65) # máscaras contra la madera de las butacas
for k in range(7): pon(papel(.5,200+k)*.6+soplo(.5,500,2500)*.5,42.1+k*.16,.022,r.uniform(-.8,.8),TEATRO,.7)
pon(crujido(1.2,140,51),44.95,.14,.0,TEATRO,.55); pon(soplo(1.5,90,420,.5),46.3-.9,.10,0,TEATRO,.5)
pon(pluma(4.75,[5,6,8,12,19,27],61),47.3,.105,.2,CUARTO,.15); pon(pluma(3.2,[7,11,17,25],62),48.8,.065,-.4,CUARTO,.2); pon(pluma(1.9,[12,22,30],63),50.1,.06,.6,CUARTO,.2); [pon(papel(.4,70+k),47.6+k*1.3,.045,-.2,CUARTO,.2) for k in range(3)]
pon(nz(bp(ru(8.0),60,400)),52.2,.006,0); [pon(nz(hp(np.r_[1.,r.normal(0,1,300)*np.exp(-np.arange(300)/40)],2500)),q,.05,.0,TEATRO,.4) for q in(54.62,54.70,54.80)]; pon(np.sin(2*np.pi*158*t_(.25))*np.sign(np.sin(2*np.pi*27*t_(.25))),54.62,.05,0,TEATRO,.35)
pon(soplo(1.0,110,600,.5),54.75,.10,.0,TEATRO,.5); pon(soplo(1.0,250,2600,.85),55.45,.20,-.5,TEATRO,.35); pon(soplo(1.0,250,2600,.85),55.45,.20,.5,TEATRO,.35); pon(golpe(33,2.6),56.36,.46,0,TEATRO,.35); pon(papel(.5,99),56.35,.07,0,TEATRO,.5)
# susurro sin palabras, casi inaudible, bajo el último texto
t=t_(2.3); s=ru(2.3); su=sum(bp(s,f*.9,f*1.1)*(.5+.5*np.sin(2*np.pi*q*t+p))**2*g for f,q,p,g in((700,3.1,0,1),(1900,3.7,1,.9),(4200,2.9,2,.7))); pon(nz(su)*np.sin(np.pi*t/2.3),58.4,.020,-.75,CUARTO,.2); pon(nz(su[::-1])*np.sin(np.pi*t/2.3),58.5,.018,.75,CUARTO,.2)
# silencios absolutos
M*=.78
M*=cur((0,1),(15.74,1),(15.80,.0),(16.50,.0),(16.6,1),(31.95,1),(32.15,.25),(32.3,1),(39.15,1),(39.4,.10),(40.2,.06),(40.24,1),(46.94,1),(46.97,.0),(47.28,.0),(47.32,1),(51.98,1),(52.02,.35),(52.2,1),(60.55,1),(60.85,0),(61,0))
# ---- voz: cercana, con aire de sala; más seca al final
v=hp(voz,70); v=v+.18*lp(v,170); e=cur((0,.12),(2,.16),(12.3,.16),(12.5,.30),(16,.30),(16.3,.10),(24,.12),(32.6,.40),(35,.40),(35.5,.30),(41.4,.34),(47,.34),(47.2,.10),(52,.10),(52.3,.0),(61,.0)); V=[v*1.0+fftconvolve(v*e,h)[:N]*.8 for h in(sala(2.2,2800,.03,7))]
a,b=int(45.3*SR),int(46.7*SR); x=voz[a:b]; n=len(x); g=1024; o=np.zeros(n+g) # doble grave, casi imperceptible, en «No llevo máscara»
for k in range(0,n-g,g//4): s=x[k//1:k+g]; idx=np.arange(g)*.5+g*.25; o[k:k+g]+=np.interp(idx,np.arange(g),s)*np.hanning(g)*.5
o=lp(o[:n],1600); o*=.30*np.sqrt((x**2).mean())/(np.sqrt((o**2).mean())+1e-9); V[0][a:b]+=o; V[1][a+300:b]+=o[:n-300]
# la música cede un poco bajo la voz
en=lp(np.abs(voz),6); du=1/(1+en*9); V=np.array(V); mez=V*1.0+M*du
wv=wave.open('/root/rey/mezcla.wav','wb'); wv.setnchannels(2); wv.setsampwidth(3); wv.setframerate(SR); p=np.abs(mez).max(); print('pico',p,np.abs(mez).argmax()%N/SR,np.abs(V).max(),np.abs(V).argmax()%N/SR,np.abs(M*du).max(),np.abs(M*du).argmax()%N/SR); q=(np.clip(mez/max(1,p*1.02),-1,1)*8388607).astype(np.int32).T.reshape(-1); by=q.astype('<i4').view(np.uint8).reshape(-1,4)[:,:3].tobytes(); wv.writeframes(by); wv.close()
F=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-7)
for k in range(0,61,2): i=slice(k*SR,(k+2)*SR); print(k,'voz %.0f fondo %.0f'%(F(V[:,i]),F((M*du)[:,i])),end=' | ')
