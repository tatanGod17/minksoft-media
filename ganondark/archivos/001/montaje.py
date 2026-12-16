"""Montaje de «El libro que jamás debiste leer»: cámara con profundidad, luz viva, gradación de cine, textos y subtítulos.
python3 montaje.py t0 t1 salida.mp4   |   python3 montaje.py fotos t,t,… hoja.jpg"""
import sys,json,math,subprocess,os,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); B='/root/rey/b/'; O='/root/rey/out/'; W,H,FPS=1080,1920,30; FIN=60.9
TL=json.load(open('/root/rey/v/timeline.json')); CAPS=[(c['t'],c['d'],c['text']) for s in TL['scenes'] for c in s['caps']]
CAPS=[(47.36,1.30,t) if t.startswith('¿El segundo') else (a,d,t) for a,d,t in CAPS if t!='No leas esto.']
sm=lambda x:(lambda q:q*q*(3-2*q))(min(1,max(0,x))); rp=lambda t,a,b:sm((t-a)/(b-a)); lin=lambda t,a,b:min(1,max(0,(t-a)/(b-a)))
def ruido1(t,s=0): return sum(math.sin(t*f+s*p)*a for f,p,a in((7.3,1.1,.5),(13.7,2.3,.3),(23.1,3.7,.2)))
_C={}
def carga(n,q=np.float32):
    if n not in _C:
        a=np.load(O+n+'.npy').astype(np.float32); _C[n]=cv2.resize(a,(1188,2112),interpolation=cv2.INTER_CUBIC if a.shape[0]<2112 else cv2.INTER_AREA).clip(0,None)
    return _C[n]
def disp(n):
    k='d_'+n
    if k not in _C:
        z=carga(n+'_z')[:,:,0]; z=np.where(z<.005,1e4,z); d=1/z; hi=np.percentile(d,99.5); lo=np.percentile(d,1); d=np.clip((d-lo)/(hi-lo+1e-9),0,1); d=cv2.dilate(d.astype(np.float32),np.ones((9,9))); _C[k]=cv2.GaussianBlur(d,(0,0),7)
    return _C[k]
Yo,Xo=np.mgrid[0:H,0:W].astype(np.float32)
def camara(d,zoom=1,cx=.5,cy=.5,dx=0,dy=0,px=0,py=0,pz=0,giro=0):
    """mapa de muestreo en la imagen 1188x2112. cx,cy: hacia dónde va el zoom; px,py,pz: paralaje según profundidad"""
    s=1188/1080/1.06; e=s/zoom; ax=cx*1188; ay=cy*2112; mx=1188/2+(ax-1188/2)*(1-1/zoom)+dx; my=2112/2+(ay-2112/2)*(1-1/zoom)+dy; u=Xo-W/2; v=Yo-H/2
    if giro: g=math.radians(giro); u,v=u*math.cos(g)-v*math.sin(g),u*math.sin(g)+v*math.cos(g)
    X=mx+u*e; Y=my+v*e
    if d is not None and (px or py or pz):
        q=cv2.remap(d,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); X=X-q*(px+pz*(Xo-W/2)/W); Y=Y-q*(py+pz*(Yo-H/2)/W)
    return X,Y
