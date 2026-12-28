#!/usr/bin/env python3
"""Montaje 3D de Ganondark: un solo archivo guion.json describe el video.
  python3 montar.py guion.json fotos 0.5,3,7 hoja.jpg [columnas]    revisión (una hoja)
  python3 montar.py guion.json video salida.mp4                     video completo con sonido (2 procesos)
Imágenes: ~/g3d/out/<nombre>.npy (recién hechas) o placas/<nombre>.webp (listas en el repo). Formato del guion: LEEME.md"""
import sys,json,math,subprocess,os,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); AQUI=os.path.dirname(os.path.abspath(__file__)); G3D=os.path.expanduser(os.environ.get('G3D','~/g3d')); B=G3D+'/tmp/'; W,H,FPS=1080,1920,30
G=json.load(open(sys.argv[1])); DIR=os.path.dirname(os.path.abspath(sys.argv[1])); TL=json.load(open(os.path.join(DIR,G.get('timeline','timeline.json')))); FIN=float(G['fin'])
OC=set(G.get('sin_subtitulo',[])); COR=G.get('corrige_subtitulo',{}); CAPS=[(COR.get(c['text'],c['t']),c['d'],c['text']) for s in TL['scenes'] for c in s.get('caps',[]) if c['text'] not in OC]
sm=lambda x:(lambda q:q*q*(3-2*q))(min(1,max(0,x))); rp=lambda t,a,b:sm((t-a)/max(1e-6,b-a)); lin=lambda t,a,b:min(1,max(0,(t-a)/(b-a)))
ruido1=lambda t:sum(math.sin(t*f+p)*a for f,p,a in((7.3,1.1,.5),(13.7,2.3,.3),(23.1,3.7,.2)))
_C={}; DIM=(1188,2112)
def hay(n): return os.path.exists(f'{G3D}/out/{n}.npy') or os.path.exists(f'{AQUI}/placas/{n}.webp')
def carga(n):
    if n not in _C:
        f=f'{G3D}/out/{n}.npy'
        if os.path.exists(f): a=np.load(f).astype(np.float32)[:,:,:3]
        else:
            a=cv2.imread(f'{AQUI}/placas/{n}.webp')
            if a is None: sys.exit(f'Falta la imagen «{n}»: python3 {AQUI}/escena.py {n} p=62 s=32')
            a=a[:,:,::-1].astype(np.float32)/255
            if '_m_' not in n: a=np.expm1(a*np.log1p(3200))/200
        _C[n]=cv2.resize(a,DIM,interpolation=cv2.INTER_CUBIC if a.shape[0]<2112 else cv2.INTER_AREA).clip(0,None)
    return _C[n]
def disp(n):
    k='d_'+n
    if k not in _C:
        f=f'{G3D}/out/{n}_z.npy'; g=f'{AQUI}/placas/{n}_z.webp'
        if os.path.exists(f): z=cv2.resize(np.load(f).astype(np.float32)[:,:,0],DIM); z=np.where(z<.005,1e4,z); d=1/z; lo,hi=np.percentile(d,1),np.percentile(d,99.5); d=np.clip((d-lo)/(hi-lo+1e-9),0,1)
        elif os.path.exists(g): d=cv2.resize(cv2.imread(g,0),DIM).astype(np.float32)/255
        else: _C[k]=None; return None
        _C[k]=cv2.GaussianBlur(cv2.dilate(d.astype(np.float32),np.ones((9,9))),(0,0),7)
    return _C[k]
