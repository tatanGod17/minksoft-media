import bpy,bmesh,math,sys,os,time,numpy as np
from mathutils import Vector,Matrix,noise
AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI); import signo
G3D=os.path.expanduser(os.environ.get('G3D','~/g3d')); TMP=G3D+'/tmp/'; OUT=G3D+'/out/'; [os.makedirs(q,exist_ok=True) for q in (TMP,OUT)]; R=np.random.default_rng
ARG=dict(a.split('=') for a in sys.argv[1:] if '=' in a); PCT=float(ARG.get('p',25)); MU=int(ARG.get('s',24))
# variaciones que valen para CUALQUIER escenario, sin tocar su código (ver LEEME.md)
TONOS=dict(normal=(1,1,1),frio=(.55,.78,1.25),luna=(.40,.58,1.0),rojo=(1.3,.30,.18),verde=(.55,1.05,.62),sepia=(1.15,.92,.62),gris=(.85,.85,.85)); TONO=TONOS[ARG.get('tono','normal')]; KLUZ=float(ARG.get('luz',1)); KNIE=float(ARG.get('niebla',1))
def _xyz(k): return tuple(float(q) for q in ARG[k].split(',')) if k in ARG else None
def nueva(cielo=(0,0,0),fuerza=0):
    cielo=tuple(a*b for a,b in zip(cielo,TONO)); fuerza*=KLUZ
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=MU; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=12; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=1188; s.render.resolution_y=2112; s.render.resolution_percentage=int(PCT); s.render.use_persistent_data=True; s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*cielo,1); b.inputs[1].default_value=fuerza; return s
def N(nt,t,**k):
    n=nt.nodes.new('ShaderNode'+t)
    for a,v in k.items():
        if a.startswith('i_'):
            q=a[2:]; q=int(q) if q.isdigit() else q.replace('_',' '); n.inputs[q].default_value=v
        else: setattr(n,a,v)
    return n
def rampa(nt,ent,*pares):
    r=N(nt,'ValToRGB'); e=r.color_ramp.elements
    while len(e)<len(pares): e.new(.5)
    for q,(p,c) in zip(e,pares): q.position=p; q.color=(*c,1) if len(c)==3 else c
    nt.links.new(ent,r.inputs[0]); return r.outputs[0]
def mat(nombre,c1,c2=None,rug=.6,esc=4,det=8,bump=.15,metal=0,onda=None,spec=.5,sss=0,sheen=0,estira=(1,1,1),rug2=None,coord='Object',besc=None,dist=.02):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; tc=N(nt,'TexCoord'); mp=N(nt,'Mapping'); mp.inputs['Scale'].default_value=estira; nt.links.new(tc.outputs[coord],mp.inputs[0])
    n=N(nt,'TexNoise'); n.inputs['Scale'].default_value=esc; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=.62; nt.links.new(mp.outputs[0],n.inputs['Vector']); h=n.outputs[0]
    if onda:
        w=N(nt,'TexWave'); w.inputs['Scale'].default_value=onda; w.inputs['Distortion'].default_value=5; w.inputs['Detail'].default_value=4; nt.links.new(mp.outputs[0],w.inputs['Vector']); x=N(nt,'Mix'); x.data_type='FLOAT'; x.inputs[0].default_value=.45; nt.links.new(h,x.inputs[2]); nt.links.new(w.outputs[1],x.inputs[3]); h=x.outputs[0]
    c2=c2 or tuple(q*.45 for q in c1); col=rampa(nt,h,(.3,c2),(.68,c1)); nt.links.new(col,p.inputs['Base Color']); p.inputs['Metallic'].default_value=metal; p.inputs['Specular IOR Level'].default_value=spec
    if rug2 is not None:
        rr=N(nt,'MapRange'); rr.inputs['To Min'].default_value=rug; rr.inputs['To Max'].default_value=rug2; nt.links.new(h,rr.inputs[0]); nt.links.new(rr.outputs[0],p.inputs['Roughness'])
    else: p.inputs['Roughness'].default_value=rug
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.5,.2,.1); p.inputs['Subsurface Scale'].default_value=.05
    if sheen: p.inputs['Sheen Weight'].default_value=sheen
    if bump:
        b=N(nt,'Bump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=dist
        if besc: n2=N(nt,'TexNoise'); n2.inputs['Scale'].default_value=besc; n2.inputs['Detail'].default_value=10; nt.links.new(mp.outputs[0],n2.inputs['Vector']); nt.links.new(n2.outputs[0],b.inputs['Height'])
        else: nt.links.new(h,b.inputs['Height'])
        nt.links.new(b.outputs[0],p.inputs['Normal'])
    return m
def emis(nombre,c,f):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); e=N(nt,'Emission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=f; o=N(nt,'OutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0]); return m
def negro():
    m=emis('negro',(0,0,0),0); return m