def toma(im,m): return cv2.remap(im,m[0],m[1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def proy(n2d): return n2d
def elipse(cx,cy,rx,ry,p=2): return np.exp(-(np.abs((Xo/W-cx)/rx)**p+np.abs((Yo/H-cy)/ry)**p))[:,:,None]
def ruidoT(sem,esc):
    k=('n',sem,esc)
    if k not in _C:
        r=np.random.default_rng(sem); a=np.zeros((1024,2048),np.float32)
        for i in range(1,8): g=r.normal(size=(2**i*esc//2+1,2**i*esc+1)).astype(np.float32); g[:,-1]=g[:,0]; a+=cv2.resize(g,(2048,1024),interpolation=cv2.INTER_CUBIC)*.58**i
        _C[k]=(a-a.min())/(a.max()-a.min())
    return _C[k]
def bruma(t,sem=1,vel=26,esc=2):
    a=ruidoT(sem,esc); X=((Xo*.9+t*vel)%2047).astype(np.float32); Y=(Yo*.5+30+20*np.sin(t*.2)).astype(np.float32); return cv2.remap(a,X,Y,cv2.INTER_LINEAR)[:,:,None]
def polvo(im,t,n=70,sem=3,col=(1,.8,.5),f=.5,vel=14):
    r=np.random.default_rng(sem); P=r.random((n,6)); c=np.zeros((H//2,W//2),np.float32)
    for a,b,s,q,v,g in P:
        x=(a*W+math.sin(t*(.3+q)+q*9)*40+t*vel*(v-.5))%W; y=(b*H-t*vel*(.4+v))%H; R=1+3.6*s**3; l=(.4+.6*math.sin(t*1.3+g*9))*(1 if s<.8 else .45); cv2.circle(c,(int(x*8),int(y*8)),int(R*8),max(0,l),-1,cv2.LINE_AA,4)
    c=cv2.resize(cv2.GaussianBlur(c,(0,0),1.1),(W,H)); lum=cv2.resize(cv2.GaussianBlur(cv2.resize(im.mean(2),(135,240)),(0,0),6),(W,H)); return im+(c*(lum*1.2+.004)*f)[:,:,None]*np.array(col,np.float32)
# ---------- gradación
GR=None
def grano(i):
    global GR
    if GR is None: r=np.random.default_rng(1); GR=[cv2.GaussianBlur(r.normal(0,1,(H+64,W+64)).astype(np.float32),(0,0),.75) for _ in range(7)]
    a=GR[i%7]; x,y=(i*37)%64,(i*53)%64; a=a[y:y+H,x:x+W]; return a if i%2 else a[:,::-1]
VI=(1-.80*np.clip(np.hypot((Xo/W-.5)*1.02,(Yo/H-.47)*.98)/.74,0,1)**2.6)[:,:,None]
def grada(a,i,ev=0,tinte=(1,1,1),som=(.010,.011,.016),sat=1.,blo=.55,vin=1.,con=1.06):
    a=a*(2.**ev)*np.array(tinte,np.float32); p=cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA); l=np.clip(p-.75,0,6); g=cv2.GaussianBlur(l,(0,0),5)*.6+cv2.GaussianBlur(l,(0,0),22)*.8+cv2.GaussianBlur(p,(0,0),30)*.05; a=a+cv2.resize(g,(W,H))*np.array((1.,.76,.48),np.float32)*blo
    a=a*(VI*vin+(1-vin)); x=a*.92; a=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); a=np.clip(a,0,1); m=a.mean(2,keepdims=True); a=m+(a-m)*sat; a=np.clip(a,0,1)**(1/2.2*con); a=a+np.array(som,np.float32)*(1-a)*1.4; g=grano(i)[:,:,None]; a=a+g*(.020+.020*(1-np.abs(2*m-1)))
    return a
# ---------- textos
F=lambda n,s: ImageFont.truetype(B+n,s)
def capa(fn,blur=0):
    im=Image.new('L',(W,H),0); fn(ImageDraw.Draw(im)); a=np.asarray(im).astype(np.float32)/255; return cv2.GaussianBlur(a,(0,0),blur) if blur else a
def espaciado(d,xy,tx,f,sp,ancla='c'):
    w=sum(d.textlength(c,font=f)+sp for c in tx)-sp; x=xy[0]-w/2 if ancla=='c' else xy[0]
    for c in tx: d.text((x,xy[1]),c,font=f,fill=255,anchor='lm'); x+=d.textlength(c,font=f)+sp
HUESO=np.array((229,222,208),np.float32)/255; ORO=np.array((198,164,92),np.float32)/255; AMAR=np.array((214,160,44),np.float32)/255
def pega(a,m,col,al,y0=0,y1=H): a[y0:y1]=a[y0:y1]*(1-m[y0:y1,:,None]*al)+col*m[y0:y1,:,None]*al; return a

def _fijos():
    g=Image.open(B+'sigilo.png').convert('RGBA').resize((40,40)); s=np.zeros((H,W),np.float32); s[196:236,62:102]=np.asarray(g)[:,:,3]/255*(np.asarray(g)[:,:,0]/183.).clip(0,1); _C['sig']=s; f=F('cinzel-900.ttf',30); m=capa(lambda d:espaciado(d,(118,216),'GANONDARK',f,9,'l')); _C['mar']=m
def marca(a,al=1):
    if 'mar' not in _C: _fijos()
    so=_C.setdefault('mars',cv2.GaussianBlur(_C['mar'],(0,0),9)); a[180:250]*=1-.55*al*np.clip(so[180:250,:,None]*2,0,1); a=pega(a,_C['mar'],HUESO,.74*al,180,250); return pega(a,_C['sig'],ORO,.9*al,180,250)
def subt(a,t):
    for a0,d,tx in CAPS:
        if a0-.001<=t<a0+d:
            k=('c',tx)
            if k not in _C: f=F('inter-800.ttf',56); m=capa(lambda q:q.text((W/2,1395),tx,font=f,fill=255,anchor='mm')); _C[k]=(m,np.clip(cv2.GaussianBlur(m,(0,0),5)*1.6,0,1),np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((31,61))),(0,0),24),0,1))
            m,s,z=_C[k]; al=min(1,(t-a0)/.07+.35,(a0+d-t)/.08+.2); y0,y1=1270,1520; a[y0:y1]*=1-(.66*z[y0:y1,:,None]+.30*s[y0:y1,:,None])*al; pega(a,m,HUESO,al,y0,y1)
    return a
def gancho(a,t):
    al=1-rp(t,1.85,2.12)
    if al<=0: return a
    if 'gan' not in _C:
        f=F('cinzel-900.ttf',30); g=F('cinzel-900.ttf',136); def_=lambda d:(espaciado(d,(W/2,352),'ARCHIVOS DEL ABISMO · 001',f,7)); m=capa(lambda d:(def_(d),d.rectangle([150,312,W-150,392],outline=200,width=2))); n=capa(lambda d:d.text((W/2,498),'No leas',font=g,fill=255,anchor='mm')); e=capa(lambda d:d.text((W/2,650),'esto',font=F('cinzel-900.ttf',190),fill=255,anchor='mm')); s=np.clip(cv2.GaussianBlur(np.maximum(n,e),(0,0),14)*1.5+cv2.GaussianBlur(np.maximum(n,e),(0,0),55)*1.1+cv2.GaussianBlur(m,(0,0),10),0,1); _C['gan']=(m,n,e,s)
    m,n,e,s=_C['gan']; a[250:860]*=1-.82*s[250:860,:,None]*al; pega(a,m,ORO*1.12,al*.95,250,860); pega(a,n,HUESO,al,250,860); return pega(a,e,AMAR*1.12,al,250,860)
def cierre(a,t):
    for k,(t0,t1,L,ta,y) in enumerate(((56.65,58.35,['Lo viste','cuatro veces.'],74,870),(58.5,60.75,['Las otras tres','estaban donde','no miraste.'],74,820))):
        al=rp(t,t0,t0+.22)*(1-rp(t,t1-.25,t1))
        if al<=0: continue
        if ('ci',k) not in _C: f=F('inter-800.ttf',ta); m=capa(lambda d:[d.text((W/2,y+i*104),q,font=f,fill=255,anchor='mm') for i,q in enumerate(L)]); _C['ci',k]=(m,np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((31,61))),(0,0),40),0,1))
        m,z=_C['ci',k]; a=a*(1-.72*z[:,:,None]*al); a=pega(a,m,AMAR*1.15 if k else HUESO,al)
    al=rp(t,58.7,59.1)*(1-rp(t,60.5,60.75))
    if al>0:
        if 'cre' not in _C: f=F('inter-600.ttf',30); g=F('cinzel-900.ttf',40); q=capa(lambda d:(d.text((W/2,1560),'Ficción inspirada en «El Rey de Amarillo»,',font=f,fill=255,anchor='mm'),d.text((W/2,1602),'de Robert W. Chambers (1895)',font=f,fill=255,anchor='mm'))); _C['cre']=q
        a=pega(a,_C['cre'],HUESO,.72*al)
    return a
