from figuras import *
def butaca_malla(m,ma):
    """una butaca plegada, mira hacia +Y"""
    r=[]; r.append(rejilla('resp',14,14,lambda u,w:((u-.5)*.50,-.06-.10*w+.05*(2*u-1)**2*0+.028*math.cos((u-.5)*math.pi)*math.sin(math.pi*min(1,w*1.1)),.42+.58*w+.05*math.sin(u*math.pi)*w),m)); r.append(rejilla('dorso',8,8,lambda u,w:((u-.5)*.52,-.10-.10*w,.36+.64*w+.05*math.sin(u*math.pi)*w),ma)); r.append(caja((0,.045,.60),(.46,.10,.40),m,.04,(math.radians(-12),0,0),4)); r.append(tubo('marco',[(-.265,-.09,.36),(-.265,-.17,1.0),(-.13,-.175,1.045),(0,-.175,1.06),(.13,-.175,1.045),(.265,-.17,1.0),(.265,-.09,.36)],.016,ma))
    for l in(-1,1): r.append(caja((l*.285,.10,.64),(.055,.40,.035),ma,.012)); r.append(caja((l*.285,.06,.32),(.03,.26,.62),ma,.008))
    for o in r:
        if o.type!='MESH': bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='DESELECT')
    for o in r: o.select_set(True)
    bpy.context.view_layer.objects.active=r[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); return bpy.context.object
def telon(x0,x1,y,z0,z1,m,frec=2.1,amp=.17,sem=1,nu=560,nv=90,abre=0,suelto=.10,roto=True):
    r=R(sem); ph=r.uniform(0,6,6)
    def f(u,w):
        x=x0+(x1-x0)*u; q=x0+(x1-x0)*u; z=z0+(z1-z0)*w
        a=q*frec*2*math.pi/ max(.15,(1-abre)); s=math.sin(a+.8*math.sin(a*.37+ph[0])+.35*(1-w)*math.sin(q*1.7+ph[1])); s2=math.sin(a*2.3+ph[2])*.22
        return (x+.03*math.sin(a*.5+ph[3])*(1-w),y+amp*(.45+.55*(1-w)**.5)*(abs(s)**.8*(1 if s>0 else -1)+s2)+suelto*ruido(q*.5,w*1.4,sem),z+(.04*s if w<.02 else 0))
    ro=[max(0,ruido(i*.05,sem*3.3)-.18)*.22+max(0,ruido(i*.31,sem*7.))*.02 for i in range(nu)]
    return rejilla('telon',nu,nv,f,m,quita=(lambda u,w:w<ro[int(u*nu)%nu] or ruido(u*(x1-x0)*2.2,w*9,sem)>.62) if roto else None)
def moldura(P,m,ms,paso=.16,r=.05):
    tubo('mold',P,r*1.6,m); L=np.r_[0,np.cumsum([(Vector(P[i+1])-Vector(P[i])).length for i in range(len(P)-1)])]; me=None
    for q in np.arange(0,L[-1],paso):
        i=max(0,min(len(P)-2,np.searchsorted(L,q)-1)); a=(q-L[i])/max(1e-6,L[i+1]-L[i]); c=Vector(P[i]).lerp(Vector(P[i+1]),a)+Vector((0,-r*1.5,0))
        if me is None: o=esf(c,r*.85,ms,n=14); me=o.data
        else: o=bpy.data.objects.new('perla',me); bpy.context.collection.objects.link(o); o.location=c; o.scale=(r*.85,)*3
