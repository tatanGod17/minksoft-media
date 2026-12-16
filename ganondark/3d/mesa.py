from figuras import *
from comun import _guarda,_aux
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import cv2
B=TMP; v=ARG['v']; r=R(17)
def fr(h,w,b=.6,k=9,s=2,rr=r):
    a=np.zeros((h,w),np.float32)
    for i in range(1,k): a+=cv2.resize(rr.normal(size=(s**i+1,s**i+1)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*b**i
    return (a-a.min())/(a.max()-a.min())
def papel(w,h,c=(.80,.66,.42),osc=.75):
    F=fr(h,w,.62); G=fr(h,w,.85,11); Y,X=np.mgrid[0:h,0:w]; d=np.minimum(np.minimum(X,w-X)/w,np.minimum(Y,h-Y)/h); b=np.clip(1-d/.16,0,1)**2*(.4+1.1*F); a=np.array(c)*(.72+.36*F+.12*G)[:,:,None]; a*=(1-osc*np.clip(b,0,1))[:,:,None]*np.array([1,1,1]); a[:,:,2]*=1-.25*np.clip(b,0,1); man=np.clip((fr(h,w,.55)-.70)*5,0,1)*.25; return a*(1-man)[:,:,None]
def tinta(a,masc,c=(.045,.025,.015)): m=np.clip(masc*(.72+.4*fr(*masc.shape,.8,11)),0,1)[:,:,None]; return a*(1-m)+np.array(c)*m
def guarda(a,n): cv2.imwrite(B+n,np.clip(a,0,1)[:,:,::-1]**(1/2.2)*255); return B+n
def texto(w,h,fn): im=Image.new('L',(w,h),0); fn(ImageDraw.Draw(im),im); return np.array(im).astype(np.float32)/255
F=lambda n,s: ImageFont.truetype(B+n,s)
TF=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/cardo/Cardo-Regular.ttf',s)
def mpapel(ruta,bump=.35,sss=.0,uv='UV'):
    m=bpy.data.materials.new('pag'); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; t=imagen(nt,ruta); nt.links.new(t.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.82; n=N(nt,'TexNoise'); n.inputs['Scale'].default_value=180; n.inputs['Detail'].default_value=8; tc=N(nt,'TexCoord'); nt.links.new(tc.outputs['Object'],n.inputs[0]); b=N(nt,'Bump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.0006; nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal']); return m
def mesa(): caja((0,0,-.02),(3,3,.04),mat('mesa',(.085,.043,.020),(.018,.009,.005),rug=.28,rug2=.62,esc=3.2,bump=.35,estira=(.5,4.5,1),dist=.003))
def grab_escenario(w,h):
    """grabado a líneas: un escenario con telón y, en el centro, nadie"""
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); x=(X/w-.5)*2; y=Y/h; t=np.full((h,w),.22,np.float32); arco=(np.abs(x)<.80)&(y>.16+.16*np.abs(x)**2.4)&(y<.80); tel=arco&((np.abs(x)>.30+.22*(y-.2)**2)); t[arco]=.93-.35*np.clip((y[arco]-.2),0,1)*0; pl=.5+.5*np.sin(x*75+3*np.sin(y*5)); t[tel]=(.30+.45*pl)[tel]; cen=arco&(y<.34-.06*np.abs(np.sin(x*7.8))); t[cen]=(.35+.4*(.5+.5*np.sin(x*52)))[cen]; su=(y>.80); t[su]=.55-.2*np.sin(y[su]*260)*0; per=su&(np.abs(((x/(y-.35+1e-3)))%.16-.08)<.006); t[per]=.1; fo=arco&~tel&~cen; t[fo]=np.clip(.12+.5*np.exp(-((x/.16)**2))*(y>.3),0,1)[fo]
    fig=(np.abs(x)<.045*np.clip((y-.42)/.1,0,1)**.5+.02*(y-.5))&(y>.44)&(y<.80); t[fig]=.03; a=12*np.pi/180; s=np.sin((X*np.cos(a)+Y*np.sin(a))*2*np.pi/7.); s2=np.sin((X*np.cos(a+1.1)-Y*np.sin(a+1.1))*2*np.pi/7.5); o=1-t; m=np.clip((o*1.55-.62-s*.62)*3,0,1); m=np.maximum(m,np.clip((o*1.4-1.05-s2*.5)*3,0,1)); b=np.zeros((h,w),np.float32); cv2.rectangle(b,(10,10),(w-10,h-10),1,5); cv2.rectangle(b,(22,22),(w-22,h-22),1,2); return np.maximum(m,b)
def libro_abierto(tizq,tder,g=.028,an=.17,al=.245,nu=70,curva=1.0):
    """dos páginas curvas con bloque de hojas; cada página tiene UV 0-1"""
    def pag(s):
        def f(u,w): x=u; z=g*(1.0*(1-math.exp(-x*9))*(1-.42*x)+.30*math.sin(x*math.pi)*.6*curva)+.0012*ruido(x*3,w*3,s*2.); return (s*(.0015+an*x),al*(w-.5),z+.006)
        o=rejilla('pagina',nu,40,f,tder if s>0 else tizq); l=o.data.uv_layers[0].data
        if s<0:
            for q in l: q.uv=(1-q.uv[0],q.uv[1])
        b=mat('canto',(.58,.45,.26),(.28,.19,.09),rug=.9,esc=5,bump=.6,estira=(1,1,220),dist=.0006); 
        for yy in(-al/2,al/2): malla('canto',[(s*(.0015+an*u),yy*.995,z) for u in np.linspace(0,1,30) for z in(.004,)]+[tuple(np.array(f(u,0 if yy<0 else 1))*np.array([1,.995,1])-np.array([0,0,.0003])) for u in np.linspace(0,1,30)],[(i,i+1,31+i,30+i) for i in range(29)],b)
        malla('canto',[(s*(.0015+an)*.998,-al/2,.004),(s*(.0015+an)*.998,al/2,.004),(*f(1,1)[:2],f(1,1)[2]-.0003),(*f(1,0)[:2],f(1,0)[2]-.0003)],[(0,1,2,3)],b); return o
    P=[pag(-1),pag(1)]; caja((0,0,.003),(an*2+.026,al+.016,.006),mat('tapa',(.50,.29,.03),(.15,.07,.012),rug=.55,rug2=.85,esc=14,bump=.6,dist=.002),.002); return P
def vela(x,y,e,h=.10,vis=True):
    ce=mat('cera',(.74,.62,.40),rug=.45,esc=8,bump=.15,sss=.4); rejilla('vela',40,30,lambda u,w:(x+.019*math.cos(u*6.283)*(1+.10*ruido(u*6,w*2)),y+.019*math.sin(u*6.283)*(1+.1*ruido(u*6,w*2)),h*w),ce); cil((x,y,h-.004),.018,.004,ce)
    if vis: esf((x,y,h+.022),.0055,emis('llama',(1,.56,.18),90),(1,1,2.9))
    luz('POINT',(x,y,h+.03),None,e,(1,.60,.25),.008)
if v=='libro':
    w,h=1500,2160; a=papel(w,h); m=texto(w,h,lambda d,i:(d.text((w/2,250),'EL REY',font=F('cinzel-700.ttf',150),fill=255,anchor='mm'),d.text((w/2,410),'DE AMARILLO',font=F('cinzel-700.ttf',104),fill=255,anchor='mm'),d.line([w*.36,505,w*.64,505],fill=255,width=4),d.text((w/2,565),'obra en dos actos',font=TF(66),fill=230,anchor='mm'))); g=grab_escenario(1120,1080); m[680:1760,190:1310]=np.maximum(m[680:1760,190:1310],g); m=np.maximum(m,texto(w,h,lambda d,i:d.text((w/2,1890),'ACTO PRIMERO',font=F('cinzel-700.ttf',70),fill=235,anchor='mm'))); der=guarda(tinta(a,cv2.GaussianBlur(m,(0,0),1.1)),'pder.png')
    V=['CASILDA','A lo largo de la orilla','rompen olas de nube;','los soles gemelos se hunden','detrás del lago.','Las sombras se alargan','en Carcosa.','','CAMILA','Extraña es la noche','en que suben estrellas negras,','y extrañas lunas giran','por el cielo.','Pero más extraña aún','es la perdida Carcosa.']; a=papel(w,h); m=texto(w,h,lambda d,i:[d.text((w/2 if q.isupper() else 250,250+k*106),q,font=F('cinzel-700.ttf',58) if q.isupper() else TF(80),fill=235,anchor='mm' if q.isupper() else 'lm') for k,q in enumerate(V)]); izq=guarda(tinta(a,cv2.GaussianBlur(m,(0,0),1.0)),'pizq.png')
    nueva((.02,.017,.013),.05); mesa(); libro_abierto(mpapel(izq),mpapel(der)); vela(-.17,.20,1.15,.11); luz('AREA',(.5,.35,.25),(0.05,0,.02),.55,(.42,.55,1),.15)
    camara((.045,-.235,.30),(.084,.012,.015),44,(.085,.03,.03),3.2,-3); saca('libro')
if v=='paginas':
    # páginas en blanco: el texto se escribe después, siguiendo las coordenadas UV
    w,h=1500,2160; p1=guarda(papel(w,h,(.82,.69,.45)),'pb1.png'); p2=guarda(papel(w,h,(.82,.69,.45)),'pb2.png'); nueva((.02,.017,.013),.05); mesa(); P=libro_abierto(mpapel(p1),mpapel(p2)); vela(.235,.13,.9,.10,True); luz('AREA',(-.5,.45,.28),(0,0,.02),.6,(.42,.55,1),.15)
    camara((.075,-.21,.315),(.087,.004,.018),43,(.085,.0,.03),3.5,2); saca('paginas')
    m=emis('_uv',(1,1,1),1); nt=m.node_tree; tc=N(nt,'TexCoord'); e=[n for n in nt.nodes if n.type=='EMISSION'][0]; oi=N(nt,'ObjectInfo'); cx=N(nt,'SeparateXYZ'); cc=N(nt,'CombineXYZ'); nt.links.new(tc.outputs['UV'],cx.inputs[0]); nt.links.new(cx.outputs[0],cc.inputs[0]); nt.links.new(cx.outputs[1],cc.inputs[1]); nt.links.new(oi.outputs['Object Index'],cc.inputs[2]); nt.links.new(cc.outputs[0],e.inputs[0])
    for o in bpy.data.objects: o.pass_index=0
    P[1].pass_index=1; P[0].pass_index=2
    def pr(vl): vl.material_override=m; bpy.context.scene.cycles.samples=1; _guarda(ARG.get('n','paginas')+'_uv')
    _aux(pr)
if v=='lacre':
    k=float(ARG.get('k',1)); n=900; m=signo.mascara(n,rug=1); m=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),7); Z=fr(n,n,.6)
    nueva((.02,.017,.013),.05); mesa(); w,h=1800,1300; a=papel(w,h,(.66,.53,.33),.8); L=texto(w,h,lambda d,i:[d.line(q,fill=90,width=3) for q in([0,0,900,700],[1800,0,900,700],[0,1300,700,545],[1800,1300,1100,545])]); s=guarda(tinta(a,cv2.GaussianBlur(L,(0,0),2),(.16,.10,.05)),'sobre.png'); ps=mpapel(s,.5)
    rejilla('sobre',60,40,lambda u,q:(.28*(u-.5),.20*(q-.5),.004+.0016*ruido(u*4,q*3)),ps); malla('solapa',[(-.138,.0995,.0068),(.138,.0995,.0068),(.012,-.010,.0082),(-.012,-.010,.0082)],[(0,3,2,1)],ps,[(0.01,.99),(.99,.99),(.54,.45),(.46,.45)])
    caja((.05,.02,.0012),(.40,.30,.002),mpapel(guarda(papel(1400,1000,(.52,.40,.24),.9),'carta.png')),0,(0,0,.3))
    ra=.036
    def f(u,q):
        a=u*2*math.pi; bo=1+.11*ruido(math.cos(a)*1.3,math.sin(a)*1.3,2)+.05*ruido(math.cos(a)*4,math.sin(a)*4,5)+(.16*max(0,ruido(math.cos(a)*2.2,math.sin(a)*2.2,9.))); rr=ra*bo*q; x=rr*math.cos(a); y=rr*math.sin(a); p=q; z=.0062*(1-max(0,(p-.80)/.20)**2.2) if p>.8 else .0062
        anillo=.0016*math.exp(-((p-.80)/.07)**2)*k; hund=-.0021*k/(1+math.exp((p-.74)/.018)); sx=x/(ra*.69); sy=y/(ra*.69); e=0
        if abs(sx)<1.2 and abs(sy)<1.2 and p<.76: i=int((.5-sy*.5*.82)*n); j=int((.5+sx*.5*.82)*n); e=m[i,j] if 0<=i<n and 0<=j<n else 0
        flu=.0010*(1-k)*math.sin(p*7+2*ruido(x*60,y*60,1))+.0005*ruido(x*130,y*130)
        return (x,y+.004,.0070+z+anillo+hund+.0030*e*k**1.5+flu)
    ce=mat('lacre',(.60,.33,.018),(.36,.16,.008),rug=.20,rug2=.36,esc=20,bump=.12,sss=.25,dist=.0006); rejilla('sello',720,330,f,ce,cerrada=True); 
    for q,(x,y,s) in enumerate(((.052,-.018,.006),(.061,-.030,.0035),(-.047,.030,.0045))): esf((x,y,.0062),s,ce,(1,.9,.32))
    vela(-.085,.082,.42,.085); luz('AREA',(.11,.12,.045),(0,0,.012),.11,(1,.74,.42),.03); luz('AREA',(.3,-.2,.2),(0,0,0),.25,(.4,.55,1),.12)
    camara((.030,-.118,.150),(.0015,.0035,.010),50,(0,0,.013),3.6,4); saca('lacre%d'%round(k*100),prof=k==1)