# ---------- tomas
def t_ojo(t,i):
    z=1.06+.10*sm(t/2.3)+.05*lin(t,0,2.3); x=ruido1(t*.5,2)*1.4+(5 if .62<t<1.5 else 0); X,Y=camara(disp('ojo'),z,.482,.515,x,ruido1(t*.4,5)*1.2+(-3 if .62<t<1.5 else 0),pz=-10*t/2.2)
    cx,cy=OJO; r0,r1=OJOR; dx,dy=X-cx,Y-cy; r=np.hypot(dx,dy); k=1+.95*rp(t,.82,1.28)-.05*math.sin(t*9)*rp(t,1.2,1.6); n0=r0*k; q=np.where(r<n0,r/k,np.where(r<r1,r0+(r-n0)*(r1-r0)/(r1-n0),r)); f=np.where(r>1,q/np.maximum(r,1),1); a=toma(carga('ojo'),(cx+dx*f,cy+dy*f))
    fl=1+.07*ruido1(t*1.3); a=a*np.array([fl,1+.04*ruido1(t*1.3),1.],np.float32)
    # una página abierta se refleja en la negrura de la pupila; lo dibujado en ella es pequeño
    al=rp(t,1.0,1.45)
    if al>0:
        if 'pagr' not in _C:
            import signo; p=np.zeros((420,340,3),np.float32); Y0,X0=np.mgrid[0:420,0:340]; g=np.clip(1-np.maximum(np.abs(X0/170-1),np.abs(Y0/210-1))**6,0,1)*(.55+.45*X0/340); p[:]=np.array([1,.70,.34]); p*=g[:,:,None]
            for y in list(range(40,92,17))+list(range(330,392,17)): cv2.line(p,(50,y),(290-(y*7)%60,y),(.35,.22,.10),6)
            m=signo.mascara(230,m=.80,rug=1)[:,:,None]; p[98:328,55:285]=p[98:328,55:285]*(1-.82*m); _C['pagr']=cv2.GaussianBlur(p,(0,0),3.2)
        p=_C['pagr']; s=r0*.62; u=(dx+r0*.86)/s; v=(dy-r0*.62)/s; b=1+.22*(u*u+v*v); u2=u*b*math.cos(.10)-v*b*math.sin(.10); v2=u*b*math.sin(.10)+v*b*math.cos(.10); R=cv2.remap(p,(170+u2*300).astype(np.float32),(210+v2*300).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); a=a+R*.034*al*(1+.12*ruido1(t*2))*np.clip((n0-r)/18,0,1)[:,:,None]
    return grada(a,i,1.15,(1.05,.98,.90),sat=.94,con=1.10)
