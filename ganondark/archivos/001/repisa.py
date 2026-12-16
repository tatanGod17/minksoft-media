from libros import *
# cuarto actual, de noche: una repisa con libros corrientes… y uno que no es de nadie
nueva((.02,.025,.04),.12); r=R(5); pas=[(.55,.56,.52),(.10,.20,.30),(.42,.12,.10),(.62,.48,.30),(.14,.25,.20),(.05,.05,.06),(.30,.32,.36),(.50,.34,.36),(.20,.14,.26)]
ms=[mat('tapa%d'%i,c,tuple(q*.8 for q in c),rug=.42,esc=3,bump=.04) for i,c in enumerate(pas)]; hoj=mat('hojas',(.62,.56,.44),rug=.9,esc=60,bump=.4,estira=(12,1,1),dist=.002); cl=[mat('tit%d'%i,c,c,rug=.5,bump=0) for i,c in enumerate([(.7,.68,.6),(.05,.05,.05),(.65,.5,.15)])]
rejilla('pared',2,2,lambda u,w:(-2+4*u,.30,-1.5+4*w),mat('pared',(.16,.17,.19),(.12,.13,.145),rug=.9,esc=60,bump=.25,dist=.002))
rep=mat('repisa',(.28,.17,.09),(.15,.085,.04),rug=.42,esc=5,bump=.15,estira=(.4,3,3),dist=.003)
for z in(-.018,.42): caja((0,.15,z),(2.6,.30,.036),rep,.004)
from PIL import Image,ImageDraw,ImageFont
TI=['COCINA PARA DOS','VIAJAR LIGERO','Historia del arte','EL JARDÍN EN CASA','Matemáticas 11','CUENTOS PARA DORMIR','Atlas escolar','INGLÉS BÁSICO','La casa junto al río','MANUAL DE FOTOGRAFÍA','Poemas reunidos','RECETAS DE LA ABUELA','Cómo dormir mejor','AVES DE LOS ANDES','Diccionario','CARTAS DE VERANO']
FU=['inter-800.ttf','cinzel-700.ttf','playfair-800.ttf','inter-600.ttf']; kk=[0]
def lomo_tex(w,h,c,k):
    H=1400; W_=max(60,int(H*w/h)); c=tuple(int(255*(q**(1/2.2))) for q in c); im=Image.new('RGB',(H,W_),c); d=ImageDraw.Draw(im); cl=(236,228,206) if sum(c)<420 else (34,30,34); ac=[(214,168,74),(196,70,56),cl,(120,160,170)][k%4]; f=ImageFont.truetype('/root/rey/b/'+FU[k%4],int(W_*.46)); tx=TI[k%len(TI)]
    while d.textlength(tx,font=f)>H*.62: f=ImageFont.truetype('/root/rey/b/'+FU[k%4],int(f.size*.92))
    if k%3==0: d.rectangle([0,0,H*.10,W_],fill=ac)
    if k%3==1: d.rectangle([H*.06,0,H*.075,W_],fill=ac); d.rectangle([H*.90,0,H*.915,W_],fill=ac)
    d.text((H*.16,W_/2),tx,font=f,fill=cl,anchor='lm'); d.ellipse([H*.94-W_*.18,W_*.32,H*.94+W_*.18,W_*.68],outline=cl,width=max(2,int(W_*.04)))
    a=np.array(im.rotate(-90,expand=True)).astype(np.float32); a*=(1-.10*r.random(a.shape[:2]))[:,:,None]; a[:8]*=1.25; b=np.abs(np.linspace(-1,1,a.shape[1]))[None,:,None]; a*=1-.25*b**6; pth=f'/root/rey/b/lo{k}.png'; Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(pth); return pth
def fila(z,x0,x1,hueco=None):
    x=x0
    while x<x1:
        w=r.uniform(.017,.042); h=r.uniform(.185,.265); d=r.uniform(.13,.18)
        if hueco and x+w>hueco[0] and x<hueco[1]: x=hueco[1]; continue
        i=int(r.integers(len(ms))); caja((x+w/2,.076+d/2,z+h/2),(w,d,h),ms[i],.0025,seg=3); kk[0]+=1; q=lomo_tex(w,h,pas[i],kk[0]); m=bpy.data.materials.new('lt'); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value=.38+.3*r.random(); nt.links.new(imagen(nt,q).outputs[0],p.inputs['Base Color'])
        rejilla('lomo',12,2,lambda u,v:(x+w*(.5+.485*math.sin((u-.5)*math.pi)),.0752-.0028*math.cos((u-.5)*math.pi),z+.001+(h-.002)*v),m); x+=w+r.uniform(.0005,.002)
fila(0,-.62,.46,(-.026,.026)); fila(.438,-.6,.5)
# el libro amarillo, viejo, sin título
pi=mat('cuero',(.55,.33,.035),(.16,.075,.012),rug=.5,rug2=.85,esc=26,bump=.8,dist=.0022); w,h,d=.046,.245,.17; x=0;y=.052
rejilla('lomoA',24,40,lambda u,v:(x+math.sin((u-.5)*math.pi)*w*.5,y-math.cos((u-.5)*math.pi)*w*.34+.0012*ruido(u*9,v*40)-(.0030*sum(math.exp(-((v-q)/.012)**2) for q in(.16,.34,.66,.84))),h*v),pi); caja((x,y+d/2,h/2),(w,d,h),pi,.002); caja((x,y+d/2,h-.004),(w*.82,d*.95,.007),hoj)
# lo cotidiano: taza, planta, marco
ta=mat('taza',(.55,.56,.56),rug=.25,esc=3,bump=0,c2=(.5,.5,.5)); rejilla('taza',40,16,lambda u,v:(.555+.040*math.cos(u*2*math.pi),.14+.040*math.sin(u*2*math.pi),.095*v),ta); tubo('asa',[(.595+.028*math.sin(a),.14,.048+.028*math.cos(a)) for a in np.linspace(0,math.pi,14)],.0055,ta)
luz('AREA',(-.55,-.42,.40),(-.05,.1,.10),.9,(1,.62,.32),.06); luz('AREA',(1.1,-1.0,.7),(0,.2,.1),2.2,(.32,.46,1),.5); luz('SPOT',(-.06,-.45,.39),(0,.04,.135),2.2,(1,.82,.5),.01,13,.8)
camara((.095,-.56,.168),(.0,.06,.122),44,(0,.04,.13),2.2); saca('repisa')
