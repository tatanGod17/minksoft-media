from figuras import *
import cv2
def cielo_tex():
    # cielo ocre con nubes lentas y estrellas negras; tres trazos y un punto de esas estrellas forman el Signo
    w,h=3000,2000; r=R(11); y=np.linspace(0,1,h)[:,None]; base=np.array([.95,.62,.16])*(.10+.95*np.exp(-((1-y)/.42)**2))[:,:,None]+np.array([.10,.055,.012])*(1-y)[:,:,None]
    base=np.repeat(base,w,1) if base.shape[1]==1 else base; n=np.zeros((h,w),np.float32)
    for k in range(1,8): g=r.normal(size=(2**k+2,2**k+3)).astype(np.float32); n+=cv2.resize(g,(w*1,h*3),interpolation=cv2.INTER_CUBIC)[h:2*h]*.62**k
    n=(n-n.min())/(n.max()-n.min()); base*=(.35+1.15*n[:,:,None]**1.3)
    def estrella(x,yy,s):
        x,yy=int(x),int(yy); R0=int(s*9); Y,X=np.mgrid[max(0,yy-R0):min(h,yy+R0),max(0,x-R0):min(w,x+R0)]; d=np.hypot(X-x,Y-yy); a=1-np.clip((s-d)/1.5+.5,0,1); halo=1+.55*np.exp(-((d-s*1.25)/(s*.75))**2); base[Y[:,0][0]:Y[:,0][-1]+1,X[0][0]:X[0][-1]+1]*=(a*halo)[:,:,None]
    cx,cy,e=1212,1395,118
    for i in range(560):
        sx,sy=r.uniform(30,w-30),r.uniform(0,h*.93)
        if np.hypot(sx-cx,sy-cy)>e*1.12 or r.uniform()<.16: estrella(sx,sy,r.choice([1.5,2.1,2.8,3.8,5.2],p=[.34,.3,.2,.11,.05]))
    for P,wd in signo.trazos():
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; m=max(4,int(L[-1]/.26))
        for q in np.linspace(0,L[-1],m): i=min(len(P)-1,np.searchsorted(L,q)); estrella(cx+P[i,0]*e+r.normal(0,2.5),cy-P[i,1]*e+r.normal(0,2.5),1.5+26*wd[i]*r.uniform(.65,1.15))
    x,yy,_=signo.PUNTO; estrella(cx+x*e,cy-yy*e,4); np.save('/root/rey/b/cielo.npy',base.astype(np.float32)); return base.astype(np.float32)
def cielo_obj(a,y=240,w=420,z0=-6,f=1.0):
    h=w*a.shape[0]/a.shape[1]; im=bpy.data.images.new('cielo',a.shape[1],a.shape[0],float_buffer=True); im.colorspace_settings.name='Non-Color'; b=np.ones((*a.shape[:2],4),np.float32); b[:,:,:3]=a[::-1]; im.pixels.foreach_set(b.ravel()); im.pack(); m=emis('cielo',(1,1,1),f); nt=m.node_tree; t=N(nt,'TexImage'); t.image=im; e=[n for n in nt.nodes if n.type=='EMISSION'][0]; nt.links.new(t.outputs[0],e.inputs[0]); return malla('cielo',[(-w/2,y,z0),(w/2,y,z0),(w/2,y,z0+h),(-w/2,y,z0+h)],[(0,1,2,3)],m,[(0,0),(1,0),(1,1),(0,1)])
def torre(x,y,h,w,m,r,ar):
    L=[caja((x,y,h*.5-1),(w,w,h),m)]; z=h-1; a=w
    for k in range(int(r.integers(1,4))): a*=r.uniform(.55,.8); q=h*r.uniform(.10,.26); L.append(caja((x,y,z+q/2),(a,a,q),m)); z+=q
    L.append(cil((x,y,z+h*.11),a*.62,h*.22,m,.02,n=8))
    for _ in range(int(r.integers(1,4))): s=r.choice([-1,1]); zz=r.uniform(.35,.8)*h; L.append(cil((x+s*w*.5,y-w*.4,zz),w*.16,h*r.uniform(.12,.3),m,n=8)); L.append(cil((x+s*w*.5,y-w*.4,zz+h*.2),w*.18,h*.12,m,.01,n=8))
    return L