def t_biblio(t,i):
    q=t-2.19; m=camara(disp('biblio'),1.0+.055*q,.515,.49,0,0,pz=-58*q/3.3,py=8*q)
    if 'bib2' not in _C: # la sombra de la reja, más suave: hay que buscarla
        I=carga('biblio'); y,x=np.mgrid[0:2112,0:1188]; w=np.exp(-(np.abs((x/1188-.76)/.26)**3+np.abs((y/2112-.83)/.10)**3))[:,:,None].astype(np.float32); bl=cv2.GaussianBlur(I,(0,0),30); de=cv2.GaussianBlur(I,(0,0),2.2); _C['bib2']=I*(1-w)+w*(bl*.60+de*.40)*.62
    a=toma(_C['bib2'],m); fl=1+.10*ruido1(t*1.6)-.55*math.exp(-((t-4.55)/.07)**2); L=elipse(.36,.56,.30,.17); cal=np.array([1.,.97,.92],np.float32); a=a*(1+(fl-1)*L*1.25)*(1-.10*rp(t,2.2,5.5)); a=a+bruma(t,3,30)*np.array((.010,.011,.013),np.float32)*elipse(.52,.30,.34,.4); a=polvo(a,t,90,4,(1,.9,.75),2.2); return grada(a,i,1.25,(1.02,.97,.90),con=1.10)
def t_repisa(t,i):
    q=t-5.48; m=camara(disp('repisa'),1.02+.052*q+.03*sm((q-1.4)/1),.49,.50,14-9*q,0,px=-22+14*q); a=toma(carga('repisa'),m); k=rp(t,7.0,8.1); a=a*(1-(.10+.78*k)*(1-elipse(.49,.47,.115,.36,4)))*(1+.05*ruido1(t)); return grada(a,i,1.35-.1*k,(1.0,.97,.95),sat=.92,con=1.12)
def t_libro(t,i):
    q=t-8.83; m=camara(disp('libro'),1.03+.030*q,.52,.46,-16+9*q,10-6*q,px=16-9*q,giro=.8-.45*q); a=toma(carga('libro'),m); a=a*(1+.13*ruido1(t*1.4)*elipse(.1,.2,.9,.7)); a=polvo(a,t,40,8,(1,.85,.6),.8); return grada(a,i,1.45,(1.04,.97,.88),con=1.10)
