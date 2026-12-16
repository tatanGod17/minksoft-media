from figuras import *
import cv2
# pasillo interminable de hotel; la humedad de la pared dibuja el Signo
n=1600; r=R(31)
def fract(h,w,b=.6,s0=2,k=9):
    a=np.zeros((h,w),np.float32)
    for i in range(1,k): a+=cv2.resize(r.normal(size=(s0**i+1,s0**i+1)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*b**i
    return (a-a.min())/(a.max()-a.min())
F=fract(n,n,.62); G=fract(n,n,.75,2,10); m=signo.mascara(1000,rug=1); M=np.zeros((n,n),np.float32); M[270:1270,300:1300]=m; dx=((F-.5)*70).astype(np.float32); Y,X=np.mgrid[0:n,0:n].astype(np.float32); M=cv2.remap(M,X+dx,Y+((G-.5)*60).astype(np.float32),cv2.INTER_LINEAR)
M=cv2.dilate(M,np.ones((17,17)))
d1=cv2.GaussianBlur(M,(0,0),9); d2=cv2.GaussianBlur(M,(0,0),40); ch=cv2.GaussianBlur(M,(0,0),5)
goteo=np.zeros_like(M)
for i in range(60):
    x=int(r.integers(300,1300)); ys=np.where(M[:,x]>.5)[0]
    if len(ys): y0=ys[-1] if r.uniform()<.7 else ys[0]; L=int(r.uniform(60,360)); w=r.integers(2,7); cv2.line(goteo,(x,int(y0)),(x+int(r.normal(0,4)),min(n-1,int(y0)+L)),float(r.uniform(.3,.9)),int(w),cv2.LINE_AA)
goteo=cv2.GaussianBlur(goteo,(0,0),3); mancha=np.clip(d1*1.35+d2*1.1*(F*1.3)+goteo*1.0,0,1)*(.65+.5*G); borde=np.clip(cv2.GaussianBlur(mancha,(0,0),4)-cv2.GaussianBlur(mancha,(0,0),14),0,1)*3
amb=np.clip((fract(n,n,.6)-.62)*3,0,1)*.45
pap=np.zeros((n,n,3),np.float32)+np.array([.34,.27,.12]); u=X/n*8*2*np.pi; v=Y/n*8*2*np.pi; pat=(np.cos(u)*np.cos(v)+.5*np.cos(2*u+np.sin(v))*np.cos(2*v)); pat=np.clip(pat*2,-1,1)[:,:,None]; pap*=1+.14*pat; pap*=(.72+.45*G)[:,:,None]
def papel(k):
    q=np.clip(amb+mancha*k,0,1)[:,:,None]; c=pap*(1-q*.97)+np.array([.020,.012,.003])*q; c-=borde[:,:,None]*k*np.array([.05,.05,.04]); cv2.imwrite(f'/root/rey/b/papel{k}.png',np.clip(c,0,1)[:,:,::-1]**(1/2.2)*255); cv2.imwrite(f'/root/rey/b/papelr{k}.png',np.clip(.92-q[:,:,0]*.22,0,1)*255)
k=float(ARG.get('k',1)); papel(k); papel(0.0)
def mp(k,esp=False):
    m=bpy.data.materials.new('papel'); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; a=imagen(nt,f'/root/rey/b/papel{k}.png',ext='REPEAT'); b=imagen(nt,f'/root/rey/b/papelr{k}.png','Non-Color',ext='REPEAT'); nt.links.new(a.outputs[0],p.inputs['Base Color']); nt.links.new(b.outputs[0],p.inputs['Roughness']); return m
nueva((0,0,0),0); W=1.05; H=2.55; pa=mp(0.0) ; pm=mp(k); zo=mat('zocalo',(.10,.05,.026),(.04,.018,.01),rug=.38,rug2=.7,esc=6,bump=.3,estira=(1,1,.2),dist=.004); al=mat('moqueta',(.15,.035,.022),(.05,.012,.010),rug=.97,esc=70,bump=.7,dist=.006); te=mat('cielor',(.30,.27,.20),(.16,.13,.09),rug=.95,esc=1.6,bump=.4,dist=.01); oro=mat('laton',(.6,.4,.15),rug=.3,metal=1,bump=0)
Lg=70
rejilla('suelo',2,2,lambda u,w:(-W+2*W*u,-3+Lg*w,0),al); rejilla('techo',2,2,lambda u,w:(-W+2*W*u,-3+Lg*w,H),te)
def pano(s,y0,y1,m,uv): malla('pano',[(s*W,y0,.92),(s*W,y1,.92),(s*W,y1,H),(s*W,y0,H)],[(0,1,2,3)],m,uv)
PER=2.9
for s in(-1,1):
    for i in range(24):
        y0=-2.1+i*PER; manch=(s==-1 and i==1); pu=.95
        pano(s,y0+pu,y0+PER,pm if manch else pa,[(0,.0),(1,.0),(1,.837),(0,.837)] if not manch else [(0.02,.03),(.98,.03),(.98,.86),(.02,.86)]); 
        caja((s*(W-.012),y0+pu+(PER-pu)/2,.46),(.03,PER-pu,.92),zo); caja((s*(W-.025),y0+pu+(PER-pu)/2,.93),(.05,PER-pu,.05),zo,.008); caja((s*(W-.02),y0+pu+(PER-pu)/2,.07),(.045,PER-pu,.14),zo,.008)
        # puerta hundida
        caja((s*(W+.07),y0+pu/2,1.04),(.05,pu,2.08),zo); 
        for a,b in((.55,.75),(1.5,.85)): caja((s*(W+.04),y0+pu/2,a),(.02,pu*.62,b),zo,.012)
        for q in(0,pu): caja((s*(W-.005),y0+q,1.05),(.09,.09,2.14),zo,.008)
        caja((s*(W-.005),y0+pu/2,2.12),(.09,pu+.09,.10),zo,.008); pano(s,y0,y0+pu,pa,[(0,.0),(.5,.0),(.5,.837),(0,.837)]) if False else caja((s*(W+.02),y0+pu/2,2.37),(.04,pu,.42),pa); esf((s*(W-.0),y0+pu*.86,1.02),.028,oro,n=16)
for i in range(16): # apliques de techo; algunos no encienden
    y=.9+i*PER*.5*2; on=i not in(0,2,5); cil((0,y,H-.03),.13,.06,emis('gl%d'%i,(1,.80,.45),5 if on else .03),n=24); cil((0,y,H-.008),.16,.02,oro,n=24)
    if on: luz('POINT',(0,y,H-.16),None,30,(1,.74,.40),.09)
humo(.012,(1,.88,.62),(0,28,1.3),(2.2,62,2.6),.4)
camara((.50,-1.35,1.42),(-.22,6,1.34),25,(-1,1.9,1.5),5.6); saca('pasillo' if k==1 else 'pasillo0',prof=k==1)