if v=='mano':
    nueva((.02,.018,.016),.05); mesa(); bpy.ops.import_scene.gltf(filepath=G3D+'/mod/package/dist/profiles/generic-hand/left.glb'); ob=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>300][-1]; print('HAND',ob.name,len(ob.data.vertices),[tuple(round(q,3) for q in ob.matrix_world@Vector(c)) for c in ob.bound_box][::6],[b.name for b in (bpy.data.objects[ob.parent.name].pose.bones if ob.parent and ob.parent.type=='ARMATURE' else [])][:30])
    if ARG.get('i'): sys.exit()
    # palma hacia arriba, sobre la mesa; tinta fresca
    ar=bpy.data.objects[ob.parent.name] if ob.parent else None; bw=lambda n: (ar.matrix_world@ar.pose.bones[n].head) if ar else None
    if ar:
        bpy.context.view_layer.objects.active=ar; s=float(ARG.get('sg',1))
        for d,g in(('index',8),('middle',11),('ring',15),('pinky',19)):
            for fa,kk in(('proximal',1.),('intermediate',1.5),('distal',1.)):
                b=ar.pose.bones[f'{d}-finger-phalanx-{fa}']; b.rotation_mode='XYZ'; b.rotation_euler=(math.radians(-g*kk*s),0,0)
        bpy.context.view_layer.update()
    W=bw('wrist'); MI=bw('middle-finger-phalanx-proximal'); IN=bw('index-finger-phalanx-proximal'); PI_=bw('pinky-finger-phalanx-proximal'); yv=(MI-W).normalized(); xv=(IN-PI_); xv=(xv-yv*xv.dot(yv)).normalized(); zv=xv.cross(yv)
    if ARG.get('fl','1')=='1': zv=-zv
    xv=yv.cross(zv); C=W.lerp(MI,.60)+xv*.013; M=Matrix((xv,yv,zv)).to_4x4(); T=Matrix.Translation((0,0,.032))@Matrix.Scale(1.0,4)@M@Matrix.Translation(-C); raiz=ar or ob
    while raiz.parent: raiz=raiz.parent
    raiz.matrix_world=T@raiz.matrix_world; bpy.context.view_layer.update()
    md=ob.modifiers.new('sub','SUBSURF'); md.levels=3; md.render_levels=3; liso(ob)
    n=1400; m=signo.mascara(n,m=.60,rug=1.6,sem=9); m=cv2.remap(m,*[a.astype(np.float32) for a in (lambda F1,F2,X,Y:(X+(F1-.5)*34,Y+(F2-.5)*34))(fr(n,n,.7),fr(n,n,.7),*np.meshgrid(np.arange(n),np.arange(n)))],cv2.INTER_LINEAR); co=cv2.GaussianBlur(m,(0,0),3)*np.clip(.55+.75*fr(n,n,.8,10),0,1)
    for _ in range(26): x,y=r.integers(300,1100,2); cv2.circle(co,(int(x),int(y)),int(r.integers(2,7)),float(r.uniform(.4,.9)),-1,cv2.LINE_AA)
    cv2.imwrite(B+'tinta.png',np.clip(co,0,1)*255)
    g=np.full((n,n),.5,np.float32); P=lambda *q:(signo.spl([(a*n,b*n) for a,b in q])*1).astype(np.int32)
    for q,w in((P((.86,.30),(.62,.36),(.46,.52),(.42,.72),(.46,.95)),9),(P((.84,.34),(.62,.44),(.40,.52),(.20,.56)),7),(P((.16,.33),(.34,.36),(.54,.30),(.66,.18)),8),(P((.52,.92),(.50,.70),(.53,.48)),4)): cv2.polylines(g,[q.reshape(-1,1,2)],False,0.,w,cv2.LINE_AA)
    for _ in range(150):
        x,y=r.uniform(0,n,2); a=r.normal(.5,.9); L=r.uniform(30,150); cv2.line(g,(int(x),int(y)),(int(x+L*math.cos(a)),int(y+L*math.sin(a))),float(r.uniform(.30,.44)),int(r.integers(1,4)),cv2.LINE_AA)
    g=cv2.GaussianBlur(g,(0,0),2.2); Y,X=np.mgrid[0:n,0:n]; cre=np.sin((X*.8+Y*.35+60*fr(n,n,.6))*.62)*.035; cv2.imwrite(B+'palma.png',np.clip(g+cre+(fr(n,n,.95,11)-.5)*.12,0,1)*255)
    em=bpy.data.objects.new('em',None); bpy.context.collection.objects.link(em); em.location=(0,0,0); em.scale=(.038,.038,.038); bpy.context.view_layer.update()
    sk=bpy.data.materials.new('piel'); sk.use_nodes=True; nt=sk.node_tree; p=nt.nodes['Principled BSDF']; tc=N(nt,'TexCoord'); tc.object=em; mp=N(nt,'Mapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(.5,.5,.5); nt.links.new(tc.outputs['Object'],mp.inputs[0])
    def im(q,cs='Non-Color'): t=N(nt,'TexImage'); t.image=bpy.data.images.load(B+q); t.image.colorspace_settings.name=cs; t.extension='CLIP'; nt.links.new(mp.outputs[0],t.inputs[0]); return t
    ti=im('tinta.png'); pl=im('palma.png'); no=N(nt,'TexNoise'); no.inputs['Scale'].default_value=38; no.inputs['Detail'].default_value=8; nt.links.new(tc.outputs['Generated'],no.inputs[0]); co=rampa(nt,no.outputs[0],(.32,(.40,.17,.11)),(.68,(.62,.36,.25))); mx=N(nt,'Mix'); mx.data_type='RGBA'; nt.links.new(ti.outputs[0],mx.inputs[0]); nt.links.new(co,mx.inputs[6]); mx.inputs[7].default_value=(.62,.36,.012,1); nt.links.new(mx.outputs[2],p.inputs['Base Color']); p.inputs['Subsurface Weight'].default_value=.22; p.inputs['Subsurface Radius'].default_value=(1,.35,.2); p.inputs['Subsurface Scale'].default_value=.004
    rr=N(nt,'MapRange'); rr.inputs['To Min'].default_value=.50; rr.inputs['To Max'].default_value=.12; nt.links.new(ti.outputs[0],rr.inputs[0]); nt.links.new(rr.outputs[0],p.inputs['Roughness']); b1=N(nt,'Bump'); b1.inputs['Strength'].default_value=.8; b1.inputs['Distance'].default_value=.0022; nt.links.new(pl.outputs[0],b1.inputs['Height']); b2=N(nt,'Bump'); b2.inputs['Strength'].default_value=.7; b2.inputs['Distance'].default_value=.0009; nt.links.new(ti.outputs[0],b2.inputs['Height']); nt.links.new(b1.outputs[0],b2.inputs['Normal']); nt.links.new(b2.outputs[0],p.inputs['Normal']); pon(ob,sk)
    # puño oscuro y hojas manchadas debajo
    rejilla('manga',60,20,lambda u,w:((.040+.006*w)*math.cos(u*6.283)*(1+.08*ruido(u*8,w*3)),-.060-.12*w,.030+(.027+.006*w)*math.sin(u*6.283)*(1+.08*ruido(u*8,w*3+3))),mat('pano',(.02,.02,.026),rug=.9,esc=60,bump=.4,dist=.001))
    ps=mpapel(guarda(papel(1500,2100,(.80,.67,.44),.6),'hoja.png')); caja((.03,.03,.0015),(.21,.30,.002),ps,0,(0,0,-.18))
    luz('AREA',(.13,.20,.19),(0,0,.03),.75,(1,.68,.36),.035); luz('AREA',(-.25,-.02,.20),(0,0,.03),.24,(.42,.55,1),.08); camara((.018,-.135,.235),(.004,.012,.030),46,(0,0,.036),4,-4); saca('mano')
if v=='sello':
    k=int(ARG.get('k',0)); w=2000; h=2700; a=papel(w,h,(.76,.60,.36),.85); cx,cy,R0=1000,1270,800; m=np.zeros((h,w),np.float32)
    for q,g in((R0,15),(R0-22,4),(R0-150,10),(R0-168,3)): cv2.circle(m,(cx,cy),q,1,g,cv2.LINE_AA)
    Rh=R0-168; pt=[(cx+Rh*math.sin(i*math.pi/3),cy-Rh*math.cos(i*math.pi/3)) for i in range(6)]
    for T in((0,2,4),(1,3,5)):
        for d,g in((1,17),(.91,5)): cv2.polylines(m,[np.array([(cx+(pt[i][0]-cx)*d,cy+(pt[i][1]-cy)*d) for i in T],np.int32)],True,1,g,cv2.LINE_AA)
    le=Image.new('L',(w,h),0); tx='SIGILLVM · SALOMONIS · QVOD · CLAVDIT · ET · CVSTODIT · '; fo=F('cinzel-700.ttf',92)
    for i,c in enumerate(tx):
        an=i/len(tx)*2*math.pi; t=Image.new('L',(200,200),0); ImageDraw.Draw(t).text((100,100),c,font=fo,fill=255,anchor='mm'); t=t.rotate(-math.degrees(an),resample=Image.BICUBIC); X=cx+(R0-86)*math.sin(an); Y=cy-(R0-86)*math.cos(an); le.paste(255,(int(X-100),int(Y-100)),t)
    for i in range(6): # marcas menores en las puntas
        an=i*math.pi/3; X=cx+Rh*.74*math.sin(an); Y=cy-Rh*.74*math.cos(an); cv2.circle(m,(int(X),int(Y)),30,1,6,cv2.LINE_AA); cv2.circle(m,(int(X),int(Y)),7,1,-1,cv2.LINE_AA)
    d=ImageDraw.Draw(le)
    for j in range(5): d.text((cx,2230+j*84),['Non aperias quod clausum est.','Quod hic ligatur, non dormit.','Signum eius ne quaeras:','ipsum te quaeret.',''][j],font=TF(78),fill=225,anchor='mm')
    m=np.maximum(m,np.array(le)/255.); m=cv2.GaussianBlur(m,(0,0),1.2); a=tinta(a,m,(.05,.022,.012))
    # la figura encerrada, en tinta amarilla; en el segundo estado, su hueco
    Yy,Xx=np.mgrid[0:h,0:w].astype(np.float32); ux=(Xx-cx)/300; uy=(Yy-(cy-25))/300; uxr=ux+.03*(fr(h,w,.7)-.5); cap=((uxr/.22)**2+((uy+.80)/.27)**2<1)|((np.abs(uxr)<.20*np.clip((uy+1.16)/.5,0,1)**.7)&(uy<-.7)&(uy>-1.12)); cu=(np.abs(uxr)<.17+.17*np.clip((uy+.62)/.30,0,1)**.7-.05*np.clip(uy+.2,0,.6)+.10*np.clip(uy-.3,0,2))&(uy>-.64)&(uy<1.22+.07*np.sin(ux*29+1)+.05*np.sin(ux*71)+.16*(fr(h,w,.8,10)-.5)); fig=(cap|cu).astype(np.float32); cv2.imwrite(B+'fig.png',fig*255)
    if k==0:
        pl_=.62+.38*np.sin(ux*34+2.5*np.sin(uy*2.2))*np.clip(uy+.6,0,1); som=((uxr/.125)**2+((uy+.80)/.185)**2<1); f2=cv2.GaussianBlur(fig,(0,0),2)[:,:,None]; a=a*(1-f2*.93)+f2*.93*np.array([.50,.29,.03])*np.clip(pl_,.25,1)[:,:,None]; bo=cv2.morphologyEx(fig,cv2.MORPH_GRADIENT,np.ones((7,7)))[:,:,None]; a=a*(1-bo*.85)+np.array([.04,.02,.01])*bo*.85; s2=cv2.GaussianBlur(som.astype(np.float32),(0,0),3)[:,:,None]; a=a*(1-s2)+np.array([.012,.008,.006])*s2
    else: q=cv2.GaussianBlur(cv2.dilate(fig,np.ones((23,23))),(0,0),16)[:,:,None]; a=a*(1-np.clip(q*1.5,0,1)*.90)+np.array([.015,.008,.004])*np.clip(q*1.5,0,1)*.9
    tex=guarda(a,f'man{k}.png'); nueva((.02,.017,.013),.05); mesa(); S=.20; hh=S*h/w
    pp=mpapel(tex,.5); 
    if k: # hueco real en la hoja
        nt=pp.node_tree; p=nt.nodes['Principled BSDF']; cv2.imwrite(B+'alfa.png',255-fig*255); al=imagen(nt,B+'alfa.png','Non-Color'); nt.links.new(al.outputs[0],p.inputs['Alpha'])
    on=lambda u,q:((u-.5)*S,(q-.5)*hh,.010+.010*(2*abs(u-.5))**3+.012*max(0,q-.72)**1.5*3+.0022*ruido(u*3,q*4))
    rejilla('hoja',120,160,on,pp); caja((0,0,.0012),(.11,.12,.0006),negro()) if k else None
    # talismán de latón con el mismo sello, usado como pisapapeles
    la=mat('laton',(.60,.40,.15),(.20,.11,.04),rug=.3,rug2=.6,metal=1,esc=60,bump=.25,dist=.0006); X,Y,Zt=.086,-.118,.0165; cil((X,Y,Zt),.021,.003,la,n=64); t0=.0021
    for q in(.0195,.0150): tubo('aro',[(X+q*math.cos(u),Y+q*math.sin(u),Zt+t0) for u in np.linspace(0,6.2832,60)],.0007,la)
    for T in((0,2,4,0),(1,3,5,1)): tubo('tri',[(X+.0145*math.sin(i*math.pi/3+.2),Y+.0145*math.cos(i*math.pi/3+.2),Zt+t0) for i in T],.0008,la)
    tubo('cadena',[(X+.021+.004*math.sin(i*.5)+i*.0016,Y-.006-i*.0021-.01*math.sin(i*.2),.006) for i in range(40)],.0011,la); vela(-.135,.085,1.05,.10); vela(-.165,.045,.0,.06,False); luz('AREA',(.32,.1,.2),(0,0,0),.55,(.42,.55,1),.12)
    camara((.012,-.165,.385),(.0,-.004,.01),44,(0,0,.012),4.5,1.5); saca(f'sello{k}',prof=k==0)