def t_telon(t,i):
    q=t-12.28; X,Y=camara(disp('telon'),1.0+.042*q,.5,.55,0,0,pz=-26*q/4); M=carga('telon_m_tela')[:,:,0]; me=cv2.remap(M,X,Y,cv2.INTER_LINEAR); yy=np.clip((Yo/H-.30)/.42,0,1); re=math.sin((t-12.3)*2*math.pi/2.3)
    w=me*yy*(9*re*np.sin(Xo*.0125+1)+4.5*np.sin(Xo*.031+t*1.7+Yo*.004)); X=X+w; a=toma(carga('telon'),(X,Y)); a=a*(1+me*yy*.11*re*np.cos(Xo*.0125+1))[:,:,None]
    g=rp(t,13.9,15.7)*(30+7*re)
    if g>1: # el centro del telón se entreabre
        c=W*.497+6*np.sin(Yo*.006); an=g*yy**1.5*np.clip((.735-Yo/H)/.012,0,1); d=np.abs(Xo-c); X2=X+np.sign(c-Xo)*0-np.sign(Xo-c)*an*np.exp(-np.clip(d-an,0,999)/70)*.9; a=np.where((d<9999)[:,:,None],toma(carga('telon'),(X2,Y)),a); a=a*(1+me*yy*.11*re*np.cos(Xo*.0125+1))[:,:,None]*(1-np.clip((an-d)/5+.5,0,1)*(an>1)*.992)[:,:,None]*(1-.45*np.exp(-np.clip(d-an,0,999)/26)*np.clip(an/8,0,1))[:,:,None]
    ca=1+.16*ruido1(t*1.7)*elipse(.5,.70,.6,.16); a=a*ca; a=polvo(a,t,70,11,(1,.8,.5),1.4); return grada(a,i,1.0,(1.05,.95,.84),con=1.12,blo=.28)
def t_lacre(t,i):
    q=t-16.22; m=camara(disp('lacre100'),1.02+.055*q,.49,.50,10-6*q,0,px=10-7*q); k=rp(t,16.9,18.15); a=(carga('lacre0')*(1-k/.5)+carga('lacre50')*k/.5) if k<.5 else (carga('lacre50')*(2-2*k)+carga('lacre100')*(2*k-1)); X,Y=m; mo=math.sin(k*math.pi)*5; X=X+mo*np.sin(Yo*.021+t*6); Y=Y+mo*np.sin(Xo*.017+t*5); a=toma(a,(X.astype(np.float32),Y.astype(np.float32)))*(1+.12*ruido1(t*1.5)); a=a*(.50+.50*elipse(.48,.52,.50,.28,2.4)); return grada(a,i,.75,(1.04,.96,.84),con=1.14)
def t_pasillo(t,i):
    q=t-18.99; m=camara(disp('pasillo'),1.02+.12*q,.10,.36,0,0,pz=-60*q/2); k=lin(t,19.1,20.45); n=ruidoT(21,6)[:1024,:2048]; n=cv2.resize(n[:,:1024],(1188,2112)); p=np.clip((k*1.5-n)*4,0,1)[:,:,None]; a=toma(carga('pasillo0')*(1-p)+carga('pasillo')*p,m); par=1-.62*(math.sin(t*41)>.55)*(19.35<t<19.62)-.75*(20.28<t<20.36)-.5*(20.46<t<20.50); a=a*par*(1+.03*ruido1(t*3)); return grada(a,i,1.2,(1.03,.97,.80),sat=.92,con=1.12)
def t_mano(t,i):
    q=t-21.02; X,Y=camara(disp('mano'),1.02+.045*q,.50,.46,ruido1(t*1.5,3)*2.6,ruido1(t*1.4,8)*2.2,px=8-5*q); te=np.clip((.42-Yo/H)/.4,0,1)*np.clip(1-np.abs(Xo/W-.45)/.5,0,1); X=X+te*2.6*np.sin(t*27); a=toma(carga('mano'),(X.astype(np.float32),Y.astype(np.float32))); k=rp(t,21.1,22.5); lu=.07+.93*np.clip((k*1.9-(Yo/H*.9+.25*(1-Xo/W))+.15)*2.2,0,1); a=a*lu[:,:,None]*(1+.09*ruido1(t*1.4)); a=a*(.45+.55*elipse(.48,.50,.55,.34,2.6)); return grada(a,i,.40,(1.03,.96,.84),con=1.18)
def t_sello(t,i):
    q=t-24.19; ap=30.72; ne=rp(t,ap,ap+.10)*(1-rp(t,ap+.42,ap+.72))
    im=carga('sello0'); gi=-1.2+.28*q; dx=0
    if t<27.62: z=1.0+.034*q; cx,cy=.53,.47; dx=-12+3*q
    elif t<29.50: u=(t-27.62)/1.88; z=2.05+.06*u; cx,cy=.30+.34*u,.185+.030*u; gi=3-2*u
    elif t<ap+.3: z=1.42+.07*(t-29.5); cx,cy=.515,.455; gi=.4
    else: z=1.62+.10*(t-ap); cx,cy=.515,.455; im=carga('sello1'); gi=.6
    m=camara(disp('sello0'),z,cx,cy,dx,0,px=-dx if dx else 0,giro=gi); a=toma(im,m); fl=1+.12*ruido1(t*1.5)+.10*ruido1(t*4)*rp(t,29.3,30.7); a=a*fl*(1-ne*.985)*(.26+.74*elipse(.46,.44,.50,.30,2.2)); a=polvo(a,t,36,15,(1,.85,.6),.7); return grada(a,i,.75,(1.04,.96,.84),con=1.16)
