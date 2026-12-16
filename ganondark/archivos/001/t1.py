from teatro import *
v=ARG['v']
if v=='telon':
    nueva((.02,.016,.012),.10); M,zs=sala(); humo(.010,(1,.86,.6),(0,-6,4),(15,17,12),.35)
    for i,(x,y,z) in enumerate(M['cand']):
        if i in(1,3,4,6,7): luz('POINT',(x,y-.02,z+.03),None,[0,16,0,24,30,0,20,9][i],(1,.66,.28),.03)
    luz('SPOT',(-3.2,-7,9.3),(.4,.4,1.2),1500,(1,.80,.50),.25,30,.7); luz('AREA',(0,-3,9),(0,-5,0),50,(.55,.62,.8),4)
    camara((.10,-10.6,1.35),(0,0,3.05),27,(0,0,3),2.0); saca('telon',mas={'tela':[o for o in bpy.data.objects if o.name.startswith(('telon','cenefa'))]})
if v=='masc':
    nueva((.02,.016,.012),.06); M,zs=sala(abierto=.86,filas=8,fondo=False); humo(.0065,(1,.84,.55),(0,-4,4),(15,20,12),.45); bl=mat('mascara',(.62,.58,.50),(.34,.30,.24),rug=.42,esc=5,bump=.1,sss=.1); n=0; r=R(8)
    def masc(c,giro,inc,k=1.0):
        def f(u,w):
            x=(u-.5)*2; z=(w-.5)*2; y=-.055*(1-.75*x*x-.55*z*z); y-=.030*math.exp(-(x/.16)**2-((z+.02)/.28)**2); y+=.016*sum(math.exp(-((x-l*.42)/.20)**2-((z-.20)/.13)**2) for l in(-1,1)); y-=.012*math.exp(-(x/.30)**2-((z+.48)/.09)**2); q=1-.10*z*z-.10*max(0,-z); return (x*.078*q*math.sqrt(max(0,1-(z*.93)**4)),y,z*.115)
        def qu(u,w): x=(u-.5)*2; z=(w-.5)*2; return any(((x-l*.42)/.20)**2+((z-.20)/.085)**2<1 for l in(-1,1)) or x*x+z*z*.8>1.35
        o=rejilla('mascara',70,90,f,bl,quita=qu); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.004; o.location=c; o.rotation_euler=(inc,0,giro); o.scale=(k,k,k); return o
    ab=mat('abrigo',(.014,.012,.013),rug=.8,esc=6,bump=.2); pi=mat('piel',(.30,.17,.11),rug=.55,esc=8,bump=.05)
    for j,y in enumerate((-2.2,-3.2,-4.2,-5.2,-6.2)):
        for x in((-2.5,-1.55,-.75,.85,1.7,2.6) if j%2 else (-2.9,-2.05,-1.15,1.2,2.1,3.0)):
            n+=1; x+=r.normal(0,.07); yy=y+r.normal(0,.06); e,L=persona(x,yy,180+r.normal(0,5),1.66+.16*r.uniform(),ab,pi,n); e.location.z=zs(yy)
            l=1 if r.uniform()<.6 else -1; X=x+l*.30; Z=zs(yy)+1.02+r.normal(0,.05); tubo('ante',[(x+l*.25,yy+.02,zs(yy)+1.10),(x+l*.30,yy+.02,Z-.03)],.04,ab); masc((X+l*.02,yy-.05,Z+.02),math.pi*0+l*.35+r.normal(0,.25),.25+r.normal(0,.15))
    oro=mat('oro',(.95,.62,.16),(.45,.25,.05),rug=.28,metal=1,esc=30,bump=.1); e,L=rey(0,2.6,2.75,0,broche=None)
    luz('SPOT',(0,6.4,6.2),(0,2.3,1.0),1500,(1,.74,.34),.3,42,.8); luz('SPOT',(-2.6,-.5,6.4),(0,2.6,1.2),240,(1,.78,.42),.2,24,.9); luz('AREA',(0,3.2,6.0),(0,-6,0),230,(1,.72,.36),2.2); luz('AREA',(-5,-7,5),(0,-4,0),34,(.5,.6,.85),2)
    camara((.12,-8.3,1.60),(0,2.6,1.62),33,(0,-3,1.3),4); saca('masc',mas={'rey':L})