def imagen(nt,ruta,cs='sRGB',coord='UV',ext='EXTEND'):
    t=N(nt,'TexImage'); t.image=bpy.data.images.load(ruta,check_existing=True); t.image.colorspace_settings.name=cs; t.extension=ext; tc=N(nt,'TexCoord'); nt.links.new(tc.outputs[coord],t.inputs[0]); return t
def pon(o,m):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def liso(o):
    for p in o.data.polygons: p.use_smooth=True
    return o
def malla(nom,v,f,m=None,uv=None,suave=False):
    d=bpy.data.meshes.new(nom); d.from_pydata([tuple(map(float,q)) for q in v],[],f); d.update(); o=bpy.data.objects.new(nom,d); bpy.context.collection.objects.link(o)
    if uv is not None:
        l=d.uv_layers.new(name='uv')
        for p in d.polygons:
            for i in p.loop_indices: l.data[i].uv=uv[d.loops[i].vertex_index]
    if suave: liso(o)
    return pon(o,m)
def rejilla(nom,nu,nv,fn,m=None,cerrada=False,suave=True,quita=None):
    v=[];uv=[]
    for j in range(nv+1):
        for i in range(nu+(0 if cerrada else 1)): u,w=i/nu,j/nv; v.append(fn(u,w)); uv.append((u,w))
    k=nu if cerrada else nu+1; f=[]
    for j in range(nv):
        for i in range(nu):
            a,b=j*k+i,j*k+(i+1)%k
            if quita and quita((i+.5)/nu,(j+.5)/nv): continue
            f.append((a,b,b+k,a+k))
    return malla(nom,v,f,m,uv,suave)
def caja(c,d,m=None,bis=0,rot=(0,0,0),seg=2):
    x,y,z=[q/2 for q in d]; o=malla('caja',[(a,b,e) for a in(-x,x) for b in(-y,y) for e in(-z,z)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); o.location=c; o.rotation_euler=rot
    if bis: b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=seg; b.limit_method='NONE'
    return o
_ME={}
def _prim(k,fn):
    if k not in _ME:
        b=bmesh.new(); fn(b); d=bpy.data.meshes.new('p'); b.to_mesh(d); b.free()
        for p in d.polygons: p.use_smooth=len(p.vertices)<5
        _ME[k]=d
    return _ME[k].copy()
def cil(c,r,h,m=None,r2=None,n=32,rot=(0,0,0)):
    r2=r if r2 is None else r2; o=bpy.data.objects.new('cil',_prim(('c',n,round(r2/r,4)),lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=1,radius2=r2/r,depth=1))); bpy.context.collection.objects.link(o); o.location=c; o.scale=(r,r,h); o.rotation_euler=rot; return pon(o,m)