def t_carcosa(t,i):
    q=t-32.33; m=camara(disp('carcosa'),1.10-.028*q,.5,.5,0,90*(1-sm(q/3.2))-25,pz=-10*q/3,py=0); a=toma(carga('carcosa'),m); b=bruma(t,31,44,2); c=bruma(t*1.0,37,-30,3); lu=a.mean(2,keepdims=True); a=a/(1+lu*.55); a=a*(.62+.72*b)+c*np.array((.085,.056,.020),np.float32)*np.clip((Yo/H-.28)/.45,0,1)[:,:,None]*np.clip((.90-Yo/H)/.2,0,1)[:,:,None]; return grada(a,i,1.05,(1.08,.94,.72),sat=.88,con=1.05,blo=.5)
def t_lago(t,i):
    q=t-35.34; sube=sm((t-37.75)/.9)*(1-sm((t-39.9)/.75)); m=camara(disp('lago'),1.04+.016*q,.5,.45,0,-150*sube+30,pz=-20*q/5.8); X,Y=m; ag=cv2.remap(carga('lago_m_agua')[:,:,0],X,Y,cv2.INTER_LINEAR)*np.clip((m[1]-1030)/12,0,1)
    hz=HORIZ; p=np.clip((Y-hz)/(2112-hz),0,1); on=0
    for t0,fu in((36.15,1.0),(40.28,1.5)):
        d=t-t0
        if 0<d<2.6: on+=fu*np.exp(-d*1.1)*np.sin((Y-hz)*.060/(.35+p)-d*9)*np.clip(d*3,0,1)
    ox=ag*(1.3+6*p)*(np.sin(Y*.085/(.3+p*1.6)+t*1.9)*.55+np.sin(Y*.19/(.3+p*1.6)-t*2.7+X*.006)*.12+on*1.6); oy=ag*(1+7*p)*(np.sin(Y*.05/(.3+p)+t*1.3+X*.004)*.4+on*.9); X=(X+ox).astype(np.float32); Y=(Y+oy).astype(np.float32)
    f0=toma(carga('lago0'),(X,Y)); k=rp(t,36.2,36.95); k2=rp(t,40.35,40.75); fa=toma(np.abs(carga('lago')-carga('lago0')),(X,Y)).max(2,keepdims=True); fb=toma(np.abs(carga('lagob')-carga('lago0')),(X,Y)).max(2,keepdims=True)
    A=toma(carga('lago'),(X,Y)); Bb=toma(carga('lagob'),(X,Y)); ma=cv2.GaussianBlur(np.clip(fa*30-.9,0,1),(0,0),1.6)[:,:,None]*ag[:,:,None]*k*(1-k2); mb=cv2.GaussianBlur(np.clip(fb*30-.9,0,1),(0,0),1.6)[:,:,None]*ag[:,:,None]*k2; osc=1-ag[:,:,None]*(.90*np.clip((m[1]-hz+26)/190,0,1)**.55)[:,:,None]; a=f0*osc; ga=np.array((1.12,1.22,.62),np.float32)*(1-.35*np.clip((m[1]-hz)/420,0,1))[:,:,None]; a=a*(1-ma)+A*ma*.62*ga; a=a*(1-mb)+Bb*mb*.80*ga; ci=(1-ag)[:,:,None]; b=bruma(t,41,20,2); b2=bruma(t*.8,47,-13,4); ciel=ci*np.clip((1012-m[1])/10,0,1)[:,:,None]; a=a*(1-ciel*(.62-.55*np.clip(m[1]/hz,0,1)[:,:,None]**1.5))*(1+ciel*(1.5*b*b2-.35)); nie=np.exp(-np.clip(985-m[1],0,9e3)/260)[:,:,None]*ciel; a=a*(1-nie*.62)+np.array((.36,.235,.085),np.float32)*nie*.62*(.6+.8*b)+bruma(t,43,-24,3)*np.array((.050,.031,.010),np.float32)*np.exp(-((m[1]-hz)/95)**2)[:,:,None]; return grada(a,i,-.05,(1.05,.95,.74),sat=.86,con=1.12,blo=.35)