def sala(filas=9,col=13,abierto=0,publico=True,fondo=True,sem=3,luces=True,telones=True,yt=.55):
    r=R(sem); M={}; M['ama']=tela_mat('terciopelo',(.56,.33,.03),(.22,.115,.012),.7); M['rojo']=mat('butaca',(.10,.018,.014),(.035,.008,.007),rug=.72,esc=7,bump=.35,sheen=.3,besc=60,dist=.004); M['mad']=mat('madera',(.085,.045,.022),(.022,.011,.006),rug=.35,rug2=.7,esc=7,bump=.35,estira=(1,1,.2),dist=.006); M['oro']=mat('dorado',(.46,.29,.10),(.10,.055,.02),rug=.38,rug2=.75,metal=.8,esc=9,bump=.4,dist=.01); M['yeso']=mat('yeso',(.20,.15,.105),(.06,.042,.03),rug=.9,esc=1.6,bump=.5,dist=.02); M['tab']=mat('tablas',(.085,.055,.034),(.018,.011,.007),rug=.32,rug2=.75,esc=5,bump=.5,estira=(9,.5,1),dist=.008)
    inc=.055; M['inc']=inc; zs=lambda y:-1.0+(-y)*inc
    rejilla('suelo',4,4,lambda u,w:(-9+18*u,-16+16*w,zs(-16+16*w)),mat('alfombra',(.045,.012,.010),(.015,.006,.005),rug=.95,esc=14,bump=.5,dist=.01))
    if publico:
        b=butaca_malla(M['rojo'],M['mad']); b.location=(0,-40,0); M['butacas']=[]
        for j in range(filas):
            y=-2.6-j*.98
            for i in range(col):
                x=(i-(col-1)/2)*.60; x+=.45*(1 if x>0 else -1) if abs(x)>.05 else 0
                if abs((i-(col-1)/2))<.5: continue
                o=bpy.data.objects.new('b',b.data); bpy.context.collection.objects.link(o); o.location=(x,y,zs(y)); o.rotation_euler=(r.normal(0,.01),r.normal(0,.012),r.normal(0,.02)); M['butacas'].append(o)
    # escenario
    caja((0,3.9,-.55),(13,7.8,1.1),M['tab']); caja((0,-.03,-.5),(11,.08,1.04),M['mad'])
    for i in range(44): caja((-6.45+i*.3,3.9,.004),(.288,7.8,.02),M['tab'],.004)
    # embocadura
    A=4.1; HH=6.6; P=[(-A,0,-.0),(-A,0,HH-1.5)]+[(-A*math.cos(a),0,HH-1.5+1.5*math.sin(a)) for a in np.linspace(0,math.pi,40)[1:-1]]+[(A,0,HH-1.5),(A,0,0)]
    def muro(u,w):
        i=u*(len(P)-1); k=min(int(i),len(P)-2); a=Vector(P[k]).lerp(Vector(P[k+1]),i-k); s=Vector((a.x*3.2 if abs(a.x)>.5 else a.x*3.2,0,a.z if a.z<.1 else a.z+6*w+0)); c=a.lerp(Vector((a.x*2.6,0,a.z+5.5*max(0,a.z-.2)/HH)),w); return (c.x,-.05-.25*math.sin(math.pi*min(1,w*9))*0,c.z)
    rejilla('muro',len(P)-1,30,muro,M['yeso'],suave=False)
    for d,rr in((0,.11),(.34,.07),(.62,.10)): moldura([(x*(1+d/A),-.12,z+(d if z>HH-1.6 else 0)) for x,_,z in P],M['oro'],M['oro'],.19+rr*.6,rr*.62)
    for l in(-1,1): cil((l*(A+1.15),-.25,2.6),.30,6.2,M['yeso'],.25); cil((l*(A+1.15),-.25,5.85),.28,.5,M['oro'],.46); cil((l*(A+1.15),-.25,-.35),.42,.6,M['yeso'],.34)
    esf((0,-.22,HH+.45),.62,M['oro'],(1.25,.35,.8)); 
    if telones:
        if abierto<=0: telon(-A-.2,.02,yt,.02,HH+.6,M['ama'],sem=1); telon(-.02,A+.2,yt+.06,.02,HH+.6,M['ama'],sem=2)
        else: telon(-A-.3,-A+(A*(1-abierto)),yt,.02,HH+.6,M['ama'],sem=1,abre=.5,amp=.24); telon(A-(A*(1-abierto)),A+.3,yt,.02,HH+.6,M['ama'],sem=2,abre=.5,amp=.24)
        def gal(u,w): q=u*5; k=q%1; return (-A-.2+(2*A+.4)*u,yt-.28-.10*math.sin(u*90)-.05*math.sin(u*37),HH+.5-(1.15+.55*math.sin(k*math.pi))*(1-w))
        rejilla('cenefa',260,20,gal,M['ama'])
    if abierto: rejilla('fondo',220,30,lambda u,w:(-7+14*u,7.2+.16*math.sin(u*110),8*w),mat('negrotela',(.012,.010,.010),rug=.95,esc=5,bump=.2))
    # candilejas
    M['cand']=[]
    for i in range(9):
        x=-3.6+i*.9; o=rejilla('concha',16,8,lambda u,w:(x+.11*math.cos(math.pi*u)*(1-.15*w),.10-.05*math.sin(math.pi*u)*(1-w)-.02,.02+.17*w*math.sin(math.pi*u)**.4),M['oro']); M['cand'].append((x,.20,.10))
    # sala: muros laterales, palcos, fondo
    for l in(-1,1):
        rejilla('lat',6,6,lambda u,w:(l*(7.2+.0),-15+15*u,-1.2+11*w),M['yeso'])
        for k in range(3):
            y=-2.2-k*3.3
            for z in(2.1,5.0):
                def pal(u,w,y=y,z=z): a=(u-.5)*math.pi; return (l*(7.1-.95*math.cos(a)*(1+.12*math.sin(w*math.pi))),y+1.45*math.sin(a),z-.05+.95*w)
                rejilla('palco',40,10,pal,M['yeso']); moldura([pal(u,1.02) for u in np.linspace(0,1,24)],M['oro'],M['oro'],.22,.045); moldura([pal(u,.05) for u in np.linspace(0,1,24)],M['oro'],M['oro'],.3,.035); caja((l*7.15,y,z+1.35),(.1,2.1,2.5),negro()); rejilla('cort',60,8,lambda u,w:(l*(6.95),y-1.2+.55*u,z+.8+2.0*w),M['ama']) 
    if fondo:
        rejilla('atras',4,4,lambda u,w:(-8+16*u,-14.2,-1.5+12*w),M['yeso'])
        for z in(2.3,5.2):
            def bal(u,w,z=z): x=-7.2+14.4*u; return (x,-11.6-1.1*math.cos((u-.5)*math.pi)+.08*math.sin(w*math.pi),z+.95*w)
            rejilla('balcon',80,10,bal,M['yeso']); moldura([bal(u,1.02) for u in np.linspace(0,1,40)],M['oro'],M['oro'],.25,.05); caja((0,-13.2,z-.12),(15,2.9,.2),M['yeso']); 
        for x in(-4.2,-1.4,1.4,4.2): cil((x,-12.2,.6),.16,3.6,M['yeso'])
        for x in(0,): caja((x,-14.1,.45),(1.5,.1,2.5),negro())
    rejilla('techo',4,4,lambda u,w:(-8+16*u,-15+15*w,9.6),M['yeso'])
    return M,zs