Yo,Xo=np.mgrid[0:H,0:W].astype(np.float32)
toma=lambda im,m: cv2.remap(im,m[0].astype(np.float32),m[1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def camara(d,zoom,cx,cy,dx,dy,px,py,pz,giro):
    e=1188/1080/1.06/zoom; mx=594+(cx*1188-594)*(1-1/zoom)+dx; my=1056+(cy*2112-1056)*(1-1/zoom)+dy; u=Xo-W/2; v=Yo-H/2
    if giro: g=math.radians(giro); u,v=u*math.cos(g)-v*math.sin(g),u*math.sin(g)+v*math.cos(g)
    X=mx+u*e; Y=my+v*e
    if d is not None and (px or py or pz): q=cv2.remap(d,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); X=X-q*(px+pz*(Xo-W/2)/W); Y=Y-q*(py+pz*(Yo-H/2)/W)
    return X,Y
elipse=lambda cx,cy,rx,ry,p=2.4: np.exp(-(np.abs((Xo/W-cx)/rx)**p+np.abs((Yo/H-cy)/ry)**p))[:,:,None]
def ruidoT(s):
    k=('n',s)
    if k not in _C:
        r=np.random.default_rng(s); a=np.zeros((1024,2048),np.float32)
        for i in range(1,8): g=r.normal(size=(2**i+1,2**(i+1)+1)).astype(np.float32); g[:,-1]=g[:,0]; a+=cv2.resize(g,(2048,1024),interpolation=cv2.INTER_CUBIC)*.58**i
        _C[k]=(a-a.min())/(a.max()-a.min())
    return _C[k]
bruma=lambda t,s,vel: cv2.remap(ruidoT(s),((Xo*.9+t*vel)%2047).astype(np.float32),(Yo*.5+30+20*np.sin(t*.2)).astype(np.float32),cv2.INTER_LINEAR)[:,:,None]
def polvo(im,t,f,s):
    c=np.zeros((H//2,W//2),np.float32)
    for a,b,z,q,v,g in np.random.default_rng(s).random((80,6)): cv2.circle(c,(int((a*W+math.sin(t*(.3+q)+q*9)*40+t*14*(v-.5))%W*8),int((b*H-t*14*(.4+v))%H*8)),int((1+3.6*z**3)*8),max(0,.4+.6*math.sin(t*1.3+g*9)),-1,cv2.LINE_AA,4)
    c=cv2.resize(cv2.GaussianBlur(c,(0,0),1.1),(W,H)); l=cv2.resize(cv2.GaussianBlur(cv2.resize(im.mean(2),(135,240)),(0,0),6),(W,H)); return im+(c*(l*1.2+.004)*f)[:,:,None]*np.array((1,.85,.65),np.float32)
VI=(1-.80*np.clip(np.hypot((Xo/W-.5)*1.02,(Yo/H-.47)*.98)/.74,0,1)**2.6)[:,:,None]
TINTES=dict(calido=(1.04,.96,.85),vela=(1.05,.95,.80),neutro=(1,.98,.95),frio=(.90,.98,1.10),enfermo=(1.06,.95,.72),luna=(.82,.96,1.18),rojo=(1.15,.85,.78))
def grano(i):
    if 'gr' not in _C: r=np.random.default_rng(1); _C['gr']=[cv2.GaussianBlur(r.normal(0,1,(H+64,W+64)).astype(np.float32),(0,0),.75) for _ in range(5)]
    a=_C['gr'][i%5]; x,y=(i*37)%64,(i*53)%64; a=a[y:y+H,x:x+W]; return a if i%2 else a[:,::-1]
def grada(a,i,ev,tinte,sat,con,blo):
    a=a*(2.**ev)*np.array(TINTES.get(tinte,tinte) if isinstance(tinte,str) else tinte,np.float32); p=cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA); l=np.clip(p-.75,0,6); g=cv2.GaussianBlur(l,(0,0),5)*.6+cv2.GaussianBlur(l,(0,0),22)*.8+cv2.GaussianBlur(p,(0,0),30)*.05; a=(a+cv2.resize(g,(W,H))*np.array((1.,.76,.48),np.float32)*blo)*VI; x=a*.92; a=np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1); m=a.mean(2,keepdims=True); a=np.clip(m+(a-m)*sat,0,1)**(1/2.2*con); a=a+np.array((.014,.0154,.0224),np.float32)*(1-a); return a+grano(i)[:,:,None]*(.020+.020*(1-np.abs(2*m-1)))
# ---------- textos
F=lambda n,s: ImageFont.truetype(B+n,s)
HUESO=np.array((229,222,208),np.float32)/255; ORO=np.array((198,164,92),np.float32)/255; AMAR=np.array((246,184,51),np.float32)/255; COLS=dict(hueso=HUESO,oro=ORO,amarillo=AMAR)
def capa(fn): im=Image.new('L',(W,H),0); fn(ImageDraw.Draw(im)); return np.asarray(im).astype(np.float32)/255
def espaciado(d,xy,tx,f,sp,c=True):
    w=sum(d.textlength(q,font=f)+sp for q in tx)-sp; x=xy[0]-w/2 if c else xy[0]
    for q in tx: d.text((x,xy[1]),q,font=f,fill=255,anchor='lm'); x+=d.textlength(q,font=f)+sp
def pega(a,m,col,al): return a*(1-m[:,:,None]*al)+col*m[:,:,None]*al
def marca(a,al):
    if al<=.01: return a
    if 'mar' not in _C: g=np.asarray(Image.open(B+'sigilo.png').convert('RGBA').resize((40,40))).astype(np.float32)/255; s=np.zeros((H,W),np.float32); s[196:236,62:102]=g[:,:,3]*(g[:,:,0]/.718).clip(0,1); m=capa(lambda d:espaciado(d,(118,216),'GANONDARK',F('cinzel-900.ttf',30),9,False)); _C['mar']=(s,m,np.clip(cv2.GaussianBlur(m,(0,0),9)*2,0,1))
    s,m,z=_C['mar']; y=slice(180,250); b=a[y]*(1-.55*al*z[y][:,:,None]); b=b*(1-m[y][:,:,None]*.74*al)+HUESO*m[y][:,:,None]*.74*al; a[y]=b*(1-s[y][:,:,None]*.9*al)+ORO*s[y][:,:,None]*.9*al; return a
def subt(a,t):
    for a0,d,tx in CAPS:
        if a0-.001<=t<a0+d:
            if ('c',tx) not in _C: m=capa(lambda q:q.text((W/2,1395),tx,font=F('inter-800.ttf',56),fill=255,anchor='mm')); _C['c',tx]=(m,np.clip(cv2.GaussianBlur(m,(0,0),5)*1.6,0,1),np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((31,61))),(0,0),24),0,1))
            m,s,z=_C['c',tx]; al=min(1,(t-a0)/.07+.35,(a0+d-t)/.08+.2); y=slice(1270,1520); b=a[y]*(1-(.66*z[y]+.30*s[y])[:,:,None]*al); a[y]=b*(1-m[y][:,:,None]*al)+HUESO*m[y][:,:,None]*al
    return a
