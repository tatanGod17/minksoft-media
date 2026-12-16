from figuras import *
import cv2
B='/root/rey/b/'; r=R(77); n=2048
def fr(h,w,b=.6,k=9,s=2):
    a=np.zeros((h,w),np.float32)
    for i in range(1,k): a+=cv2.resize(r.normal(size=(s**i+1,s**i+1)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*b**i
    return (a-a.min())/(a.max()-a.min())
# iris: fibras radiales en coordenadas polares
A,Rr=3600,900; f=np.zeros((Rr,A),np.float32)
for na,nr,am in((60,3,.5),(140,5,.8),(320,7,.9),(700,10,.7),(1400,16,.45)):
    g=r.normal(size=(nr,na)).astype(np.float32); g=np.hstack([g,g[:,:4]]); q=cv2.resize(g,(int(A*(na+4)/na),Rr),interpolation=cv2.INTER_CUBIC)[:,:A]; f+=am*(1-np.abs(q)/1.6)
f=(f-f.min())/(f.max()-f.min()); w=cv2.resize(r.normal(size=(6,40)).astype(np.float32),(A,Rr),interpolation=cv2.INTER_CUBIC)*14; J,I=np.meshgrid(np.arange(A),np.arange(Rr)); f=cv2.remap(f,((J+w*np.sin(I/120))%A).astype(np.float32),I.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
Y,X=np.mgrid[0:n,0:n].astype(np.float32); x=(X/n-.5)*2; y=(Y/n-.5)*2; rr=np.hypot(x,y); th=np.arctan2(y,x); F=cv2.remap(f,((th/2/np.pi%1)*A).astype(np.float32),np.clip(rr*(Rr-1),0,Rr-1).astype(np.float32),cv2.INTER_LINEAR); pu=.30
coll=pu+.17+.035*np.sin(th*9+1)+.03*np.sin(th*17)+.05*(fr(n,n)-.5); am=np.exp(-np.clip((rr-coll)/.10,0,9)**1.2)
c=np.array([.17,.135,.075])*(1-am[:,:,None])+np.array([.46,.22,.045])*am[:,:,None]; c=c*(.18+1.9*F[:,:,None]**1.7); 
for k in range(7): a=r.uniform(0,6.28); d=r.uniform(.55,.85); g=np.exp(-((x-d*np.cos(a))**2+(y-d*np.sin(a))**2)/.0035/(1+k*.2)); c*=1-.65*g[:,:,None]
for k in range(3): q=.62+.12*k; c*=(1-.16*np.exp(-((rr-q-.02*np.sin(th*3+k))/.012)**2))[:,:,None]
c*=(1-.93*np.clip((rr-.83)/.17,0,1)**1.3)[:,:,None]; c*=np.clip((rr-pu)/.022,0,1)[:,:,None]; cv2.imwrite(B+'iris.png',np.clip(c,0,1)[:,:,::-1]**(1/2.2)*255)
# esclerótica con venas finas
h2=2048; e=np.zeros((h2,h2,3),np.float32)+np.array([.60,.50,.43]); e*=(.82+.3*fr(h2,h2,.6))[:,:,None]; ve=np.zeros((h2,h2),np.float32)
def vena(p,a,l,g,k):
    for _ in range(int(l)):
        q=p+np.array([math.cos(a),math.sin(a)])*9; cv2.line(ve,tuple(p.astype(int).tolist()),tuple(q.astype(int).tolist()),float(min(1,.35+g*.12)),max(1,int(g)),cv2.LINE_AA); p=q; a+=r.normal(0,.20)
        if k and r.uniform()<.055: vena(p.copy(),a+r.choice([-1,1])*r.uniform(.4,.9),l*.5,g*.6,k-1)
for i in range(46): a=r.uniform(0,6.283); p=np.array([h2/2+math.cos(a)*1000,h2/2+math.sin(a)*1000]); vena(p,a+math.pi+r.normal(0,.3),r.uniform(25,62),r.uniform(1.5,4),3)
ve=cv2.GaussianBlur(ve,(0,0),1.6)[:,:,None]; e=e*(1-ve*.75)+np.array([.36,.035,.02])*ve*.75; cv2.imwrite(B+'escl.png',np.clip(e,0,1)[:,:,::-1]**(1/2.2)*255)
nueva((.02,.022,.028),.10); IR=.50
def proy(nom,ruta,esc,rug=.25,bump=0):
    m=bpy.data.materials.new(nom); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; t=imagen(nt,ruta); nt.links.new(t.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rug; return m
# globo: rejilla polar mirando a -Y con UV planar
def polar(nom,rmax,fn,m,nu=128,nv=64):
    o=rejilla(nom,nu,nv,fn,m,cerrada=False); l=o.data.uv_layers[0].data
    for p_ in o.data.polygons:
        for i in p_.loop_indices: v=o.data.vertices[o.data.loops[i].vertex_index].co; l[i].uv=(.5+v.x/rmax/2,.5+v.z/rmax/2)
    return o
me=proy('escl',B+'escl.png',1,.22); me.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.25; me.node_tree.nodes['Principled BSDF'].inputs['Subsurface Scale'].default_value=.08
polar('globo',1.0,lambda u,w:((lambda a,q:(q*math.cos(a),-math.sqrt(max(0,1-q*q)),q*math.sin(a)))(u*6.28319,IR*.96+(1-IR*.96)*w)),me)
def ir(u,w): a=u*6.28319; q=IR*w; return (q*math.cos(a),-.835+.05*(1-w)-.0,q*math.sin(a))
polar('iris',IR,ir,proy('iris',B+'iris.png',1,.5))
co=bpy.data.materials.new('cornea'); co.use_nodes=True; nt=co.node_tree; nt.nodes.clear(); tr=N(nt,'BsdfTransparent'); gl=N(nt,'BsdfAnisotropic' if False else 'BsdfGlossy'); gl.inputs['Roughness'].default_value=.012; fs=N(nt,'Fresnel'); fs.inputs[0].default_value=1.42; mx=N(nt,'MixShader'); ou=N(nt,'OutputMaterial'); bn=N(nt,'TexNoise'); bn.inputs['Scale'].default_value=7; bp=N(nt,'Bump'); bp.inputs['Strength'].default_value=.06; bp.inputs['Distance'].default_value=.02; nt.links.new(bn.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],gl.inputs['Normal']); nt.links.new(fs.outputs[0],mx.inputs[0]); nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(gl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],ou.inputs[0])
def cor(u,w): a=u*6.28319; q=1.0*w; b=-math.sqrt(max(0,1.004**2-q*q)); bul=.135*max(0,1-(q/(IR*1.12))**2)**1.35; return (q*math.cos(a),b-bul,q*math.sin(a))
rejilla('cornea',160,120,lambda u,w:cor(1-u,w),co)
# párpados
pi=mat('piel',(.34,.215,.165),(.20,.11,.085),rug=.40,rug2=.62,esc=5,bump=.55,besc=34,sss=.25,dist=.012)
nt=pi.node_tree; p=nt.nodes['Principled BSDF']; bb=[q for q in nt.nodes if q.type=='BUMP'][0]; vo=N(nt,'TexVoronoi'); vo.inputs['Scale'].default_value=30; tc=[q for q in nt.nodes if q.type=='TEX_COORD'][0]; nt.links.new(tc.outputs['Object'],vo.inputs['Vector']); b2=N(nt,'Bump'); b2.inputs['Strength'].default_value=.5; b2.inputs['Distance'].default_value=.010; nt.links.new(vo.outputs[0],b2.inputs['Height']); nt.links.new(bb.outputs[0],b2.inputs['Normal']); nt.links.new(b2.outputs[0],p.inputs['Normal'])
hu=bpy.data.materials.new('humedo'); hu.use_nodes=True; q=hu.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=(.50,.22,.17,1); q.inputs['Roughness'].default_value=.12; q.inputs['Subsurface Weight'].default_value=.3; q.inputs['Subsurface Scale'].default_value=.05
ZU=lambda x:.50*max(0,1-(abs(x-.05)/1.42)**2.2)**.8; ZL=lambda x:-.47*max(0,1-(abs(x+.05)/1.42)**2.2)**.8
def parp(s):
    Z=ZU if s>0 else ZL
    def f(u,w):
        x=-1.25+2.5*u; z0=Z(x); ph0=math.asin(max(-.95,min(.95,z0/math.sqrt(max(.05,1.07**2-x*x*.8))))); 
        if w<.06: t=w/.06; Rr=1.005+.085*math.sin(t*math.pi/2); ph=ph0+s*.018*(1-math.cos(t*math.pi/2))
        else:
            t=(w-.06)/.94; ph=ph0+s*(.018+t*1.75); gr=.10*math.exp(-((t-(.34 if s>0 else .42))/.07)**2)*(1 if s>0 else .45); Rr=1.09+.05*math.sin(min(1,t/.3)*math.pi)*(.6)-gr+.62*max(0,t-.34)**1.1
            Rr+=.0075*math.sin(t*70+4*ruido(x*2,t*3))*math.exp(-t*2.5)+.018*ruido(x*3,t*5,s)
        k=math.sqrt(max(.05,1-(x*.80/Rr)**2)); return (x,-Rr*k*math.cos(ph),Rr*k*math.sin(ph)+(z0-1.0*math.sin(ph0)*k)*0)
    rejilla('parpado',260,200,f,pi); rejilla('borde',200,6,lambda u,w:f(u,w*.055),hu)
    P=[f(u,.004) for u in np.linspace(.03,.97,90)]; tubo('lagrima',[(a,b+.008,c-s*.006) for a,b,c in P],.013,co)
    pe=mat('pestana',(.012,.008,.006),rug=.35,bump=0); nn=95 if s>0 else 60
    for i in range(nn):
        u=.06+.88*(i+r.uniform(-.4,.4))/nn; a=np.array(f(u,.045)); L=(.50 if s>0 else .26)*r.uniform(.6,1.1); ab=(a[0])*.55+r.normal(0,.10)+.10*math.sin(i*1.9); Q=[]
        for t in np.linspace(0,1,9): Q.append((a[0]+ab*L*t*1.1,a[1]-L*(.95*t-.30*t*t),a[2]+s*L*(-.16*t+.95*t*t)*(1 if s>0 else .9)))
        tubo('pest',Q,.0085,pe,r=np.linspace(1,.12,9),res=2)
parp(1); parp(-1)
luz('AREA',(-1.5,-2.6,1.9),(0,-1,0),46,(1,.72,.40),.30,ty=.7); luz('AREA',(2.4,-1.8,.2),(0,-1,0),13,(.40,.55,1),.6); luz('AREA',(0,-2.2,-2.4),(0,-1,0),5,(1,.6,.3),.8)
camara((.02,-4.35,.10),(.02,-.9,.04),66,(0,-.90,.1),5.6); saca('ojo')