def t_masc(t,i):
    q=t-41.16; m=camara(disp('masc'),1.02+.038*q,.5,.46,0,0,pz=-55*q/2.7); a=toma(carga('masc'),m); a=a+bruma(t,51,34,2)*np.array((.012,.009,.005),np.float32)*elipse(.5,.35,.35,.4); a=a*(1+1.9*elipse(.36,.775,.075,.05)+2.1*elipse(.275,.935,.10,.07)); a=a*(1+.05*ruido1(t*1.2)); a=polvo(a,t,90,21,(1,.8,.5),2.); return grada(a,i,1.35,(1.06,.95,.80),con=1.14)
def t_rey(t,i):
    q=t-43.89; X,Y=camara(disp('rey'),1.0+.070*q+.10*sm((t-45.4)/1.5),.50,.36,0,0,pz=-16*q); M=cv2.remap(carga('rey_m_rey')[:,:,0],X,Y,cv2.INTER_LINEAR); re=math.sin(q*2*math.pi/2.9); X=X+M*(2.2*re*np.sin(Yo*.006+1)); Y=Y+M*3.2*re*np.clip((Yo/H-.3)*2,0,1); a=toma(carga('rey'),(X.astype(np.float32),Y.astype(np.float32))); a=a+bruma(t,61,24,2)*np.array((.020,.014,.006),np.float32)*(1-M[:,:,None]*.8); ap=rp(t,45.9,46.95); foc=elipse(.50,.40,.60-.46*ap,.62-.42*ap,2.4); a=a*(1-ap*(1-foc))*(1+.06*ruido1(t*1.7))*rp(t,43.86,44.05)*(1-rp(t,46.9,47.2)); return grada(a,i,.55,(1.08,.94,.76),sat=1.0,con=1.20)
TX=['No leas esto.','Hay un libro que nadie','recuerda haber comprado.','Un día… está entre los tuyos.','El primero es inofensivo.','Por eso llegas al segundo.','En tu propia mano.','Con tu propia letra.','Lo que encerraba… no está.','Esa noche, sueñas con Carcosa.','En la orilla… no hay nadie.','«No llevo máscara».']
def pagtex(n):
    """página con las frases ya dichas, escritas a mano hasta la letra n"""
    im=Image.new('L',(1500,2160),0); d=ImageDraw.Draw(im); f=F('la-belle-aurore.ttf',96); y=230
    for L in TX:
        if n<=0: break
        d.text((205+(y*7)%23,y),L[:n],font=f,fill=255,anchor='ls'); n-=len(L); y+=150
    return cv2.dilate(np.asarray(im).astype(np.float32)/255,np.ones((3,3)))
def t_paginas(t,i):
    q=t-47.24; m=camara(disp('paginas'),1.02+.035*q,.52,.45,8-4*q,0,px=8-4*q,giro=-.6+.22*q); X,Y=m; a=toma(carga('paginas'),m); tot=sum(map(len,TX)); n=int(tot*(.10+.90*lin(t,47.3,51.75)**1.75)); uv=carga_uv(); u=cv2.remap(uv,X,Y,cv2.INTER_LINEAR); es=np.clip((u[:,:,2]-.5)*8,0,1)*(u[:,:,2]<1.2); T=pagtex(n); s=cv2.remap(T,(u[:,:,0]*1500).astype(np.float32),((1-u[:,:,1])*2160).astype(np.float32),cv2.INTER_LINEAR)*es; s=cv2.GaussianBlur(s,(0,0),.7)[:,:,None]; a=a*(1-s*.93)+np.array((.010,.006,.003),np.float32)*s; a=a*(1+.13*ruido1(t*1.5+q*q*.4)); return grada(a,i,1.35,(1.04,.96,.85),con=1.12)
def carga_uv():
    if 'uv' not in _C: _C['uv']=cv2.resize(np.load(O+'paginas_uv.npy').astype(np.float32),(1188,2112),interpolation=cv2.INTER_LINEAR)
    return _C['uv']
