"""Sonido de los videos 3D: drones, silencios y detalles sintetizados, descritos en guion.json["sonido"].
Uso: python3 sonar.py guion.json  → mezcla.wav junto al guion.   Lista de efectos: python3 sonar.py lista"""
import sys,os,json,numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
SR=48000; r=np.random.default_rng(1895)
if sys.argv[1]=='lista': G={'fin':1,'sonido':{}}; DIR='.'; voz=np.zeros(SR); ESC=[]
else:
    G=json.load(open(sys.argv[1])); DIR=os.path.dirname(os.path.abspath(sys.argv[1]))
FIN=float(G['fin']); N=int(SR*FIN); T=np.arange(N)/SR; Q=G.get('sonido',{})
if sys.argv[1]!='lista':
    w=wave.open(DIR+'/narration.wav'); v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.; v=resample_poly(v,SR//100,w.getframerate()//100); voz=np.zeros(N); voz[:min(N,len(v))]=v[:N]
    for s in json.load(open(DIR+'/'+G.get('timeline','timeline.json')))['scenes']: # cada frase al mismo nivel
        i,j=int(s['start']*SR),int(min(FIN,s['start']+s['dur'])*SR); x=voz[i:j]; k=np.abs(x)>.02
        if k.any(): voz[i:j]*=np.clip(.185/np.sqrt((x[k]**2).mean()),.4,2.2)
    voz=np.where(np.abs(voz)>.6,np.sign(voz)*(.6+.35*np.tanh((np.abs(voz)-.6)/.35)),voz)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def hp(x,a,o=2): return sosfilt(butter(o,a,'high',fs=SR,output='sos'),x)
t_=lambda d: np.arange(int(d*SR))/SR
ru=lambda d: r.normal(0,1,int(d*SR))
nz=lambda x: x/(np.abs(x).max()+1e-9)
def sala(d=3.2,osc=3500,pre=.02,s=1):
    q=np.random.default_rng(s); n=int(d*SR); e=np.exp(-np.arange(n)/SR*6.9/d); I=[np.r_[np.zeros(int(pre*SR)),lp(q.normal(0,1,n)*e,osc)] for _ in range(2)]; return [i/np.sqrt((i**2).sum()) for i in I]
IRS=dict(gran=sala(4.2,2600,.03,1),cuarto=sala(.7,5200,.005,2),teatro=sala(2.8,3200,.045,3),seco=None)
M=np.zeros((2,N))
def pon(x,t,vol=1,pan=0,ir=None,hum=.5):
    i=int(t*SR); L=[x*np.cos((pan+1)*np.pi/4)*1.414,x*np.sin((pan+1)*np.pi/4)*1.414]
    if ir is not None: L=[np.pad(l,(0,len(h)-1))*(1-hum)+fftconvolve(x,h)*hum*1.0 for l,h in zip(L,ir)]
    for c in(0,1): x2=L[c][:max(0,N-i)]; M[c,i:i+len(x2)]+=x2*vol
def dron(f,sem,n=5,br=220):
    q=np.random.default_rng(sem); x=np.zeros(N)
    for k in range(n): fr=f*(1+q.normal(0,.0035))*np.exp(.0025*np.sin(2*np.pi*T*q.uniform(.03,.11)+q.uniform(0,6))); ph=np.cumsum(fr)/SR+q.uniform(); x+=2*(ph%1)-1
    return lp(lp(x/n,br),br*1.6)
def cuerda(f,d,sem,v0=0,v1=1,gl=0):
    q=np.random.default_rng(sem); t=t_(d); x=0
    for k in range(4): fr=f*(1+q.normal(0,.003))*2**(gl*(t/d)**2/12)*(1+.004*np.sin(2*np.pi*q.uniform(4.5,6.5)*t+q.uniform(0,6))); ph=np.cumsum(fr)/SR; x=x+2*(ph%1)-1
    return bp(x/4,260,2600)*np.linspace(v0,v1,len(t))**1.6*np.clip((d-t)/.02,0,1)*(.8+.2*lp(q.normal(0,1,len(t)),9)*20).clip(.3,1.5)
def coro(f,d,sem):
    q=np.random.default_rng(sem); t=t_(d); x=0
    for k in range(5): fr=f*(1+q.normal(0,.005))*(1+.006*np.sin(2*np.pi*q.uniform(4.4,5.8)*t+q.uniform(0,6))*np.clip(t/1.2,0,1)); ph=np.cumsum(fr)/SR+q.uniform(); x=x+2*(ph%1)-1
    x=x/5+.05*q.normal(0,1,len(t)); y=bp(x,480,720)*1.+bp(x,950,1250)*.55+bp(x,2400,2900)*.16+lp(x,300)*.25; return y*np.sin(np.pi*np.clip(t/d,0,1))**.8
def latido(v=1):
    a=lambda f0,d: np.sin(2*np.pi*np.cumsum(f0*np.exp(-t_(d)*9)+38)/SR)*np.exp(-t_(d)*13); x=np.zeros(int(.62*SR)); p=a(46,.4); x[:len(p)]+=p; q=a(34,.35)*.7; i=int(.23*SR); x[i:i+len(q)]+=q; return lp(x,190)*v
def golpe(f=38,d=2.4,v=1): t=t_(d); return (np.sin(2*np.pi*np.cumsum(f*(1+1.2*np.exp(-t*22)))/SR)*np.exp(-t*2.2)+lp(ru(d),150)*8*np.exp(-t*9)*.4)*v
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
def cristal(f,d=3.5): t=t_(d); return sum(np.sin(2*np.pi*f*k*t+.6*np.sin(2*np.pi*.8*t))*g*np.exp(-t*e) for k,g,e in((1,1,.9),(2.76,.4,1.6),(5.4,.18,2.6)))*np.clip(t/.5,0,1)
_s=[0]
def sem(): _s[0]+=1; return _s[0]
def acorde(fn,fs,d,**k): y=[fn(f,d,sem()+60,**k) for f in fs]; n=min(map(len,y)); return nz(sum(q[:n] for q in y))
def zumbido(d=2): t=t_(d); return nz(sum(np.sin(2*np.pi*f*t)*g for f,g in((120,.6),(240,.5),(360,.22),(720,.12),(1080,.07))))*np.clip(t/.05,0,1)*np.clip((d-t)/.05,0,1)
def chispa(d=.02): n=int(.0105*SR); return nz(hp(np.r_[1.,r.normal(0,1,n)*np.exp(-np.arange(n)/70)],1800))
def susurro(d=2.3): t=t_(d); s=ru(d); return nz(sum(bp(s,f*.9,f*1.1)*(.5+.5*np.sin(2*np.pi*q*t+p))**2*g for f,q,p,g in((700,3.1,0,1),(1900,3.7,1,.9),(4200,2.9,2,.7))))*np.sin(np.pi*t/d)
def agua(d=5): return nz(bp(ru(d),250,1100)*(.5+.5*np.sin(2*np.pi*.42*t_(d)))**3)
def reloj(d=3): x=np.zeros(int(d*SR)); c=nz(bp(np.r_[1.,np.zeros(1800)],1800,4200)); [x.__setitem__(slice(i,i+len(c)),x[i:i+len(c)]+c) for i in range(0,len(x)-len(c),SR//2)]; return x
def pasos(d=3): x=np.zeros(int(d*SR)); c=nz(bp(np.r_[1.,np.zeros(5000)],90,420)+.3*bp(r.normal(0,1,5001)*np.exp(-np.arange(5001)/600),600,2500)); [x.__setitem__(slice(i,i+len(c)),x[i:i+len(c)]+c*r.uniform(.6,1)) for i in range(0,len(x)-len(c),int(.72*SR))]; return x
# nombre: (función con duración opcional, volumen sugerido, sala)
EF=dict(latido=(lambda d=0:latido(),.45,'seco'),golpe=(lambda d=2.4:golpe(34,d),.35,'gran'),crujido=(lambda d=.8:crujido(d,300,sem()),.09,'gran'),papel=(lambda d=.6:papel(d,sem()),.12,'cuarto'),pluma=(lambda d=1.5:pluma(d,9,sem()),.09,'cuarto'),gota=(lambda d=.6:gota(420,d),.22,'gran'),gota_grave=(lambda d=1.1:gota(180,d),.30,'gran'),respiro=(lambda d=1.1:np.r_[soplo(d,180,700,.45),soplo(d,120,480,.4)],.11,'teatro'),soplo=(lambda d=.35:soplo(d,400,3800,.12),.22,'cuarto'),tela=(lambda d=1.0:soplo(d,250,2600,.85),.18,'teatro'),viento=(lambda d=4:viento(d,420,sem()),.07,'gran'),cristal=(lambda d=3.5:cristal(538,d),.04,'gran'),zumbido=(zumbido,.05,'teatro'),chispa=(chispa,.06,'teatro'),susurro=(susurro,.025,'cuarto'),agua=(agua,.025,'seco'),reloj=(reloj,.03,'cuarto'),pasos=(pasos,.10,'teatro'),coro=(lambda d=5:acorde(coro,(110,130.8,138.6,164.8,207.7,220),d),.30,'gran'),cuerdas_suben=(lambda d=3:acorde(cuerda,(233.1,246.9,261.6,277.2,349.2,370),d,v0=.05,v1=1,gl=1),.22,'gran'),cuerdas_lejos=(lambda d=5:acorde(cuerda,(116.5,123.5,185.),d,v0=.2,v1=.8,gl=.5),.09,'gran'))
if sys.argv[1]=='lista': print(', '.join(EF)); sys.exit()
I=np.interp(T,[a for a,_ in Q.get('cama',[[0,.6]])],[b for _,b in Q.get('cama',[[0,.6]])])
for c,(a,b) in enumerate(((11,12),(13,14))): M[c]+=.235*I*(dron(36.7,a,5,170)+.75*dron(55.0,b,5,240)+.5*np.sin(2*np.pi*31*T))
for e in Q.get('efectos',[]): # [nombre, segundo, volumen× (1), paneo (0), duración]
    n,t=e[0],e[1]; fn,vo,ir=EF[n]; y=fn(e[4]) if len(e)>4 else fn(); pon(y,t,vo*(e[2] if len(e)>2 else 1)*.78,e[3] if len(e)>3 else 0,IRS[ir],.5)
for a,b in Q.get('silencios',[]): M*=np.interp(T,[a-.05,a,b,b+.05],[1,0,0,1])
e=np.interp(T,[a for a,_ in Q.get('eco_voz',[[0,.18]])],[b for _,b in Q.get('eco_voz',[[0,.18]])]); v=hp(voz,70); v=v+.18*lp(v,170); V=np.array([v+fftconvolve(v*e,h)[:N]*.8 for h in sala(2.2,2800,.03,7)]); m=V+M/(1+lp(np.abs(voz),6)*9); p=np.abs(m).max()
w=wave.open(DIR+'/mezcla.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m/max(1,p*1.02),-1,1)*32767).astype('<i2').T.reshape(-1).tobytes()); w.close(); db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-7); k=lp(np.abs(voz),6)>.03; print('voz %.0f dB · fondo con voz %.0f dB (debe haber 8 dB o más)'%(db(V[:,k]),db(M[:,k]/(1+lp(np.abs(voz),6)[k]*9))))