def esf(c,r,m=None,esc=(1,1,1),n=48):
    o=bpy.data.objects.new('esf',_prim(('e',n),lambda b:bmesh.ops.create_uvsphere(b,u_segments=n,v_segments=n//2,radius=1))); bpy.context.collection.objects.link(o); o.location=c; o.scale=[r*q for q in esc]; return pon(o,m)
def tubo(nom,P,radio,m=None,r=None,res=6):
    c=bpy.data.curves.new(nom,'CURVE'); c.dimensions='3D'; c.bevel_depth=radio; c.bevel_resolution=res; s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for i,q in enumerate(P): s.points[i].co=(*q,1); s.points[i].radius=1 if r is None else float(r[i])
    c.use_fill_caps=True; o=bpy.data.objects.new(nom,c); bpy.context.collection.objects.link(o); c.materials.append(m) if m else None; return o
def mira(o,a): o.rotation_euler=(Vector(a)-Vector(o.location)+Vector((1e-4,1e-4,0))).to_track_quat('-Z','Y').to_euler()
def luz(t,c,a,e,col=(1,1,1),tam=1,cono=60,mezcla=.5,ty=None):
    d=bpy.data.lights.new('l',t); d.energy=e*KLUZ; d.color=tuple(min(1,a*b) for a,b in zip(col,TONO))
    if t=='AREA':
        d.size=tam
        if ty: d.shape='RECTANGLE'; d.size_y=ty
    elif t=='SPOT': d.spot_size=math.radians(cono); d.spot_blend=mezcla; d.shadow_soft_size=tam
    else: d.shadow_soft_size=tam
    o=bpy.data.objects.new('l',d); bpy.context.collection.objects.link(o); o.location=c; mira(o,a) if a else None; return o
def camara(c,a,lente=35,foco=None,f=2.8,giro=0):
    c=_xyz('cam') or c; a=_xyz('mira') or a; lente=float(ARG.get('lente',lente)); giro=float(ARG.get('giro',giro)); foco=_xyz('foco') or (foco if 'cam' not in ARG else None)
    d=bpy.data.cameras.new('c'); d.sensor_fit='VERTICAL'; d.sensor_height=36; d.lens=lente; o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); o.location=c; mira(o,a); o.rotation_euler.rotate_axis('Z',math.radians(giro)); bpy.context.scene.camera=o; d.clip_end=2000; d.clip_start=.005
    if foco: d.dof.use_dof=True; d.dof.focus_distance=(Vector(foco)-Vector(c)).length if hasattr(foco,'__len__') else foco; d.dof.aperture_fstop=f
    return o
def humo(dens=.02,col=(1,1,1),c=(0,0,0),d=(50,50,50),an=.3):
    o=caja(c,d); m=bpy.data.materials.new('h'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); v=N(nt,'VolumeScatter'); v.inputs['Density'].default_value=dens*KNIE; v.inputs['Color'].default_value=(*col,1); v.inputs['Anisotropy'].default_value=an; q=N(nt,'OutputMaterial'); nt.links.new(v.outputs[0],q.inputs['Volume']); pon(o,m); return o
def _guarda(nom):
    s=bpy.context.scene; r=OUT+nom+'.exr'; s.render.filepath=r; t=time.time(); bpy.ops.render.render(write_still=True); im=bpy.data.images.load(r); im.colorspace_settings.name='Non-Color'; a=np.empty(len(im.pixels),np.float32); im.pixels.foreach_get(a); w,h=im.size; a=a.reshape(h,w,-1)[::-1,:,:3]; bpy.data.images.remove(im); os.remove(r); np.save(OUT+nom+'.npy',a.astype(np.float16)); print(nom,a.shape,'%.0f s'%(time.time()-t),flush=True); return a
def _aux(fn):
    s=bpy.context.scene; c=s.cycles; vl=bpy.context.view_layer; v=(c.samples,c.use_denoising,c.use_adaptive_sampling); c.samples=4; c.use_denoising=False; c.use_adaptive_sampling=False; dof=s.camera.data.dof.use_dof; s.camera.data.dof.use_dof=False; w=s.world.node_tree.nodes['Background'].inputs[1]; f=w.default_value; lk=list(w.links); w.default_value=0; fn(vl); vl.material_override=None; w.default_value=f; s.camera.data.dof.use_dof=dof; c.samples,c.use_denoising,c.use_adaptive_sampling=v

def saca(nom,prof=True,mas={}):
    """color lineal + profundidad (distancia a cámara) + máscaras. n=otro_nombre para no pisar el original"""
    nom=ARG.get('n',nom)
    a=_guarda(nom); hid=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('h') and not o.hide_render and len(o.data.polygons)==6 and o.data.materials[0].node_tree.nodes.get('Volume Scatter')]
    for o in hid: o.hide_render=True
    def pr(vl):
        if prof:
            m=bpy.data.materials.get('_z')
            if not m:
                m=emis('_z',(1,1,1),1); nt=m.node_tree; cd=N(nt,'CameraData'); e=[n for n in nt.nodes if n.type=='EMISSION'][0]; nt.links.new(cd.outputs['View Z Depth'],e.inputs[1])
            vl.material_override=m; _guarda(nom+'_z')
        for k,L in mas.items():
            m=bpy.data.materials.get('_m'+k)
            if not m:
                m=emis('_m'+k,(1,1,1),1); nt=m.node_tree; oi=N(nt,'ObjectInfo'); e=[n for n in nt.nodes if n.type=='EMISSION'][0]; nt.links.new(oi.outputs['Object Index'],e.inputs[1])
            for o in bpy.data.objects: o.pass_index=0
            for o in L: o.pass_index=1
            vl.material_override=m; _guarda(nom+'_m_'+k)
    _aux(pr)
    for o in hid: o.hide_render=False
    return a