def t_butaca(t,i):
    q=t-52.01; m=camara(disp('butaca'),1.0+.030*q,.49,.55,0,0,pz=-26*q/4); a=toma(carga('butaca'),m); 
    fa=0
    if t>54.62: fa=(1 if (54.62<t<54.70 or 54.80<t<54.86) else 0)
    k=rp(t,54.86,55.35)
    if k>0: kk=k*.62*np.clip((.47-Yo/H)/.04,0,1)[:,:,None]; a=a*(1-kk)+toma(carga('butacab'),m)*kk
    L=elipse(.49,.55,.5,.42); fr=cv2.remap(carga('butaca_m_tel')[:,:,0],m[0],m[1],cv2.INTER_LINEAR)[:,:,None]; a=a*(1-fa*(.80*L))*(1+.05*ruido1(t*2.1)*L); a=a*(1-fr*.80); a=polvo(a,t,60,31,(.8,.9,1),2.5,10); a=a*rp(t,52.0,52.65); a=grada(a,i,2.85,(1.0,.97,.93),con=1.10,blo=.30,vin=.85)
    c=lin(t,55.55,56.42)
    if c>0: # cae el telón, visto desde dentro
        e=1-(1-c)**2.2; T=carga('caida'); reb=.010*math.sin((t-56.42)*9)*math.exp(-(t-56.42)*4) if t>56.42 else 0; ap=(1-e)*.56+reb*0
        X=np.where(Xo<W/2,Xo+ap*W*1.0,Xo-ap*W*1.0); bo=(1-e)**.6*(13*np.sin(Yo*.0052+t*6)+6*np.sin(Yo*.013-t*9)); Xb=np.where(Xo<W/2,(Xo+ap*W)-W/2-2+bo,W/2-(Xo-ap*W)-2+bo); tapa=Xb<0; com=1+.55*(1-e); X=np.where(Xo<W/2,W/2-(W/2-X)*com,W/2+(X-W/2)*com); on=9*math.exp(-max(0,t-56.35)*2.2)*np.sin(Yo*.006+t*8)*(c>.2); mm=(594+(X+on-W/2)*.98,1010+(Yo-H/2)*.96); b=toma(T,(mm[0].astype(np.float32),mm[1].astype(np.float32))); os_=1-.80*rp(t,56.3,57.1); b=.35*b+.65*b.mean(2,keepdims=True)**1.12*np.array((1.75,1.12,.30),np.float32); b=b*(1-.72*np.exp(np.clip(Xb,-9e3,0)/46)*min(1,(1-e)*6))[:,:,None]; b=grada(b*os_*(.35+.65*np.clip(1.25-Yo/H,0,1))[:,:,None],i,-.35,(1.0,.96,.86),con=1.16,sat=.95); a=np.where(tapa[:,:,None],b,a); 
    return a*(1-rp(t,60.55,60.88))
S=[(0,t_ojo),(2.19,t_biblio),(5.48,t_repisa),(8.83,t_libro),(12.28,t_telon),(16.22,t_lacre),(18.99,t_pasillo),(21.02,t_mano),(24.19,t_sello),(32.33,t_carcosa),(35.34,t_lago),(41.16,t_masc),(43.89,t_rey),(47.24,t_paginas),(52.01,t_butaca)]
NEGRO={2.19:.10,5.48:.10,12.28:.14,16.22:.12,24.19:.14,32.33:.30,41.16:.16,47.24:.10}   # caída a negro a cada lado del corte
FUND={8.83:.30,21.02:.12,35.34:.45}                                   # fundidos
def cuadro(i):
    t=i/FPS; k=max(j for j,(a,_) in enumerate(S) if t>=a-1e-6); a=S[k][1](t,i); 
    for c,d in FUND.items():
        if c<=t<c+d: kk=[s[0] for s in S].index(c); p=S[kk-1][1](c-.001+(t-c)*.6,i); q=sm((t-c)/d); a=a*q+p*(1-q)
    for c,d in NEGRO.items():
        if abs(t-c)<d: a=a*sm(abs(t-c)/d*1.05)
    a=np.clip(a,0,1); a=marca(a,(1-rp(t,55.6,56.1))*(1-rp(t,35.3,35.8)*(1-rp(t,41.1,41.3)))); a=gancho(a,t) if t<2.2 else a; a=subt(a,t); a=cierre(a,t) if t>56.5 else a
    return (np.clip(a,0,1)*255+.5).astype(np.uint8)
OJO=(571.,1087.); OJOR=(166.,452.); HORIZ=1070.
if __name__=='__main__':
    if sys.argv[1]=='fotos':
        L=[cv2.resize(cuadro(round(float(q)*FPS)),(540,960),interpolation=cv2.INTER_AREA) for q in sys.argv[2].split(',')]; n=int(sys.argv[4]) if len(sys.argv)>4 else 4; L+= [np.zeros_like(L[0])]*((-len(L))%n); cv2.imwrite(sys.argv[3],np.vstack([np.hstack(L[j:j+n]) for j in range(0,len(L),n)])[:,:,::-1],[1,90])
    else:
        i0,i1=round(float(sys.argv[1])*FPS),round(float(sys.argv[2])*FPS); p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-g','30','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',sys.argv[3]],stdin=subprocess.PIPE)
        for i in range(i0,i1): p.stdin.write(cuadro(i).tobytes())
        p.stdin.close(); p.wait()