if v in('butaca','butacab','cierre'):
    # desde el escenario: la sala vacía y una sola butaca encendida por un teléfono
    nueva((.02,.018,.016),.035); M,zs=sala(filas=11,col=13,abierto=.86,telones=False)
    humo(.0060,(.9,.95,1),(0,-7,4),(15,15,12),.3)
    f=2; y=-2.6-f*.98; tx=.15; b=min(M['butacas'],key=lambda o:abs(o.location.x-tx)+abs(o.location.y-y)*3); X,Y,Z=b.location
    for o in M['butacas']:
        if o.location.y>Y+.5 and abs(o.location.x-X)<.95: o.hide_render=True
    # teléfono apoyado contra el respaldo, pantalla hacia el escenario; asiento bajado
    caja((X,Y+.17,Z+.44),(.46,.44,.10),M['rojo'],.04,(0,0,0),4)
    tel=caja((X+.02,Y+.16,Z+.60),(.092,.010,.19),mat('carcasa',(.01,.01,.011),rug=.3,bump=0),.006,(math.radians(14),0,.10),3); pa=emis('pantalla',(1,.86,.55),9); s=malla('pantalla',[(-.042,.0056,-.09),(.042,.0056,-.09),(.042,.0056,.09),(-.042,.0056,.09)],[(0,1,2,3)],pa); s.parent=tel
    luz('AREA',(X+.02,Y+.19,Z+.62),(X+.0,Y+1.2,Z+.75),3.4,(1,.84,.55),.10); luz('POINT',(X+.02,Y+.22,Z+.70),None,1.6,(1,.84,.55),.05)
    luz('AREA',(0,-6,9.3),(0,-7,0),60,(.42,.52,.78),5); luz('SPOT',(0,-13.6,6.6),(0,-6,0),140,(.5,.58,.8),.3,50,.9)
    if v=='butacab':
        e,L=rey(X+.02,Y-.62,2.5,180); e.location.z=Z-.12; luz('POINT',(X+.02,Y+.05,Z+.95),None,.5,(1,.84,.55),.08)
    camara((X+.10,1.15,1.75),(X-.01,-5.4,-.02),47,(X,Y,Z+.5),2.8); saca(v,prof=v=='butaca',mas={'tel':[s]} if v=='butaca' else {})
if v=='rey':
    nueva((.02,.016,.012),.05); M,zs=sala(abierto=.86,publico=False,fondo=False); humo(.010,(1,.84,.55),(0,-1,4),(15,12,12),.5); oro=mat('oro',(.95,.62,.16),(.45,.25,.05),rug=.28,metal=1,esc=30,bump=.1)
    e,L=rey(0,2.6,2.75,0,broche=oro); k=2.75/2.55
    luz('SPOT',(-1.5,4.6,4.4),(0,2.55,2.2),800,(1,.70,.30),.12,44,.8); luz('SPOT',(1.7,4.3,3.5),(0,2.6,2.0),520,(1,.62,.24),.10,44,.8); luz('AREA',(-2.6,1.9,2.9),(0,2.5,1.9),11,(1,.72,.36),.3); luz('SPOT',(.35,.6,2.6),(0,2.33,1.98),9,(1,.85,.6),.03,9,1)
    camara((.10,.45,1.92),(0,2.6,2.16),40,(0,2.35,2.1),2.2); saca('rey'+ARG.get('l',''),prof=ARG.get('l') is None,mas={'rey':L} if ARG.get('l') is None else {})
if v=='caida':
    # telón visto desde dentro, solo la tela
    nueva((.02,.016,.012),.08); m=tela_mat('terciopelo',(.56,.33,.03),(.22,.115,.012),.7); telon(-4,4,0,-1,8,m,sem=4,frec=1.75,amp=.26,nu=1100,nv=200,roto=False,suelto=.22)
    luz('AREA',(-2.5,3,6.5),(0,0,3),380,(1,.84,.55),.5); luz('AREA',(2,3.6,.4),(0,0,2),40,(1,.72,.42),.5); camara((0,5.2,2.4),(0,0,2.75),27); saca('caida',prof=False)