def rotulos(a,t,i):
    g=G.get('gancho')
    if g and t<g['hasta']+.25:
        al=1-rp(t,g['hasta']-.05,g['hasta']+.25)
        if 'gan' not in _C:
            L=[]; y=498
            for tx,ta,*c in g['lineas']: L.append((capa(lambda d:d.text((W/2,y),tx,font=F('cinzel-900.ttf',ta),fill=255,anchor='mm')),COLS[c[0] if c else 'hueso'])); y+=int(ta*.5+82)
            e=capa(lambda d:(espaciado(d,(W/2,352),G['serie'].upper(),F('cinzel-900.ttf',30),7),d.rectangle([150,312,W-150,392],outline=200,width=2))); T=np.max([m for m,_ in L],0); _C['gan']=(L,e,np.clip(cv2.GaussianBlur(T,(0,0),14)*1.5+cv2.GaussianBlur(T,(0,0),55)*1.1+cv2.GaussianBlur(e,(0,0),10),0,1))
        L,e,s=_C['gan']; a=a*(1-.82*s[:,:,None]*al); a=pega(a,e,ORO*1.12,al*.95)
        for m,c in L: a=pega(a,m,c,al)
    for k,q in enumerate(G.get('textos',[])):   # {"de","a","lineas":[],"color","tam","y"}
        al=rp(t,q['de'],q['de']+.22)*(1-rp(t,q['a']-.25,q['a']))
        if al<=0: continue
        if ('tx',k) not in _C: ta=q.get('tam',74); m=capa(lambda d:[d.text((W/2,q.get('y',850)+n*ta*1.4),l,font=F('inter-800.ttf' if ta>40 else 'inter-600.ttf',ta),fill=255,anchor='mm') for n,l in enumerate(q['lineas'])]); _C['tx',k]=(m,np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((31,61))),(0,0),40),0,1))
        m,z=_C['tx',k]; a=pega(a*(1-.72*z[:,:,None]*al),m,COLS[q.get('color','hueso')],al*(1 if q.get('tam',74)>40 else .75))
    return a