if __name__=='__main__':
    nueva((.30,.18,.05),.10); a=cielo_tex(); ci=cielo_obj(a,f=1.15); r=R(4)
    ne=mat('silueta',(.020,.015,.010),rug=.9,esc=.3,bump=0)
    for i in range(34): # ciudad lejana en la otra orilla
        x=r.uniform(-75,75); hh=r.uniform(9,26)*(1.35 if abs(x-18)<16 else .8); torre(x,r.uniform(110,170),hh,r.uniform(2.5,6),ne,r,0)
    humo(.0042,(1,.78,.42),(0,95,20),(260,150,46),.5)
    ag=bpy.data.materials.new('agua'); ag.use_nodes=True; nt=ag.node_tree; p=nt.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.002,.002,.002,1); p.inputs['Roughness'].default_value=.018; p.inputs['IOR'].default_value=1.55; p.inputs['Specular IOR Level'].default_value=1; tc=N(nt,'TexCoord'); mp=N(nt,'Mapping'); mp.inputs['Scale'].default_value=(1,.42,1); n=N(nt,'TexNoise'); n.inputs['Scale'].default_value=1.5; n.inputs['Detail'].default_value=3; b=N(nt,'Bump'); b.inputs['Strength'].default_value=.10; b.inputs['Distance'].default_value=.035; nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs[0]); nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal'])
    W=malla('agua',[(-200,-3,0),(200,-3,0),(200,230,0),(-200,230,0)],[(0,1,2,3)],ag)
    # orilla de enfrente: franja de tierra y árboles muertos, sin nadie
    ti=mat('tierra',(.05,.035,.022),rug=.95,esc=3,bump=.8,dist=.1); rejilla('orilla',220,12,lambda u,w:(-30+60*u,15.2+w*7,-.10+.30*math.sin(min(1,w*2)*math.pi/2)+.16*noise.noise(Vector((u*60,w*5,1)))),ti)
    def rama(P,d,l,g,n):
        Q=[P]; v=Vector(d)
        for _ in range(5): v=(v+Vector(r.normal(0,.16,3))).normalized(); Q.append(Q[-1]+v*l/5)
        tubo('rama',Q,g,ne,r=np.linspace(1,.45,6),res=2)
        if n:
            for _ in range(3): k=int(r.integers(2,6)); rama(Q[k],(v+Vector(r.normal(0,.6,3))+Vector((0,0,.25))).normalized(),l*.62,g*.5,n-1)
    for x,y,h in((-4.1,16.6,2.6),(4.9,17.4,3.1),(7.6,16.5,2.0),(-7.4,17.8,2.8)): rama(Vector((x,y,.1)),(0,0,1),h*.6,.07,3)
    for i in range(90): x=r.uniform(-12,12); tubo('junco',[(x,15.4+r.uniform(0,.8),0),(x+r.normal(0,.08),15.6,r.uniform(.25,.7))],.008,ne,res=1)
    # muelle en primer plano
    mad=mat('muelle',(.085,.066,.048),(.012,.009,.007),rug=.30,rug2=.8,esc=9,bump=.8,estira=(.7,9,3),dist=.012)
    for i in range(11): y=-1.6+i*.235; caja((r.normal(0,.02),y,.30+r.normal(0,.006)),(1.36+r.normal(0,.05),.205,.055),mad,.008,(0,0,r.normal(0,.012)))
    for y in(.72,):
        for l in(-1,1): cil((l*.72,y,.25),.065,1.2+.2*r.uniform(),mad,n=20)
    # la figura: solo existe para el agua
    e,L=rey(.30,15.0 if ARG.get('v')!='b' else 9.6,2.9,0,tela_mat('tr',(.95,.60,.06),(.45,.25,.03)),nu=200,nv=80)
    for o in L: o.visible_camera=False; o.visible_shadow=False; o.visible_diffuse=False; o.visible_volume_scatter=False
    if ARG.get('v')=='0':
        for o in L: o.hide_render=True
    k=luz('SPOT',(1.5,2 if ARG.get('v')!='b' else -1,3.2),(.35,15 if ARG.get('v')!='b' else 9.6,1.5),5200 if ARG.get('v')!='b' else 1700,(1,.78,.42),.3,13 if ARG.get('v')!='b' else 26,1)
    if ARG.get('v')=='0': k.hide_render=True
    luz('AREA',(-5,8,9),(0,2,0),260,(1,.72,.35),5)
    camara((0,-2.3,1.80),(0.12,14,.30),30)
    saca('lago'+{'0':'0','b':'b'}.get(ARG.get('v'),''),mas={'agua':[W]} if ARG.get('v') not in('0','b') else {},prof=ARG.get('v') not in('0','b'))
