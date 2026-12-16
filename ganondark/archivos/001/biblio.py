from libros import *
nueva((.02,.022,.03),.05); r=R(21); ms=[lomo_m(i,c) for i,c in enumerate(COL)]; mad=mat('nogal',(.075,.038,.018),(.018,.009,.005),rug=.33,rug2=.65,esc=5,bump=.3,estira=(1,1,.15),dist=.005); oro=mat('filete',(.55,.34,.11),(.2,.11,.03),rug=.4,metal=.9,esc=40,bump=0); sue=mat('suelo',(.075,.042,.022),(.02,.011,.007),rug=.16,rug2=.5,esc=5,bump=.15,estira=(5,.5,1),dist=.004)
for i in range(22): caja((-2.2+i*.21,9,-.02),(.205,26,.04),sue,.003)
AN=.92; LAR=2.1
for s in(-1,1):
    for k in range(8):
        y0=1.1+k*(LAR+.55) if False else .2+k*LAR
        for z in np.arange(.14,4.4,.39):
            caja((s*(AN+.16),y0+LAR/2,z-.015),(.34,LAR,.03),mad)
            if y0<9 or z<3: estante(y0+.05,y0+LAR-.06,s*(AN+.02),z,r,ms,-s,.2,.35,'y',oro if y0<7 else None)
        caja((s*(AN+.15),y0,2.25),(.40,.07,4.5),mad,.01); caja((s*(AN+.34),y0+LAR/2,2.25),(.03,LAR,4.5),mad)
    caja((s*(AN+.12),9,4.55),(.5,17.5,.18),mad,.02); caja((s*(AN+.14),9,.06),(.42,17.5,.12),mad,.01)
# bóveda
rejilla('boveda',30,20,lambda u,w:(-2.6*math.cos(u*math.pi),-1+20*w,4.6+1.5*math.sin(u*math.pi)),mat('cal',(.16,.12,.085),(.05,.035,.025),rug=.95,esc=1.5,bump=.5,dist=.02))
# ventana al fondo, alta: la luz de la luna entra por una reja cuyo hierro forjado repite un dibujo
rejilla('fin',2,2,lambda u,w:(-3+6*u,18,7*w),mat('cal2',(.10,.08,.06),rug=.95,esc=2,bump=.4)); v=emis('luna',(.62,.75,1),2.2); hi=negro()
P=[(-.55,17.93,2.3),(.55,17.93,2.3),(.55,17.93,3.9)]+[(.55*math.cos(a),17.93,3.9+.55*math.sin(a)) for a in np.linspace(0,math.pi,16)[1:-1]]+[(-.55,17.93,3.9)]
malla('vent',P,[tuple(range(len(P)))],v)
for x in(-.18,.18): caja((x,17.9,3.35),(.03,.03,2.3),hi)
for z in(2.7,3.1,3.5,3.9): caja((0,17.9,z),(1.1,.03,.03),hi)
# lámpara de aceite sobre una mesilla
caja((-.45,4.6,.72),(.42,.50,.04),mad,.01)
for a,b in((-.63,4.4),(-.27,4.4),(-.63,4.8),(-.27,4.8)): caja((a,b,.36),(.035,.035,.72),mad)
lat=mat('laton',(.65,.42,.14),(.25,.14,.04),rug=.3,metal=1,esc=15,bump=.1); cil((-.45,4.6,.77),.07,.05,lat,.045); cil((-.45,4.6,.83),.016,.10,lat); cil((-.45,4.6,.90),.05,.05,lat,.035); vi=bpy.data.materials.new('vidrio'); vi.use_nodes=True; pp=vi.node_tree.nodes['Principled BSDF']; pp.inputs['Transmission Weight'].default_value=1; pp.inputs['Roughness'].default_value=.05; esf((-.45,4.6,.975),.012,emis('llama',(1,.55,.16),160),(1,1,2.3))
for q in range(3): caja((-.36,4.62,.75+q*.035),(.17,.22,.032),ms[q],.003,(0,0,.2*q))
luz('POINT',(-.45,4.6,1.02),None,44,(1,.60,.24),.03)
# sombra del Signo: un herraje de la escalera rodante recorta la luz que cae en el suelo del primer plano
he=mat('hierro',(.02,.02,.02),rug=.5,metal=1); e=.30; cx,cy,cz=(.32,1.1,3.15)
g=luz('SPOT',(.30,1.0,5.7),(.36,2.42,0),5200,(.62,.76,1),.019,16,.9)
A=Vector(g.location); B=Vector((.36,2.42,0)); C=A.lerp(B,.42); d=(B-A).normalized(); ux=Vector((1,0,0)); ux=(ux-d*ux.dot(d)).normalized(); uy=ux.cross(d)*-1 if (ux.cross(d)).y<0 else ux.cross(d)
gi=.2; ux,uy=ux*math.cos(gi)+uy*math.sin(gi),uy*math.cos(gi)-ux*math.sin(gi)
for PP,w in signo.trazos():
    PP=PP[::3];w=w[::3]; o=tubo('forja',[C+ux*p[0]*e*.62+uy*p[1]*e*.62 for p in PP],.012,he,r=[.25+9*q for q in w]); o.visible_camera=False; o.visible_glossy=False
x,y,w=signo.PUNTO; o=esf(C+ux*x*e*.62+uy*y*e*.62,.016,he); o.visible_camera=False
for a0,cxx,cyy,es in((.4,-1.75,.9,.5),(2.6,1.75,-.9,.5),(4.0,1.75,1.1,.42),(1.4,-1.6,-1.2,.5),(5.2,.1,-1.95,.4)): # volutas de la reja
    V=[C+(ux*(cxx+es*(1-q*.8)*math.cos(a0+q*8.5))+uy*(cyy+es*(1-q*.8)*math.sin(a0+q*8.5)))*e*.62 for q in np.linspace(0,1,50)]; o=tubo('vol',V,.0085,he,r=np.linspace(1.2,.7,50)); o.visible_camera=False; o.visible_glossy=False
for q in(-1.35,1.35): o=tubo('b',[C+ux*q*e*.62-uy*.7,C+ux*q*e*.62+uy*.7],.006,he); o.visible_camera=False; o=tubo('b',[C+uy*q*e*.62-ux*.7,C+uy*q*e*.62+ux*.7],.006,he); o.visible_camera=False
# escalera rodante apoyada
for l in(0,.36): tubo('esc',[(.62,2.9+l,.02),(.88,2.9+l,3.9)],.022,mad)
for q in range(12): z=.3+q*.3; x=.62+.26*z/3.9; tubo('pel',[(x,2.9,z),(x,3.26,z)],.014,mad)
# alguien, inmóvil, al final del pasillo
e1,L=persona(.10,14.6,0,1.86,mat('sombra',(.006,.006,.008),rug=.95,bump=0),mat('sombra2',(.006,.006,.008),rug=.95,bump=0),4)
luz('AREA',(0,17.4,3.4),(0,9,0),70,(.62,.75,1),1); humo(.016,(1,.9,.75),(0,8,3),(6,22,7),.4)
camara((.06,-.95,1.30),(-.02,9,1.42),27,(0,5,1.3),2.8); saca('biblio',mas={'alguien':L})