# ---------- capas animadas (30 cuadros/s): piezas RGBA renderizadas una vez y movidas aquí (ver LEEME.md)
def carga4(n):
    k=('4',n)
    if k not in _C:
        f=f'{G3D}/out/{n}.npy'
        if os.path.exists(f): a=np.load(f).astype(np.float32)
        else:
            b=cv2.imread(f'{AQUI}/placas/{n}.webp',cv2.IMREAD_UNCHANGED)
            if b is None: sys.exit(f'Falta la capa «{n}»')
            al=b[:,:,3:4].astype(np.float32)/255; c=np.expm1(b[:,:,2::-1].astype(np.float32)/255*np.log1p(3200))/200; a=np.concatenate([c*al,al],2)
        _C[k]=cv2.resize(a,DIM,interpolation=cv2.INTER_CUBIC if a.shape[0]<2112 else cv2.INTER_AREA).clip(0,None)
    return _C[k]
def quad_en(L,p):
    for (p0,q0),(p1,q1) in zip(L,L[1:]):
        if p<=p1+1e-9: u=(p-p0)/max(1e-9,p1-p0); return np.float32(q0)*(1-u)+np.float32(q1)*u
    return np.float32(L[-1][1])
def poli(q,blur=1.2):
    m=np.zeros(DIM[::-1],np.float32); cv2.fillPoly(m,[np.int32(np.round(np.float32(q)*8))],1.,cv2.LINE_AA,3); return cv2.GaussianBlur(m,(0,0),blur)
def compon(T,t,base):
    C=T.get('capas')
    if not C: return base
    src=base.copy()
    for c in C:
        p=sm(lin(t,c['de'],c['a'])) if 'de' in c else 1.
        if c.get('curva')=='entra': p=lin(t,c['de'],c['a'])**1.7
        L=carga4(c['img'])
        if 'quads' in c:   # pieza plana que gira: esquinas proyectadas desde Blender
            q0=np.float32(c['quads'][0][1]); kk=('pm',c['img'],str(c['quads'][0][1]))
            if kk not in _C: _C[kk]=L*poli(q0)[:,:,None]
            Lw=cv2.warpPerspective(_C[kk],cv2.getPerspectiveTransform(q0,quad_en(c['quads'],p)),DIM,flags=cv2.INTER_LINEAR)
        else:              # pieza que se acerca: escala desde el punto de fuga según la distancia real
            if 'ondula' in c:
                o=c['ondula']; w=np.clip((Yo2-o['de_y'])/(o['a_y']-o['de_y']),0,1)**1.3; f=o.get('fuerza',6)
                L=cv2.remap(L,(Xo2+f*w*np.sin(Yo2*.018+t*2.1+Xo2*.006)).astype(np.float32),(Yo2+f*.4*w*np.sin(Xo2*.02+t*1.7)).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
            d0,d1=c.get('distancia',[1,1]); sc=d1/(d0+(d1-d0)*p); fx,fy=c.get('fuga',[594,1056]); by=c.get('paso',0)*abs(math.sin(t*2.4))*sc
            Lw=cv2.warpAffine(L,np.float32([[sc,0,fx*(1-sc)],[0,sc,fy*(1-sc)-by]]),DIM,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
        if 'luz' in c: Lw[:,:,:3]*=val(c['luz'],p)
        if 'niebla' in c:
            nf=val(c['niebla'],p); col=np.float32(c.get('niebla_color',[.02,.05,.05])); Lw[:,:,:3]=Lw[:,:,:3]*(1-nf)+col*Lw[:,:,3:4]*nf
        if 'recorte' in c:
            r=c['recorte']; kk=('rc',str(r['quad']))
            if kk not in _C: _C[kk]=poli(r['quad'],3)
            m=_C[kk]+(1-_C[kk])*rp(p,r['hasta'][0],r['hasta'][1]); Lw=Lw*m[:,:,None]
        src=Lw[:,:,:3]+src*(1-Lw[:,:,3:4])
    e=T.get('encima')   # lo que va delante de todo (máscara del fondo): {"mascara":"..._m_gente"}
    if e: m=carga(e['mascara'])[:,:,:1]; src=src*(1-m)+base*m
    pv=T.get('previo')  # imagen inicial que se funde con la composición: {"img","de","a"}
    if pv: k=rp(t,pv['de'],pv['a']); src=carga(pv['img'])*(1-k)+src*k
    return src
Yo2,Xo2=np.mgrid[0:DIM[1],0:DIM[0]].astype(np.float32)
# ---------- una toma
val=lambda v,u: v if not isinstance(v,list) else v[0]+(v[1]-v[0])*u     # [inicio, fin] o valor fijo
def pinta(T,t,i,t1):
    t0=T['t']; q=t-t0; u=min(1.2,max(0,q/(t1-t0))); n=T['img']; f=T.get('foco',[.5,.5]); dn=T.get('prof',n); d=disp(dn); tiem=T.get('temblor',0)
    X,Y=camara(d,val(T.get('zoom',[1.0,1.05]),u),f[0],f[1],val(T.get('dx',0),u)+tiem*ruido1(t*1.5),val(T.get('dy',0),u)+tiem*ruido1(t*1.3+4),val(T.get('px',0),u),val(T.get('py',0),u),val(T.get('avance',[0,-30]),u),val(T.get('giro',0),u))
    r=T.get('respira')   # tela que respira: {"mascara":"..._m_tela","fuerza":1,"ciclo":2.4}
    if r: M=cv2.remap(carga(r['mascara'])[:,:,0],X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR); re=math.sin(q*2*math.pi/r.get('ciclo',2.4))*r.get('fuerza',1); X=X+M*(7*re*np.sin(Xo*.0125+1)+2.5*np.sin(Xo*.031+t*1.7)); Y=Y+M*2.5*re
    o=T.get('agua')      # agua que ondula: {"mascara":"lago_m_agua","horizonte":.507,"gotas":[t…]}
    if o:
        hz=o['horizonte']*2112; ag=cv2.remap(carga(o['mascara'])[:,:,0],X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR)*np.clip((Y-hz)/12,0,1); p=np.clip((Y-hz)/(2112-hz),0,1); on=0
        for g in o.get('gotas',[]):
            e=t-g
            if 0<e<2.6: on=on+1.2*np.exp(-e*1.1)*np.sin((Y-hz)*.060/(.35+p)-e*9)*np.clip(e*3,0,1)
        X=X+ag*(1.3+6*p)*(np.sin(Y*.085/(.3+p*1.6)+t*1.9)*.55+on*1.6); Y=Y+ag*(1+7*p)*(np.sin(Y*.05/(.3+p)+t*1.3+X*.004)*.4+on*.9)
    im=toma(compon(T,t,carga(n)),(X,Y))
    for c in T.get('cambios',[]):   # otra imagen del mismo encuadre: {"img","de","a","modo":"fundido|mancha","fuerza":1}
        k=lin(t,c['de'],c['a'])
        if k<=0: continue
        k=sm(k)*c.get('fuerza',1); b=toma(carga(c['img']),(X,Y))
        if c.get('modo')=='mancha': z=cv2.resize(ruidoT(21)[:,:1024],DIM); k=np.clip((k*1.5-cv2.remap(z,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR))*4,0,1)[:,:,None]
        im=im*(1-k)+b*k
    e=T.get('escribe')   # texto manuscrito sobre una página con UV: {"uv":"libro_blanco_uv","lineas":[],"de","a"}
    if e:
        if 'uv' not in _C: g=f"{G3D}/out/{e['uv']}.npy"; _C['uv']=cv2.resize((np.load(g) if os.path.exists(g) else np.load(f"{AQUI}/placas/{e['uv']}.npz")['u']).astype(np.float32),DIM,interpolation=cv2.INTER_LINEAR)
        nn=int(sum(map(len,e['lineas']))*lin(t,e['de'],e['a'])**1.6); pg=Image.new('L',(1500,2160),0); dd=ImageDraw.Draw(pg); fo=F('la-belle-aurore.ttf',96); y=230
        for l in e['lineas']:
            if nn<=0: break
            dd.text((205,y),l[:nn],font=fo,fill=255,anchor='ls'); nn-=len(l); y+=150
        v=toma(_C['uv'],(X,Y)); s=cv2.remap(np.asarray(pg).astype(np.float32)/255,(v[:,:,0]*1500).astype(np.float32),((1-v[:,:,1])*2160).astype(np.float32),cv2.INTER_LINEAR)*((v[:,:,2]>.6)&(v[:,:,2]<1.2)); s=cv2.GaussianBlur(s,(0,0),.8)[:,:,None]; im=im*(1-s*.93)
    im=im*(1+T.get('parpadeo',.08)*ruido1(t*1.5))
    for a0,a1 in T.get('apagones',[]): im=im*(1-.97*rp(t,a0,a0+.08)*(1-rp(t,a1-.15,a1)))
    if 'luz' in T: cx,cy,rx,ry,mi=T['luz']; im=im*(mi+(1-mi)*elipse(cx,cy,rx,ry))     # [x,y,ancho,alto,mínimo] foco de atención
    if 'oscurece' in T: a0,a1,k=T['oscurece']; im=im*(1-k*rp(t,a0,a1))
    if T.get('bruma'): im=im+bruma(t,31,30)*np.array(T.get('bruma_color',(.05,.04,.025)),np.float32)*T['bruma']
    if T.get('polvo',1): im=polvo(im,t,T.get('polvo',1.),int(t0*10)+3)
    return grada(im,i,T.get('ev',1.1),T.get('tinte','calido'),T.get('sat',1.),T.get('contraste',1.12),T.get('brillo',.45))
S=G['tomas']
def cuadro(i):
    t=i/FPS; k=max(j for j,s in enumerate(S) if t>=s['t']-1e-6); fi=lambda j:S[j+1]['t'] if j+1<len(S) else FIN; a=pinta(S[k],t,i,fi(k)); c=S[k].get('entra','corte')   # corte | negro:seg | fundido:seg
    m,_,z=c.partition(':'); z=float(z or .2)
    if m=='fundido' and k and t<S[k]['t']+z: u=sm((t-S[k]['t'])/z); a=a*u+pinta(S[k-1],t,i,S[k]['t'])*(1-u)
    for j in (k,k+1):
        if j<len(S) and S[j].get('entra','').startswith('negro') and j: z=float(S[j]['entra'].partition(':')[2] or .15); e=abs(t-S[j]['t']); a=a*(sm(e/z) if e<z else 1)
    a=np.clip(a,0,1)*(1-rp(t,FIN-.35,FIN-.03)*(1 if G.get('cierra_negro',True) else 0)); mo=G.get('marca_oculta',[]); a=marca(a,1-max([0]+[rp(t,x-.2,x)*(1-rp(t,y,y+.2)) for x,y in mo])); a=rotulos(a,t,i); return (np.clip(subt(a,t),0,1)*255+.5).astype(np.uint8)
def tramo(a,b,out):
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','19.5','-maxrate','20M','-bufsize','40M','-pix_fmt','yuv420p','-g','30','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',out],stdin=subprocess.PIPE)
    for i in range(a,b): p.stdin.write(cuadro(i).tobytes())
    p.stdin.close(); p.wait()
if __name__=='__main__':
    md=sys.argv[2]
    if md=='fotos':
        L=[cv2.resize(cuadro(min(int(FIN*FPS)-1,round(float(q)*FPS))),(405,720),interpolation=cv2.INTER_AREA) for q in sys.argv[3].split(',')]; n=int(sys.argv[5]) if len(sys.argv)>5 else 5; L+=[np.zeros_like(L[0])]*((-len(L))%n); cv2.imwrite(sys.argv[4],np.vstack([np.hstack(L[j:j+n]) for j in range(0,len(L),n)])[:,:,::-1],[1,88])
    elif md=='tramo': tramo(int(sys.argv[3]),int(sys.argv[4]),sys.argv[5])
    else:
        out=sys.argv[3]; n=round(FIN*FPS); h=n//2; D=DIR+'/_t'; os.makedirs(D,exist_ok=True); P=[subprocess.Popen([sys.executable,__file__,sys.argv[1],'tramo',str(a),str(b),f'{D}/{k}.mp4']) for k,(a,b) in enumerate(((0,h),(h,n)))]
        if any(p.wait() for p in P): sys.exit('falló un tramo')
        open(D+'/l.txt','w').write(f"file '{D}/0.mp4'\nfile '{D}/1.mp4'\n"); subprocess.run([sys.executable,AQUI+'/sonar.py',sys.argv[1]],check=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',D+'/l.txt','-i',DIR+'/mezcla.wav','-map','0:v','-map','1:a','-c:v','copy','-af','volume=1.6dB,alimiter=limit=0.82:level=false:attack=4:release=120,aresample=48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',out],check=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(G.get('portada',.6)),'-i',out,'-frames:v','1','-q:v','2',out[:-4]+'_portada.jpg']); print('OK',out)
