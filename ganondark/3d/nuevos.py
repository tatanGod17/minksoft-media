"""Escenarios armados con piezas.py; úsalos de plantilla para los siguientes. v=cripta | bosque"""
from piezas import *
v=ARG.get('v','cripta')
if v=='cripta': # nave subterránea de arcos, velas en el suelo y una puerta entreabierta al fondo
    nueva((.02,.022,.03),.04); r=R(3); losas(-4,4,-3,22)
    for k in range(7):
        y=1.2+k*2.9
        for s in(-1,1): columna(s*1.7,y); caja((s*3.5,y+1.4,2.4),(.3,2.95,5),M('piedra'),.02)
        arco(-1.7,1.7,y)
        for s in(-1,1): arco(min(s*1.7,s*3.4),max(s*1.7,s*3.4),y,g=.28)
    rejilla('boveda',30,30,lambda u,w:(-3.5+7*u,-3+26*w,4.9+1.1*math.sin(u*math.pi)+.05*ruido(u*9,w*30)),M('yeso'))
    caja((0,21.5,3),(8,.3,7),M('piedra')); caja((-.16,21.3,1.1),(.75,.06,2.2),M('madera'),.01,(0,0,.45)); caja((.1,21.33,1.1),(1.0,.02,2.2),emis('rendija',(1,.62,.28),2.2*KLUZ)); luz('AREA',(.2,21.0,1.4),(0,12,0),46,(1,.66,.32),.7)
    for i in range(16): s=r.choice([-1,1]); vela(s*(1.15+r.uniform(0,.25)),.9+i*1.15+r.normal(0,.2),0,5.5,r.uniform(.06,.22))
    humo(.018,(1,.92,.8),(0,9,2.6),(7,26,5.4),.4); camara((.12,-1.9,1.25),(0,10,1.65),26,(0,5,1.3),4); saca('cripta')
if v=='bosque': # sendero entre árboles secos con niebla y una luz que no debería estar ahí
    nueva((.16,.22,.30),.10); r=R(int(ARG.get('sem',5))); rejilla('suelo',160,160,lambda u,w:(-16+32*u,-4+40*w,.35*ruido(u*7,w*9)*min(1,abs(u-.5)*9)+.05*ruido(u*50,w*60)),M('tierra'))
    ms=[]
    for i in range(34):
        y=1.5+i*.95; s=-1 if i%2 else 1; x=s*(1.7+abs(r.normal(0,1.6))+y*.05); arbol_seco(x,y,r.uniform(5,8.5),r.uniform(.10,.21),100+i,niv=4 if y<14 else 3)
    for i in range(160): x=r.uniform(-7,7); y=r.uniform(-1,14); tubo('hierba',[(x,y,0),(x+r.normal(0,.05),y,.12),(x+r.normal(0,.14),y+r.normal(0,.1),r.uniform(.18,.42))],.005,M('corteza'),r=[1,.8,.3],res=1)
    luz('SPOT',(.2,27,2.6),(0,0,.6),5200,(.62,.80,1),.25,70,.9); luz('AREA',(-6,-3,9),(0,6,0),120,(.45,.62,1),4); humo(.030,(.8,.9,1),(0,15,5),(40,44,11),.6)
    if ARG.get('alguien','1')=='1': persona(.15,15.5,0,1.8,M('silueta'),M('silueta'),2)
    camara((.15,-2.4,1.35),(0,12,1.9),28,(0,7,1.4),4); saca('bosque')
# ===== Archivos del Abismo 002 · Vlad III (2026-12-22) =====
def vlad(x,y,giro=0,sentada=False,ojos=1.0,sombra=False):
    """Vlad III: persona con gorro de terciopelo y perlas, pluma, melena, bigote, capa negra forrada de carmesí; brillo leve en los ojos. Mira hacia -Y."""
    e,L=persona(x,y,giro,1.80,M('tela_negra'),M('silueta') if sombra else None,7,sentada)
    tr=mat('terciopelo',(.16,.008,.012),(.06,.003,.005),rug=.55,esc=8,bump=.2,sheen=.6); oro=mat('oro',(.80,.55,.20),rug=.28,metal=1); pe=mat('perla',(.85,.82,.74),rug=.2); pv=mat('pelo_v',(.014,.010,.008),rug=.6,esc=30,bump=.4)
    X=[cil((0,.012,1.775),.104,.10,tr,.112),cil((0,.012,1.725),.116,.045,M('tela_negra'),.116),esf((0,-.103,1.77),.021,oro)]
    for i in range(14): a=i/14*6.283; X.append(esf((.108*math.cos(a),.012+.108*math.sin(a),1.745),.007,pe))
    X.append(tubo('pluma',[(.03,-.09,1.79),(.06,-.05,1.89),(.03,.03,1.97)],.013,pv,r=[1,.8,.15]))
    X.append(tubo('melena',[(0,.055,1.68),(0,.085,1.54),(0,.075,1.40)],.095,pv,r=[1,1.15,.85]))
    for s in(-1,1):
        X.append(tubo('melena_l',[(s*.07,.02,1.68),(s*.09,.03,1.55),(s*.10,.04,1.44)],.03,pv,r=[1,1,.6]))
        X.append(tubo('bigote',[(s*.004,-.104,1.597),(s*.03,-.103,1.592),(s*.058,-.092,1.566),(s*.07,-.08,1.545)],.0095,pv,r=[1,.9,.6,.25]))
        X.append(esf((s*.031,-.100,1.64),.0055,emis('brillo_ojo',(1,.82,.62),2.2*ojos)))
    X.append(rejilla('capa',60,40,lambda u,w:((.24+.24*w)*math.cos(math.pi*(-.12+1.24*u))*(1+.03*math.sin(u*40)),(.10+.22*w)*math.sin(math.pi*(-.12+1.24*u))+.05,1.46-1.40*w),M('tela_negra')))
    X.append(rejilla('forro',60,40,lambda u,w:((.23+.235*w)*math.cos(math.pi*(-.12+1.24*u))*(1+.03*math.sin(u*40)),(.095+.215*w)*math.sin(math.pi*(-.12+1.24*u))+.05,1.45-1.39*w),tr))
    X.append(caja((0,-.11,1.30),(.30,.02,.04),oro,.005))
    for o in X: o.parent=e
    CAPA[:]=[o for o in X if o.name.startswith(('capa','forro'))]
    return e
CAPA=[]
def antorcha(x,y,z,e=30):
    cil((x,y,z),.03,.55,M('madera')); cil((x,y,z+.30),.06,.09,M('hierro'),.045); esf((x,y,z+.40),.055,emis('fuego',(1,.42,.10),70),(1,1,2.0)); return luz('POINT',(x,y-.12,z+.48),None,e,(1,.50,.20),.10)
if v=='vlad': # salón de piedra del castillo, estandartes carmesí, antorchas, trono; k=cerca|trono
    k=ARG.get('k','cerca'); nueva((.008,.010,.016),.03); losas(-5,5,-3,13)
    for s in(-1,1): caja((s*3.2,5,3),(.4,20,6),M('piedra'),.02)
    caja((0,10.5,3),(7,.4,6),M('piedra')); rejilla('techo',20,40,lambda u,w:(-3.2+6.4*u,-3+16*w,5.2+.8*math.sin(u*math.pi)),M('piedra'))
    for y in(2.0,5.2,8.4):
        for s in(-1,1): columna(s*2.4,y,4.2)
    for y in(3.6,6.8):
        for s in(-1,1): caja((s*2.98,y,2.7),(.02,.95,2.3),M('tela_roja'))
    caja((0,8.2,.2),(2.4,1.8,.4),M('piedra'),.01); caja((0,8.75,1.6),(1.05,.22,2.6),M('madera'),.01); caja((0,8.1,.75),(.95,.85,.14),M('tela_roja'),.01)
    for s in(-1,1): caja((s*.52,8.1,1.0),(.12,.85,.45),M('madera'),.01); esf((s*.52,7.7,1.25),.07,mat('oro',(.80,.55,.20),rug=.28,metal=1))
    T=[]
    for y in(2.0,5.2,8.4):
        for s in(-1,1): T.append(antorcha(s*2.12,y-.35,1.7,26))
    for s in(-1,1): T.append(antorcha(s*1.0,8.6,1.5,22))
    humo(.022,(1,.86,.72),(0,5,2.6),(7,20,5.4),.45)
    if k=='cerca':
        vlad(0,1.1,0,ojos=.5,sombra=True); luz('POINT',(.05,2.3,1.72),None,16,(1,.50,.20),.12); esf((.05,2.35,1.68),.06,emis('fuego',(1,.42,.10),70),(1,1,2)); luz('AREA',(.7,2.0,2.2),(0,1.1,1.6),10,(.40,.50,.85),.4); luz('AREA',(-.8,1.9,2.0),(0,1.1,1.6),6,(1,.5,.2),.4)
        camara((.03,-.62,1.52),(0,1.1,1.56),42,(0,1.0,1.6),2.4)
    elif k=='amenaza':
        vlad(0,1.1,0,ojos=.6,sombra=True); luz('POINT',(.05,2.3,1.75),None,18,(1,.45,.16),.12); esf((.05,2.35,1.70),.06,emis('fuego',(1,.42,.10),70),(1,1,2)); luz('AREA',(-.9,.6,.4),(0,1.1,1.5),9,(.9,.08,.05),.5); luz('AREA',(.9,1.9,2.4),(0,1.1,1.6),8,(.6,.08,.06),.5)
        camara((.0,-.85,.95),(0,1.1,1.72),30,(0,1.0,1.6),2.4); saca('vlad_amenaza',mas={'capa':CAPA}); raise SystemExit
    else:
        vlad(0,8.05,0,True); luz('AREA',(0,6.6,3.6),(0,8.1,1.0),20,(1,.6,.3),1.2); camara((0,-2.2,1.45),(0,8,1.25),30,(0,8.0,1.2),5)
    saca('vlad_'+k)
if v=='estacas': # valle con niebla y cientos de estacas en el horizonte; k=ejercito (siluetas de espaldas con lanzas y estandarte) | vlad (Vlad de espaldas)
    k=ARG.get('k','ejercito'); nueva((.20,.23,.29),.10); r=R(11)
    Hf=lambda x,y:2.4*ruido(x*.05,y*.05)*min(1,max(0,(y-5)/25))+.12*ruido(x*.6,y*.6)
    rejilla('suelo',180,180,lambda u,w:(-40+80*u,-4+84*w,Hf(-40+80*u,-4+84*w)),M('tierra'))
    tb=mat('tela_vieja',(.03,.025,.022),rug=.9,esc=6,bump=.4)
    for i in range(320):
        y=7+abs(r.normal(0,1))*22+r.uniform(0,30); x=r.uniform(-1,1)*(6+y*.55); h=r.uniform(2.6,4.2); z0=Hf(x,y)
        cil((x,y,z0+h/2-.3),r.uniform(.035,.06),h,M('madera'),.01,10,(r.normal(0,.05),r.normal(0,.05),0))
        if ARG.get('cuerpos','1')=='1' and y>8.5 and r.uniform()<(.55 if y<20 else .3):
            e,_=persona(x,y+.05,r.uniform(0,360),1.62,M('silueta'),M('silueta'),60+i); e.location=(x,y+.05,z0+h-1.75+r.uniform(-.25,.1)); e.rotation_euler=(r.normal(0,.35),r.normal(0,.35),r.uniform(0,6.28))
    luz('SUN',(0,90,20),(0,0,0),2.2,(.62,.68,.80),.02) if False else luz('AREA',(0,95,10),(0,0,1),9000,(.75,.70,.72),30)
    luz('AREA',(-12,-6,14),(0,10,0),220,(.45,.55,.85),8)
    humo(.028,(.80,.84,.92),(0,35,6),(90,90,14),.55)
    if k=='ejercito':
        lz=mat('hierro_os',(.05,.05,.06),rug=.4,metal=1)
        for i,(x,y) in enumerate([(-1.6,1.4),(-.7,1.9),(.4,1.3),(1.5,1.8),(2.4,2.6),(-2.6,2.5),(.9,3.2),(-.1,2.8)]):
            e,_=persona(x,y,180+r.normal(0,8),1.78,M('silueta'),M('silueta'),20+i); c=cil((0,.01,1.76),.115,.20,lz,.012,16); c.parent=e
            if i%2==0: tubo('lanza',[(x+.28,y,.2),(x+.30,y,2.9)],.016,M('madera')); cil((x+.30,y,3.0),.03,.2,lz,.002,8)
        tubo('asta',[(-1.15,1.6,.2),(-1.15,1.6,3.6)],.025,M('madera')); BAND=rejilla('bandera',30,20,lambda u,w:(-1.15+.9*u,1.6+.08*math.sin(u*6+w*2),3.55-.65*w-.08*u*u),M('tela_roja'))
        persona(.0,.6,180,1.82,M('silueta'),M('silueta'),31)
        camara((.3,-2.6,1.45),(0,20,2.2),30,(0,1.5,1.5),4)
    else:
        vlad(1.0,1.2,180,ojos=0); camara((1.5,-1.6,1.6),(-.5,20,2.4),32,(1.0,1.2,1.5),4)
    saca('estacas_'+k,mas={'bandera':[BAND]} if k=='ejercito' else {})
if v=='carta': # carta antigua en una mesa de laboratorio: película transparente que se levanta, pinzas, luz fría y una vela
    nueva((.008,.009,.012),.02); caja((0,.2,-.03),(2.2,1.6,.06),M('madera'),.005)
    pg=mat('pergamino',(.52,.42,.28),(.26,.19,.10),rug=.8,esc=5,bump=.35); ti=mat('tinta',(.035,.024,.016),rug=.6); r=R(4)
    rejilla('carta',70,70,lambda u,w:(-.22+.44*u,-.29+.58*w,.009+.003*math.sin(u*8)+.002*ruido(u*4,w*4)),pg)
    for i in range(22):
        y=.24-i*.022; x=-.18
        while x<.17: l=r.uniform(.012,.045); caja((x+l/2,y,.0125+.003*math.sin((x+.22)/.44*8)),(l,.0035,.0009),ti); x+=l+r.uniform(.006,.012)
    cil((.12,-.235,.014),.032,.008,mat('lacre_r',(.30,.025,.02),rug=.35),.03)
    film=mat('film',(.20,.22,.25),rug=.04,spec=1)
    for s in(-1,1): tubo('pinza',[(.16,.14+s*.006,.12),(.12,.13+s*.004,.07),(.10,.12,.016)],.0035,M('laton'))
    luz('AREA',(-.5,-.4,1.0),(0,0,0),30,(.75,.85,1),.5); vela(.42,.35,0,5,.16,.025); luz('AREA',(.5,.9,.6),(0,0,0),3,(1,.6,.3),.4)
    camara((.02,-.42,.30),(.03,.0,0),50,(.03,-.02,0),2.8); saca('carta')
if v=='lagrima': # el ojo de ojo.py con una lágrima de sangre que baja del párpado inferior (mismo encuadre que la placa «ojo»)
    FS={}; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ojo.py')).read().replace("rejilla('parpado',260,200,f,pi)","FS[s]=f; rejilla('parpado',260,200,f,pi)").replace("saca('ojo')","")
    exec(src); f=FS[-1]; sg=mat('sangre',(.20,.004,.004),(.09,0,0),rug=.05,esc=6,bump=.03,spec=.8)
    kk=float(ARG.get('k','1')); W=np.linspace(.003,.45,46); P=[f(.59-.04*t,w) for t,w in zip(np.linspace(0,1,46),W)]; P=[(a,b-.016,c) for a,b,c in P]; nP=int(round(46*kk))
    if nP>=3: tubo('sangre',P[:nP],.024,sg,r=list(np.linspace(.75,1.0,nP)),res=4); esf((P[nP-1][0],P[nP-1][1]-.01,P[nP-1][2]-.02),.030+.006*kk,sg,(1,.85,1.3))
    if kk>0: Q=[f(u,.004) for u in np.linspace(.59-.12*min(1,kk*3),.59+.09*min(1,kk*3),20)]; tubo('borde_s',[(a,b-.006,c) for a,b,c in Q],.008+.008*min(1,kk*3),sg,res=3)
    saca('lagrima')
if v=='snagov': # monasterio de Snagov en su isla, de noche: lago negro, niebla, luna y ventanas encendidas
    nueva((.02,.03,.05),.06); r=R(21)
    ag=mat('agua_n',(.004,.006,.01),rug=.03,spec=1); rejilla('lago',40,40,lambda u,w:(-60+120*u,-5+120*w,.01*ruido(u*30,w*30)),ag)
    rejilla('isla',60,60,lambda u,w:(-14+28*u,24+20*w,max(-.3,1.6*(1-((u-.5)*2)**2-((w-.5)*2)**2))+.1*ruido(u*8,w*8)),M('tierra'))
    pi=M('yeso'); caja((0,34,3.6),(4.2,9,4.6),pi,.02); cil((0,30.2,5.4),1.4,4.2,pi); cil((0,30.2,8.4),1.5,2.2,M('hierro'),.05); cil((0,36.6,6.4),1.1,3.4,pi); cil((0,36.6,8.9),1.2,1.8,M('hierro'),.05)
    caja((0,34,6.2),(4.6,9.4,.3),M('hierro'),.02); caja((0,30.2,10.0),(.08,.08,1.2),M('laton')); caja((0,30.2,10.25),(.55,.08,.08),M('laton'))
    for z in(2.4,4.2):
        for yy in(31.6,33.4,35.2): caja((-2.12,yy,z),(.05,.35,.8),emis('ventana_c',(1,.62,.28),3.5))
    for i in range(14): a=r.uniform(0,6.28); arbol_seco(9*math.cos(a)*r.uniform(.8,1.2),34+7*math.sin(a),r.uniform(5,9),r.uniform(.12,.2),300+i,niv=3)
    luz('AREA',(-30,80,40),(0,34,0),3000,(.55,.65,.95),20); esf((-26,90,38),3,emis('luna',(.9,.92,1),6)); luz('POINT',(-1.5,33,3),None,30,(1,.6,.3),1)
    humo(.02,(.75,.8,.95),(0,30,4),(120,100,9),.5)
    camara((3,-4,1.2),(0,34,4.5),40,(0,34,4),5); saca('snagov')
if v=='tumba': # interior de la iglesia: losa funeraria desplazada sobre una fosa vacía, velas y humo
    nueva((.01,.01,.015),.02); r=R(31); losas(-4,4,-2,8,.8,'losa',3)
    for s_ in(-1,1): caja((s_*3.4,3,2.8),(.4,12,5.6),M('piedra'),.02)
    caja((0,8.6,2.8),(7,.4,5.6),M('piedra')); caja((0,2.6,-.05),(1.0,2.1,.12),negro()); caja((.38,2.45,.08),(1.15,2.25,.16),M('piedra'),.02,(0,0,.22))
    for d in(-1,1): caja((.38+d*.5*math.cos(.22),2.45+d*.5*math.sin(.22),.17),(.06,2.0,.02),M('piedra'),.005,(0,0,.22))
    caja((.38,2.45,.175),(.4,.06,.02),M('piedra'),.003,(0,0,.22)); caja((.38,2.45,.175),(.06,.9,.02),M('piedra'),.003,(0,0,.22))
    for i in range(9): a=i/9*6.28; vela(.25+1.5*math.cos(a),2.5+1.8*math.sin(a),0,4,r.uniform(.12,.3),.03)
    humo(.03,(1,.88,.75),(0,4,2),(7,12,4),.4); luz('AREA',(0,6,4.5),(0,2.5,0),40,(.5,.6,.9),2)
    camara((-1.6,-1.2,1.5),(.3,2.6,0),30,(.3,2.5,0),3.2); saca('tumba')
# ===== Archivos del Abismo 002 v3 · Vlad con rostro (MakeHuman CC0, vlad3d.py) =====
def trono_para(info,DZ):
    VP=info['VP']; dom=info['dom']; b=info['body']; sel=lambda *p:VP[[i for i in b if dom[i].startswith(p)]]
    mu=sel('upperleg'); sz=mu[:,2].min()-.004; by=sel('pelvis','spine01','spine02','root')[:,1].max()+.025; ky=mu[:,1].min()+.10
    pd=mat('piedra_os',(.055,.048,.046),(.014,.012,.012),rug=.72,esc=3,bump=.85); oro=mat('oro_v',(.78,.55,.22),rug=.25,metal=1)
    caja((0,(by+ky)/2,(sz+DZ)/2),(1.12,by-ky+.04,sz-DZ),pd,.02); caja((0,(by+ky)/2-.02,sz-.035),(1.18,by-ky+.10,.07),pd,.015)
    caja((0,by+.13,(DZ+3.05)/2),(1.25,.26,3.05-DZ),pd,.02)
    for zz in(1.55,2.15): caja((0,by-.005,zz),(.9,.03,.5),pd,.01); caja((0,by-.02,zz),(.6,.02,.3),pd,.008)
    for d in(-1,1):
        tubo('moldura',[(d*.62,by-.02,DZ+.1),(d*.62,by-.02,2.85)],.025,oro); caja((d*.66,by+.13,3.15),(.16,.3,.4),pd,.01); esf((d*.66,by+.13,3.42),.09,pd)
    caja((0,by+.13,3.28),(.9,.3,.18),pd,.01); 
    for k in range(5): caja((0,by+.13,3.40+k*.09),(.6-.11*k,.28,.1),pd,.01)
    esf((0,by-.01,2.62),.09,oro,(1,.4,1)); tubo('dragon_t',[(.07*math.cos(a),by-.04,2.62+.07*math.sin(a)) for a in np.linspace(0,5.4,20)],.012,oro,r=list(np.linspace(1,.3,20)))
    for s,l in((1,'L'),(-1,'R')):
        fa=VP[[i for i in b if dom[i].startswith('lowerarm') and VP[i,0]*s>0]]; az=fa[:,2].min()-.006; ax=fa[:,0].mean(); y0=fa[:,1].min()-.12
        caja((ax,(by+y0)/2,az-.05),(.17,by-y0,.10),pd,.015); caja((ax,y0+.06,(az-.1+sz)/2),(.14,.12,az-.1-sz+.02),pd,.01); caja((ax,y0-.01,az-.05),(.19,.06,.12),pd,.02); tubo('volu',[(ax+d_,y0-.04+.045*math.cos(a),az-.07+.045*math.sin(a)) for a in np.linspace(0,5.5,16)],.010,oro) if False else [tubo('volu',[(ax+d_,y0-.04+.045*math.cos(a)*(1-a/9),az-.07+.045*math.sin(a)*(1-a/9)) for a in np.linspace(0,5.5,16)],.010,oro) for d_ in(-.09,.09)]
    caja((0,(by+ky)/2-.1,DZ/2),(2.6,2.4,DZ),pd,.02); caja((0,ky-.55,DZ*.25),(2.0,.4,DZ*.5),pd,.02)
    return sz,by
if v=='vlad2': # Vlad con rostro en su trono; k=trono|medio|rostro
    from vlad3d import vlad_mh
    k=ARG.get('k','trono'); nueva((.006,.007,.012),.025); DZ=.42; VY=6.0
    losas(-6,6,-4,14)
    for s_ in(-1,1): caja((s_*4.2,5,3.4),(.4,22,7),M('piedra'),.02)
    caja((0,11.5,3.4),(9,.4,7),M('piedra'))
    for y_ in(1.5,4.5,7.5,10.3):
        for s_ in(-1,1): columna(s_*3.1,y_,5.0,.32)
    for y_ in(3.0,6.0,9.0):
        for s_ in(-1,1): caja((s_*3.98,y_,3.6),(.02,1.1,3.4),M('tela_roja'))
    for s_ in(-1,1): caja((s_*1.6,VY+1.0,2.7),(.9,.02,4.2),M('tela_roja'))
    info=vlad_mh('sentado',0,VY,DZ); trono_para(info,DZ)
    for s_ in(-1,1): antorcha(s_*1.05,VY+.35,1.55+DZ,30); antorcha(s_*2.75,VY-1.2,1.9,24); antorcha(s_*2.75,VY-4.2,1.9,18)
    luz('SPOT',(0,VY+4.5,6.5),(0,VY-3,0),9000,(1,.70,.45),.4,28,.5); luz('AREA',(1.6,VY+1.5,2.6),(0,VY,1.4),40,(.5,.55,.9),.7); luz('AREA',(-1.7,VY+1.2,2.2),(0,VY,1.4),30,(1,.45,.2),.6)
    oj=info['ojos']; luz('AREA',tuple(oj+(-.75,-.75,.35)),tuple(oj),26,(1,.55,.28),.3); luz('AREA',tuple(oj+(.9,-.9,-.1)),tuple(oj),1.6,(.55,.62,.95),.5); luz('AREA',tuple(oj+(.5,.9,.5)),tuple(oj),14,(1,.4,.2),.4); luz('AREA',tuple(oj+(-.5,.9,.4)),tuple(oj),10,(.6,.6,1),.4); luz('POINT',tuple(oj+(-.12,-.55,.02)),None,.08,(1,.85,.7),.02)
    humo(.020,(1,.86,.72),(0,5,3),(9,20,7),.5)
    if k=='rostro': camara(tuple(oj+(.02,-.78,-.07)),tuple(oj+(0,0,-.05)),62,tuple(oj),2.8)
    elif k=='medio': camara((0,VY-2.0,DZ+.85),(0,VY,DZ+1.0),42,tuple(oj),3.5)
    else: camara((0,VY-3.0,1.3),(0,VY,1.5),33,tuple(oj),5)
    saca('vlad2_'+k)
if v=='masa': # el bosque de empalados hasta el horizonte, visto desde una colina; Vlad de pie en primer plano
    from vlad3d import vlad_mh,silueta_colgada
    nueva((.30,.18,.16),.10); r=R(41)
    Hf=lambda x,y:3.2*math.exp(-((y-2.5)/7)**2)*math.exp(-(x/30)**2)+1.6*ruido(x*.03,y*.03)+.15*ruido(x*.4,y*.4)+max(0,(y-170)*.05)
    rejilla('suelo',220,220,lambda u,w:(-140+280*u,-6+260*w,Hf(-140+280*u,-6+260*w)),M('tierra'))
    me_e=bpy.data.meshes.new('estaca'); import bmesh as _bm; bm=_bm.new(); _bm.ops.create_cone(bm,cap_ends=True,segments=7,radius1=.05,radius2=.015,depth=1.0); bm.to_mesh(me_e); bm.free(); me_e.materials.append(M('madera'))
    me_c=silueta_colgada(); me_c.materials.append(M('silueta'))
    n=0
    while n<1700:
        y=12+r.uniform(0,1)**1.15*175; x=r.normal(0,1)*(10+y*.42)
        if abs(x)>140: continue
        z0=Hf(x,y); h=r.uniform(3.0,4.4); e=bpy.data.objects.new('e',me_e); bpy.context.collection.objects.link(e); e.location=(x,y,z0+h/2-.3); e.scale=(1,1,h); e.rotation_euler=(r.normal(0,.06),r.normal(0,.06),0)
        if r.uniform()<.68: c=bpy.data.objects.new('c',me_c); bpy.context.collection.objects.link(c); c.location=(x,y,z0+h-2.05+r.uniform(-.2,.1)); c.rotation_euler=(r.normal(0,.25),r.normal(0,.25),r.uniform(0,6.28)); s_=r.uniform(.92,1.06); c.scale=(s_,s_,s_)
        n+=1
    zv=Hf(1.0,3.6); vlad_mh('pie',1.0,3.6,zv,giro=180)
    luz('AREA',(0,320,22),(0,0,1),60000,(1,.48,.26),60); luz('AREA',(-20,-10,30),(0,40,0),600,(.45,.5,.8),20); esf((25,330,26),9,emis('sol_r',(1,.42,.2),9))
    luz('AREA',(2.5,1.0,zv+2.2),(1.25,3.6,zv+1.4),25,(1,.5,.25),.8)
    humo(.010,(.95,.72,.62),(0,110,10),(300,240,22),.55)
    camara((-.6,-2.6,zv+2.3),(.5,70,zv-2.6),30,(1.25,3.6,zv+1.4),7); saca('masa')
# ===== Archivos del Abismo 003 · Cthulhu, inspirado en «La llamada de Cthulhu» (H. P. Lovecraft, 1928, dominio público) — diseño propio (2026-12-27) =====
def piel_c(): return mat('piel_c',(.030,.052,.036),(.005,.011,.008),rug=.28,esc=14,bump=.95,spec=.8,dist=.04)
def agua_mar(): return mat('agua_m',(.002,.004,.006),(.001,.002,.003),rug=.05,esc=24,bump=.7,spec=1)
def mar(nom='mar',z=0,amp=.55,y1=420):
    return rejilla(nom,220,220,lambda u,w:(-260+520*u,-6+(y1+6)*w**1.6,z+amp*ruido(u*34,w*60)+amp*.45*math.sin(u*90+w*30)*(1-w)),agua_mar())
def cthulhu(x,y,z,s=1.,ojos=40,m=None):
    """criatura colosal de diseño propio: cabeza de pulpo alargada hacia atrás, rostro de tentáculos que se enroscan, cuerpo escamoso, garras y alas estrechas; ojos rojos. Mira hacia -Y; z = base del pecho"""
    m=m or piel_c(); r=R(1928); L=[]; P=lambda a,b,c:(x+a*s,y+b*s,z+c*s)
    L.append(esf(P(0,.1,5.0),1.7*s,m,(1.2,.85,1.4))); [L.append(esf(P(k*1.8,.15,6.4),1.0*s,m)) for k in (-1,1)]
    L.append(esf(P(0,-.25,8.0),1.15*s,m,(1.05,.95,1.0)))
    L.append(esf(P(0,.9,9.3),1.25*s,m,(1.0,1.55,1.35))); L.append(esf(P(0,2.1,10.0),.8*s,m,(.85,1.2,1.0)))
    for k in(-1,1): L.append(tubo('pliegue',[P(k*.95,-.7,8.8),P(k*1.05,.5,9.9),P(k*.6,2.2,10.6)],.12*s,m,r=[.4,1,.3]))
    L.append(tubo('ceja',[P(-.95,-1.0,8.42),P(0,-1.18,8.62),P(.95,-1.0,8.42)],.17*s,m,r=[.6,1,.6]))
    for k in(-1,1):
        L.append(esf(P(k*.46,-1.08,8.15),.18*s,emis('ojo_rojo',(1,.05,.02),ojos))); luz('POINT',P(k*.46,-1.55,8.2),None,7*s*s*ojos/40,(1,.08,.03),.05*s)
    for i in range(18):
        a=-1+2*i/17; x0=a*.75; largo=1.0-abs(a)*.35; Q=[P(x0,-1.0+abs(a)*.35,7.65-abs(a)*.25)]; v=Vector((a*.35,-.55,-1)).normalized(); giro=r.uniform(.25,.45)*(1 if a>=0 else -1)
        for j in range(9):
            ang=giro*(j/8)**2*3; v=(v+Vector((math.sin(ang)*.3,-.08,math.cos(ang)*.05+(.35 if j>5 else 0)))+Vector(r.normal(0,.06,3))).normalized(); Q.append(Vector(Q[-1])+v*s*(.36-j*.02)*largo)
        L.append(tubo('tentaculo',Q,.17*s,m,r=np.linspace(1,.1,len(Q))))
    for k in(-1,1):
        Q=[P(k*2.05,.0,6.3),P(k*3.1,-.6,5.1),P(k*3.4,-1.6,4.0),P(k*3.0,-2.3,3.4)]; L.append(tubo('brazo',Q,.45*s,m,r=[1,.85,.7,.55]))
        for g in range(4): L.append(tubo('garra',[P(k*3.0,-2.3,3.4),P(k*(2.7+g*.22),-3.0,3.2-g*.05),P(k*(2.6+g*.25),-3.35,2.7)],.09*s,m,r=[1,.6,.1]))
        def ala(u,w,k=k):
            ex=1.6+7.4*u; top=7.4+5.2*u-1.6*u*u; bot=6.2+2.2*u+.7*abs(math.sin(u*math.pi*4))
            return P(k*ex,1.2+2.2*u+.3*math.sin(w*3),bot+(top-bot)*w)
        L.append(rejilla('ala',40,14,ala,mat('membrana',(.018,.022,.02),rug=.4,esc=9,bump=.6,sss=.02)))
        L.append(tubo('hueso_ala',[P(k*1.6,1.2,7.4),P(k*5.0,2.9,11.0),P(k*9.0,3.4,11.0)],.13*s,m,r=[1,.7,.3]))
        for f in range(3): u=(f+1)/4; L.append(tubo('dedo_ala',[P(k*(1.6+7.4*u),1.2+2.2*u,7.4+5.2*u-1.6*u*u),P(k*(1.6+7.4*u),1.2+2.2*u,6.2+2.2*u)],.06*s,m,r=[1,.4]))
    return L
def monolitos(n,cx,cy,rad,hmin,hmax,m,sem=7,z=-1):
    r=R(sem); L=[]
    for i in range(n):
        a=r.uniform(0,6.28); d=rad*math.sqrt(r.uniform(.05,1)); h=r.uniform(hmin,hmax)*(1.3-d/rad*.6)
        L.append(caja((cx+d*math.cos(a),cy+d*math.sin(a)*.6,z+h/2),(r.uniform(2,5),r.uniform(2,5),h),m,.05,(r.normal(0,.22),r.normal(0,.22),r.uniform(0,3))))
    return L
def piedra_v(): return mat('piedra_v',(.055,.075,.058),(.010,.018,.014),rug=.45,esc=3,bump=1.0,spec=.7,dist=.08)
def sello_rel(c,rad,m,giro=(0,0,0),grosor=.08):
    """sello de diseño propio: tres anillos, siete trazos curvos que salen del centro y marcas angulares"""
    o=bpy.data.objects.new('sello',None); bpy.context.collection.objects.link(o); o.location=c; o.rotation_euler=giro; L=[]
    for k,rr in enumerate((1,.82,.3)):
        Q=[(rr*rad*math.cos(t),0,rr*rad*math.sin(t)) for t in np.linspace(0,6.2832,90)]; L.append(tubo('anillo',Q,grosor*rad*(1.1 if k==0 else .8),m))
    for i in range(7):
        a0=i/7*6.2832; Q=[(.3*rad*math.cos(a0+t*.9)*(1+t*1.7),0,.3*rad*math.sin(a0+t*.9)*(1+t*1.7)) for t in np.linspace(0,1,14)]; L.append(tubo('trazo',Q,grosor*rad*.7,m,r=np.linspace(1,.3,14)))
    for i in range(24):
        a=i/24*6.2832; L.append(tubo('marca',[(.86*rad*math.cos(a),0,.86*rad*math.sin(a)),(.95*rad*math.cos(a+.05),0,.95*rad*math.sin(a+.05)),(.9*rad*math.cos(a+.12),0,.92*rad*math.sin(a+.12))],grosor*rad*.4,m))
    for q in L: q.parent=o
    return L
if v=='mar': # Punto Nemo de noche: océano inmenso y vacío (k=vacio) · goleta con luces (k=barco) · tormenta con rayo (k=tormenta)
    k=ARG.get('k','vacio'); nueva((.006,.010,.016),.05); W_=mar(amp=.7 if k=='tormenta' else .45)
    luz('AREA',(-40,260,60),(0,0,0),2400*(1.6 if k=='tormenta' else 1),(.55,.65,.9),40); esf((-50,330,70),5,emis('luna',(.85,.9,1),4 if k!='tormenta' else 1.2))
    if k in('barco','tormenta'):
        rot=(.05 if k=='tormenta' else .02,.03,.35); B=[caja((3,24,.6),(2.6,11,1.8),M('madera'),.08,rot),caja((3,26,2.0),(1.8,3.4,1.4),M('madera'),.03,rot),cil((3,27.6,3.6),.3,2.4,M('hierro')),tubo('mastil',[(3,21,1.2),(3,21,8.5)],.09,M('madera')),tubo('mastil2',[(3,28.5,1.2),(3,28.5,7)],.08,M('madera'))]
        for i in range(4): caja((2.08,24.8+i*.55,2.1),(.04,.25,.3),emis('ventana_b',(1,.62,.28),6))
        luz('POINT',(2,24,3),None,60,(1,.6,.3),.2)
    if k=='tormenta':
        Q=[(-30,120,70)]; rr=R(3)
        for i in range(12): Q.append((Q[-1][0]+rr.normal(0,2.5),120,Q[-1][2]-6))
        tubo('rayo',Q,.35,emis('rayo',(.8,.85,1),60)); luz('AREA',(-30,110,40),(0,40,0),25000,(.75,.8,1),30)
    humo(.010 if k!='tormenta' else .018,(.7,.78,.9),(0,120,12),(500,300,30),.5)
    camara((0,-3,1.6),(0,60,2.4),30,(0,40,2),6); saca('mar_'+k,mas={'agua':[W_]})
if v=='rlyeh': # la ciudad que emerge (k=ciudad) · la puerta sellada con dos siluetas (k=puerta)
    k=ARG.get('k','ciudad'); nueva((.01,.02,.02),.05); pv=piedra_v()
    if k=='ciudad':
        W_=mar(amp=.4); monolitos(46,0,95,48,10,34,pv,7,-2); rejilla('isla',60,60,lambda u,w:(-60+120*u,60+70*w,-1.5+5*max(0,1-((u-.5)*2)**2-((w-.4)*2)**2)+.8*ruido(u*9,w*9)),pv)
        r=R(9)
        for i in range(40): x=r.uniform(-30,30); y=r.uniform(65,90); z=r.uniform(4,14); tubo('alga',[(x,y,z),(x+r.normal(0,.3),y,z-2),(x+r.normal(0,.4),y,z-4)],.08,mat('alga',(.02,.05,.02),rug=.5),r=[1,.7,.2])
        luz('AREA',(30,220,60),(0,90,0),5000,(.55,.75,.65),50); luz('AREA',(-20,20,30),(0,90,10),600,(.3,.4,.5),30)
        humo(.016,(.6,.8,.7),(0,100,15),(300,200,40),.5); camara((-4,-6,2.2),(0,80,14),30,(0,70,10),8); saca('rlyeh_ciudad',mas={'agua':[W_]})
    else:
        losas(-12,12,-4,14,1.8,'piedra',3); caja((0,14,10),(40,3,22),pv); caja((-2.8,12.2,6.5),(5,.8,13),pv,.05,(0,0,.25)); caja((3.2,12.6,6.5),(5,.8,13),pv,.05,(0,0,-.05))
        caja((0,13.6,6.5),(4,.3,13),emis('negro_p',(0,0,0),0)); luz('POINT',(0,15,4),None,160,(1,.05,.02),1)
        sello_rel((-2.5,11.75,8.0),1.7,pv,(0,0,.25)); sello_rel((3.1,12.15,8.0),1.7,pv,(0,0,-.05))
        persona(-1.2,5.0,0,1.75,M('silueta'),M('silueta'),4); persona(1.0,5.6,.2,1.7,M('silueta'),M('silueta'),6); luz('POINT',(-.6,4.4,1.4),None,25,(1,.62,.3),.1)
        luz('AREA',(-15,-10,25),(0,12,6),900,(.5,.7,.62),12); humo(.03,(.6,.8,.7),(0,8,6),(40,30,16),.5)
        camara((0,-6,1.0),(0,12,6.5),24,(0,5,1.5),5); saca('rlyeh_puerta')
if v=='cthulhu': # la criatura que se levanta del mar tras los monolitos (k=lejos) · los ojos rojos sobre el agua (k=ojos)
    k=ARG.get('k','lejos'); nueva((.008,.012,.016),.04)
    if k=='lejos':
        W_=mar(amp=.5); pv=piedra_v(); monolitos(30,0,80,40,8,26,pv,11,-2); C=cthulhu(0,125,-4,5.2,70)
        luz('AREA',(60,170,80),(0,120,30),30000,(.6,.75,1),40); luz('AREA',(-60,170,80),(0,120,30),18000,(.55,.7,1),40); luz('AREA',(-30,10,20),(0,90,20),700,(.35,.45,.6),30)
        humo(.008,(.6,.7,.8),(0,110,20),(300,240,80),.5); camara((0,-6,2.0),(0,110,30),26,(0,110,30),8); saca('cthulhu_lejos',mas={'agua':[W_],'cria':C})
    else:
        W_=mar(z=5.0,amp=.22,y1=200); C=cthulhu(0,6,0,1.0,80)
        luz('AREA',(7,12,12),(0,5,8),1800,(.55,.7,1),5); luz('AREA',(-7,10,11),(0,5,8),700,(.5,.65,.9),5); luz('AREA',(-5,-4,4),(0,6,8),160,(.3,.45,.55),5)
        humo(.012,(.6,.7,.8),(0,6,8),(40,40,16),.5); camara((0,-6.5,5.6),(0,6,7.9),36,(0,4.9,7.8),3.5); saca('cthulhu_ojos',mas={'agua':[W_],'cria':C})
if v=='sello': # bajo el agua: ruinas hundidas y la puerta sellada en el fondo; un brillo rojo en la grieta (k=lejos|cerca)
    k=ARG.get('k','lejos'); nueva((.0,.05,.07),.25); pv=piedra_v(); rejilla('fondo',90,90,lambda u,w:(-40+80*u,-5+70*w,.6*ruido(u*14,w*14)+.15*ruido(u*60,w*60)),M('tierra'))
    r=R(5)
    for i in range(9): x=r.choice([-1,1])*r.uniform(5,16); y=r.uniform(8,40); columna(x,y,r.uniform(3,7),.5,'piedra')
    monolitos(14,0,35,18,4,12,pv,5,-.5); caja((0,22,6),(14,2,12),pv,.1); sello_rel((0,20.9,6),4.2,pv)
    for t in np.linspace(.05,.95,6): tubo('grieta',[(-.2+t*.4,20.8,1),(.1,20.8,6),(-.1,20.8,11)],.03,emis('grieta',(1,.04,.02),9))
    luz('POINT',(0,20,6),None,90,(1,.05,.02),1)
    for i in range(5): luz('SPOT',(r.uniform(-12,12),r.uniform(0,30),40),(r.uniform(-6,6),20,0),40000,(.45,.8,.85),.5,10,.5)
    humo(.035,(.35,.65,.7),(0,20,15),(90,80,40),.75)
    if k=='lejos': camara((0,-8,4),(0,22,6),26,(0,20,6),5); saca('sello_lejos')
    else: camara((0,9,5.2),(0,21,6),30,(0,20.9,6),4); saca('sello_cerca')
if v=='idolo': # la figura tallada por el escultor: piedra verdinegra sobre un pedestal, vela y papeles viejos
    nueva((.01,.008,.006),.02); caja((0,0,-.4),(3,2,.8),M('madera'),.02)
    for i in range(5): caja((-.6+i*.25,-.3+i*.08,.005+i*.002),(.42,.56,.004),M('yeso'),0,(0,0,.3*i-.5))
    caja((0,.2,.06),(.26,.26,.12),M('piedra'),.01); jade=mat('jade_n',(.025,.05,.035),(.006,.012,.009),rug=.22,esc=40,bump=.5,spec=.9); cthulhu(0,.2,.04,.028,0,jade)
    vela(-.42,-.12,0,7,.16); luz('AREA',(.8,-1,1),(0,.2,.3),6,(.6,.7,.9),.6)
    camara((.06,-.62,.36),(0,.2,.27),60,(0,.2,.28),2.0); saca('idolo')
# ===== A003 v2 (2026-12-27, pedido del usuario): Cthulhu rediseñado para terror cósmico realista. UNA sola función maestra (cthulhu2) para todas las tomas =====
def piel_c2(): return mat('piel_c2',(.020,.032,.040),(.003,.006,.008),rug=.14,rug2=.55,esc=3.5,det=12,bump=1.0,besc=48,spec=1.0,dist=.03)
def membrana_c2():
    m=bpy.data.materials.new('membrana_c2'); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; o=nt.nodes['Material Output']
    tc=N(nt,'TexCoord'); vo=N(nt,'TexVoronoi',feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value=.45; nt.links.new(tc.outputs['Object'],vo.inputs['Vector'])
    nz=N(nt,'TexNoise'); nz.inputs['Scale'].default_value=6; nz.inputs['Detail'].default_value=10; nt.links.new(tc.outputs['Object'],nz.inputs['Vector'])
    vena=rampa(nt,nz.outputs[0],(.35,(.004,.005,.006)),(.65,(.011,.015,.018)))
    p.inputs['Roughness'].default_value=.32; p.inputs['Specular IOR Level'].default_value=.8; nt.links.new(vena,p.inputs['Base Color'])
    b=N(nt,'Bump'); b.inputs['Strength'].default_value=.6; b.inputs['Distance'].default_value=.02; nt.links.new(nz.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal'])
    tr=N(nt,'BsdfTranslucent'); tcol=rampa(nt,nz.outputs[0],(.3,(.006,.009,.01)),(.7,(.02,.04,.048))); nt.links.new(tcol,tr.inputs['Color'])
    mx=N(nt,'MixShader'); mx.inputs[0].default_value=.2; nt.links.new(p.outputs[0],mx.inputs[1]); nt.links.new(tr.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs['Surface']); return m
def tentaculo2(base,dirv,largo,r0,m,sem,rizo=1.,peso=.16,n=22,vent=True):
    """tentáculo maestro: largo, afilado, cae con su peso y se enrosca en la punta"""
    rr=R(sem); v=Vector(dirv).normalized(); Q=[Vector(base)]; eje=Vector(rr.normal(0,1,3)).normalized(); paso=largo/n
    for j in range(n):
        u=j/n; v=(v+Vector((0,0,-peso*(1-u*.4)))+Vector(rr.normal(0,.05,3))).normalized()
        if u>.35: v=(Matrix.Rotation(rizo*.5*(u-.35)*2.0,3,eje)@v).normalized()
        Q.append(Q[-1]+v*paso*(1-u*.25))
    rad=[max(.025,(1-j/n)**.9)*(1+.1*math.sin(j*2.3)) for j in range(n+1)]
    o=tubo('tentaculo2',Q,r0,m,r=rad,res=5)
    if vent and r0>.002:
        mv=bpy.data.materials.get('ventosa') or mat('ventosa',(.05,.058,.06),(.02,.025,.028),rug=.3,esc=20,bump=.4,spec=.8)
        for j in range(2,n-3):
            tg=(Q[j+1]-Q[j-1]).normalized(); pe=tg.cross(eje).normalized(); rj=r0*rad[j]
            for lado in(-.35,.35): q=Q[j]+(pe*math.cos(lado)+tg.cross(pe)*math.sin(lado))*rj*.82; esf(tuple(q),rj*.3,mv,(1,1,1),12)
    return o
def bulto(c,rad,m,amp=.18,fr=1.3,sem=0,nu=40,nv=24):
    """masa orgánica: elipsoide con relieve de ruido (sin esferas lisas)"""
    o=Vector((sem*7.1,sem*3.3,sem*1.7))
    def f(u,w):
        a=u*6.2832; b=w*math.pi; d=Vector((math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),-math.cos(b)))
        k=1+amp*noise.noise(d*fr+o)+amp*.35*noise.noise(d*fr*4+o)
        return (c[0]+d.x*rad[0]*k,c[1]+d.y*rad[1]*k,c[2]+d.z*rad[2]*k)
    return rejilla('bulto',nu,nv,f,m,cerrada=True)
def cthulhu2(x,y,z,s=1.,alas=1.,ojos=1.,m=None,mm=None,ntent=24):
    """DISEÑO MAESTRO. Cabeza de pulpo alargada que cae hacia atrás, rostro de tentáculos largos (sin ojos visibles: dos rendijas doradas mínimas),
    torso humanoide encorvado y huesudo, brazos largos con garras y alas de murciélago gigantes con membrana rasgada. Mira hacia -Y; z = cintura; alto ≈17·s"""
    m=m or piel_c2(); mm=mm or membrana_c2(); L=[]; P=lambda a,b,c:Vector((x+a*s,y+b*s,z+c*s)); S=lambda q:Vector((x+q[0]*s,y+q[1]*s,z+q[2]*s))
    # torso encorvado con costillas
    def torso(u,w):
        a=u*6.2832; t=w; ss=lambda e0,e1:min(1,max(0,(t-e0)/(e1-e0)))**2*(3-2*min(1,max(0,(t-e0)/(e1-e0)))); cy=.8-1.6*ss(.45,1); cz=t*7.3
        wx=1.6+1.6*ss(.12,.8); dy=1.1+.55*ss(.2,.75)
        if t>.88: wx*=1-(t-.88)*5.2; dy*=1-(t-.88)*3
        cost=.09*math.sin(t*46)*(1 if .28<t<.72 else 0)*max(0,-math.sin(a))**.5
        k=1+.06*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,t*6)))+cost
        return S((math.cos(a)*wx*k,cy+math.sin(a)*dy*k,cz))
    L.append(rejilla('torso',48,40,torso,m,cerrada=True))
    for i in range(9): L.append(bulto(tuple(P(0,1.75+.25*math.sin(i*.5),1.0+i*.68)),(.32*s,.34*s,.24*s),m,.3,2,i+3,16,10))   # púas de la columna
    for k in(-1,1): L.append(bulto(tuple(P(k*2.8,.35,6.5)),(1.45*s,1.25*s,1.1*s),m,.38,1.8,7+k))
    L.append(bulto(tuple(P(0,1.3,6.7)),(2.2*s,1.5*s,1.4*s),m,.3,1.4,11))   # joroba                               # hombros
    # cabeza: manto de pulpo que cae hacia atrás
    F,M_,T=Vector((0,-.9,7.7)),Vector((0,1.4,10.0)),Vector((0,5.6,9.2))
    def bez(t): return F*(1-t)**2+M_*2*t*(1-t)+T*t*t
    def cab(u,w):
        t=-.12+1.12*w; tt=max(0,t); c=bez(tt); tg=(bez(min(1,tt+.01))-bez(max(0,tt-.01))).normalized()
        if t<0: c=F+Vector((0,-1,0))*(-t)*5.3*.9
        r=1.75*max(0,math.sin(math.pi*(.2+.8*tt)))**.7 if t>=0 else .95*math.sqrt(max(0,1-(t/.12)**2))
        X=Vector((1,0,0)); U=tg.cross(X).normalized()
        if U.z<0: U=-U
        a=u*6.2832; d=X*math.cos(a)*.86+U*math.sin(a); q=c+d*r
        k=.22*noise.noise(q*.4)+.08*noise.noise(q*2.0)+.09*math.sin(a*9+2.5*noise.noise(q*.7))*min(1,tt*4)+.05*math.sin(tt*70+3*noise.noise(q*.4))
        return S(q+d*k*r*.6)
    L.append(rejilla('cabeza',56,48,cab,m,cerrada=True))
    for k in(-1,1):
        L.append(tubo('cresta',[S((k*.8,-1.0,8.1)),S((k*1.3,.5,9.3)),S((k*1.1,2.8,9.9)),S((k*.4,5.0,9.4))],.15*s,m,r=[.5,1,.8,.2]))
        if ojos>0: L.append(esf(tuple(P(k*.8,-1.42,7.5)),.045*s,emis('rendija_oro',(1,.62,.18),2.2*ojos),(1.7,.45,.35)))
    # rostro: tentáculos largos, en tres filas
    r=R(1926)
    for i in range(ntent):
        a=-1+2*(i+r.uniform(-.3,.3))/(ntent-1); fila=i%2; b=P(a*1.25*(1-fila*.15),-1.45+abs(a)*.6+fila*.25,7.15-fila*.35-abs(a)*.35)
        dv=(a*.9,-1.0+fila*.2,-.8); largo=s*(8.4-abs(a)*2.8-fila*.9+r.uniform(-.9,.9)); r0=s*(.4-abs(a)*.1-fila*.05)
        L.append(tentaculo2(b,dv,largo,r0,m,i*13+5,rizo=r.uniform(2.0,4.0)*(1 if a>0 else -1),peso=r.uniform(.05,.13)))
    # brazos y garras
    for k in(-1,1):
        Sh,E,W=P(k*3.4,.2,5.9),P(k*4.7,-1.3,3.3),P(k*3.3,-3.6,4.6)
        L.append(tubo('brazo2',[Sh,(Sh+E)/2+Vector((k*.2,0,0))*s,E,(E+W)/2,W],.55*s,m,r=[1,.8,.62,.5,.42],res=5)); L.append(bulto(tuple(E),(.45*s,.45*s,.45*s),m,.35,2.2,30+k,18,10))
        for g in range(4):
            a=(g-1.5)*.32; d1=Vector((k*math.sin(a)*.9,-.9,-.05+g*.08)).normalized(); A=W+d1*.6*s; B=A+(d1+Vector((0,-.1,-.6))).normalized()*.7*s; C=B+(d1+Vector((0,.3,-1.4))).normalized()*.55*s
            L.append(tubo('dedo2',[W,A,B,C],.13*s,m,r=[1,.75,.5,.08],res=4))
    # alas de murciélago (alas=0 plegadas … 1 abiertas)
    lerp=lambda p,q,t:Vector(p)*(1-t)+Vector(q)*t
    for k in(-1,1):
        B=P(k*1.5,1.3,6.6); Wr=S(lerp((k*2.8,2.6,10.8),(k*5.8,2.9,12.8),alas)); A=P(k*1.7,1.7,1.2)
        tips=[S(lerp(p,q,alas)) for p,q in (((k*3.6,3.0,14.2),(k*9.5,3.8,18.0)),((k*4.8,3.4,10.5),(k*14.5,4.6,13.6)),((k*4.6,3.5,6.6),(k*14.0,5.0,7.2)),((k*3.4,3.1,2.8),(k*9.6,4.4,2.4)))]
        L.append(tubo('humero',[B,(B+Wr)/2+Vector((0,.3,.4))*s,Wr],.3*s,m,r=[1,.7,.55],res=5)); L.append(bulto(tuple(Wr),(.38*s,.38*s,.38*s),m,.3,2,40+k,16,10))
        for j,tp in enumerate(tips):
            mid=(Wr+tp)/2+Vector((0,.25*s,0)); L.append(tubo('dedo_ala',[Wr,mid,tp],.13*s,m,r=[1,.55,.12],res=4))
            L.append(tubo('garfio',[tp,tp+(tp-Wr).normalized()*.35*s+Vector((0,0,-.25*s))],.04*s,m,r=[1,.1],res=3)) if j==0 else None
        cad=[(tips[i],tips[i+1],Wr) for i in range(3)]+[(tips[3],A,Wr),(A,Wr,B)]
        for ci,(ta,tb,hub) in enumerate(cad):
            nrm=(ta-hub).cross(tb-hub).normalized(); sem=Vector((ci*3.7+k,ci*1.3,k*2.1))
            def mem(u,w,ta=ta,tb=tb,hub=hub,nrm=nrm,ci=ci):
                e=ta*(1-w)+tb*w; rad=e-hub; f=u*(1-(.3 if ci<4 else .12)*math.sin(math.pi*w)*u**4)
                return tuple(hub+rad*f+nrm*(.05*rad.length*math.sin(math.pi*w)*math.sin(math.pi*u)))
            rasg=lambda u,w,sem=sem: u>.6 and noise.noise(Vector((u*7,w*7,0))+sem)>.42
            L.append(rejilla('membrana',22,18,mem,mm,quita=rasg))
    return L
if v=='cthulhu2': # DISEÑO MAESTRO · k=maestra (ficha de referencia) | sombra (dormido bajo el agua, solo silueta) | tentaculos (rompen el agua junto a la goleta) | emerge (clímax, alas abiertas, escala) | rostro (primer plano final)
    k=ARG.get('k','maestra'); al=float(ARG.get('alas',{'maestra':.85,'sombra':.12,'emerge':1,'rostro':.55}.get(k,1)))
    if k=='maestra':
        nueva((.002,.003,.005),.02); caja((0,10,-.5),(200,200,1),M('piedra')); C=cthulhu2(0,0,0,1,al,1)
        luz('AREA',(-14,22,20),(0,0,8),12000,(.45,.65,1),8); luz('AREA',(16,20,14),(0,0,8),9000,(.45,.65,1),8); luz('AREA',(8,-22,4),(0,0,8),350,(.6,.7,.85),12); luz('AREA',(-10,-14,1),(0,-2,7),200,(1,.65,.25),4)
        humo(.0008,(.6,.7,.85),(0,10,10),(120,120,40),.4); camara((10,-30,7.5),(0,0,8.6),48,(0,-1,8),11); saca('cth_maestra',mas={'cria':C})
    elif k=='sombra':
        nueva((0,.03,.045),.12); pv=piedra_v(); rejilla('fondo',90,90,lambda u,w:(-70+140*u,-5+110*w,.8*ruido(u*14,w*14)),M('tierra')); monolitos(9,0,40,34,3,11,pv,13,-.5)
        C=cthulhu2(0,72,-3,3.3,al,1.2); r=R(8)
        for i in range(5): luz('SPOT',(r.uniform(-25,25),r.uniform(30,80),90),(r.uniform(-8,8),60,0),60000,(.4,.75,.85),.6,7,.5)
        luz('AREA',(0,150,45),(0,70,25),120000,(.25,.55,.7),50); humo(.03,(.3,.6,.68),(0,60,30),(200,200,90),.75)
        camara((-2,-6,2.2),(0,72,27),24,(0,72,25),9); saca('cth_sombra',mas={'cria':C})
    elif k=='tentaculos':
        nueva((.006,.010,.016),.05); W_=mar(amp=.5); pk=piel_c2(); C=[]
        rot=(.02,.03,.35); [caja((3,24,.6),(2.6,11,1.8),M('madera'),.08,rot),caja((3,26,2.0),(1.8,3.4,1.4),M('madera'),.03,rot),tubo('mastil',[(3,21,1.2),(3,21,8.5)],.09,M('madera')),tubo('mastil2',[(3,28.5,1.2),(3,28.5,7)],.08,M('madera'))]
        for i in range(4): caja((2.08,24.8+i*.55,2.1),(.04,.25,.3),emis('ventana_b',(1,.62,.28),6))
        luz('POINT',(2,24,3),None,90,(1,.6,.3),.2)
        for i,(bx,by,dx,ln,rz) in enumerate(((-7,38,.25,26,1.3),(-2,46,-.1,34,-1.1),(9,40,-.35,28,1.5),(14,52,-.2,22,-1.2),(-14,56,.3,20,1.0))):
            C.append(tentaculo2((bx,by,-3),(dx,-.25,1),ln,1.15-i*.08,pk,i*7+2,rizo=rz,peso=-.02))
        luz('AREA',(-20,140,40),(0,40,10),9000,(.5,.65,1),40); esf((-30,260,40),5,emis('luna',(.85,.9,1),3)); luz('AREA',(20,-10,10),(0,40,10),400,(.35,.45,.6),20)
        humo(.012,(.7,.78,.9),(0,120,12),(500,300,40),.5); camara((0,-3,1.6),(1,60,9),30,(0,40,6),8); saca('cth_tentaculos',mas={'agua':[W_],'cria':C})
    elif k=='emerge':
        nueva((.006,.010,.016),.05); W_=mar(amp=.5,y1=520); pv=piedra_v(); monolitos(26,-5,150,70,8,28,pv,11,-2); C=cthulhu2(0,195,-10,10,al,2.5)
        luz('AREA',(0,420,230),(0,195,70),1400000,(.5,.68,1),120); luz('AREA',(-140,330,80),(0,195,70),300000,(.4,.6,1),60); luz('AREA',(150,320,90),(0,195,70),260000,(.45,.65,1),60); luz('AREA',(40,0,40),(0,195,60),2500,(.35,.45,.6),40)
        esf((-20,700,200),18,emis('luna',(.85,.9,1),2.5))
        rot=(.02,.03,-.4); [caja((7,36,.6),(2.6,11,1.8),M('madera'),.08,rot),caja((7,38,2.0),(1.8,3.4,1.4),M('madera'),.03,rot),tubo('mastil',[(7,33,1.2),(7,33,8.5)],.09,M('madera'))]
        for i in range(4): caja((6.1,36.8+i*.55,2.1),(.04,.25,.3),emis('ventana_b',(1,.62,.28),8))
        luz('POINT',(6,35,3),None,120,(1,.6,.3),.2); humo(.0018,(.5,.6,.75),(0,200,60),(600,500,200),.55)
        camara((0,-6,1.8),(0,195,58),24,(0,195,60),9); saca('cth_emerge',mas={'agua':[W_],'cria':C})
    else:
        nueva((.004,.007,.012),.03); W_=mar(z=2.4,amp=.18,y1=160); C=cthulhu2(0,0,0,1,al,1)
        luz('AREA',(-6,11,13),(0,1,8.5),5200,(.45,.65,1),4); luz('AREA',(10,6,11),(0,0,8.5),2600,(.45,.65,1),4); luz('AREA',(7,-7,2.6),(0,-1,7.2),40,(1,.62,.22),2); luz('AREA',(-4,-12,6),(0,0,8),12,(.35,.45,.6),8)
        humo(.005,(.6,.7,.85),(0,0,8),(60,60,20),.5); camara((3.0,-13.5,6.0),(0,-1,7.0),50,(0,-1.4,7.4),4); saca('cth_rostro',mas={'agua':[W_],'cria':C})
if v=='idolo2': # el ídolo del escultor con el diseño maestro: piedra verdinegra, vela y papeles
    nueva((.01,.008,.006),.02); caja((0,0,-.4),(3,2,.8),M('madera'),.02)
    for i in range(5): caja((-.6+i*.25,-.3+i*.08,.005+i*.002),(.42,.56,.004),M('yeso'),0,(0,0,.3*i-.5))
    caja((0,.2,.05),(.3,.26,.1),M('piedra'),.01); jade=mat('jade_n2',(.022,.04,.03),(.004,.009,.007),rug=.25,esc=30,bump=.6,besc=90,spec=.9)
    bulto((0,.24,.13),(.07,.06,.05),jade,.25,2,4); cthulhu2(0,.2,.13,.0185,.3,0,jade,jade,24)
    vela(-.42,-.12,0,7,.16); luz('AREA',(.8,.9,1),(0,.2,.3),9,(.5,.65,1),.5); luz('AREA',(.8,-1,1),(0,.2,.3),2,(.6,.7,.9),.6)
    camara((.1,-.66,.3),(0,.2,.29),60,(0,.18,.29),2.4); saca('idolo2')
if v=='rlyeh2': # R'lyeh: muros inclinados que se cruzan en ángulos imposibles, escalinata torcida y dos marineros diminutos
    nueva((.008,.016,.016),.06); pv=piedra_v(); W_=mar(amp=.35)
    for i,(cx,cy,w,h,rx,ry,rz) in enumerate(((-14,60,10,60,.0,.28,.2),(16,70,12,70,.1,-.32,-.25),(-3,95,30,80,-.22,.05,.05),(4,52,8,30,.35,.4,.6),(-24,85,9,55,.15,-.18,.9))):
        caja((cx,cy,h/2-4),(w,4,h),pv,.05,(rx,ry,rz))
    for j in range(14): caja((-1+j*.35,30+j*1.6,j*1.05-.6),(10-j*.25,1.7,1.1),pv,.02,(0,-.12-j*.012,.12+j*.015))
    persona(-1.5,34.5,0,1.75,M('silueta'),M('silueta'),4); persona(.3,36.2,.3,1.7,M('silueta'),M('silueta'),6); luz('POINT',(-.6,33.6,2.6),None,40,(1,.62,.3),.1)
    luz('AREA',(10,160,90),(0,70,30),60000,(.45,.75,.7),60); luz('AREA',(-30,20,20),(0,70,20),1500,(.3,.45,.5),30); humo(.02,(.55,.78,.72),(0,80,30),(300,220,90),.55)
    camara((2,-4,1.4),(0,60,24),26,(0,35,3),8); saca('rlyeh_angulos',mas={'agua':[W_]})
# ===== A003 v3 (2026-12-27, pedido del usuario): la puerta se abre y la bestia sale; final en el abismo real =====
def bisagra(c):
    o=bpy.data.objects.new('bisagra',None); bpy.context.collection.objects.link(o); o.location=c; return o
def saca_capa(nom):
    """capa con transparencia (RGBA premultiplicado, color lineal) para animar en el montaje"""
    s=bpy.context.scene; s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; r=OUT+nom+'.exr'; s.render.filepath=r; t=time.time(); bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(r); im.colorspace_settings.name='Non-Color'; q=np.empty(len(im.pixels),np.float32); im.pixels.foreach_get(q); w,h=im.size; q=q.reshape(h,w,4)[::-1]; bpy.data.images.remove(im); os.remove(r)
    np.save(OUT+nom+'.npy',q.astype(np.float16)); print(nom,q.shape,'%.0f s'%(time.time()-t),flush=True)
def objs_de(fn):
    antes=set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in antes]
if v=='puerta2': # la puerta de R'lyeh (mismo encuadre que rlyeh_puerta): ap=0…1 cuánto se abre · b=0…1 cuánto ha salido la criatura · k=cerca (sobre el hombro de los marineros)
    # capa=fondo (abierta, sin hojas ni criatura; máscaras gente y hueco) | hojas (solo las hojas cerradas, RGBA + esquinas para girarlas) | cria (solo la criatura en el umbral, RGBA)
    ap=float(ARG.get('ap',0)); b=float(ARG.get('b',0)); k=ARG.get('k','ancho'); capa=ARG.get('capa','')
    if capa=='fondo': ap,b=1,0
    if capa=='hojas': ap,b=0,0
    if capa=='cria': ap,b=1,1
    nueva((.01,.02,.02),.05); pv=piedra_v()
    MUROS=objs_de(lambda:(losas(-12,12,-4,14,1.8,'piedra',3),losas(-5.6,5.6,12.6,46,1.8,'piedra',5),caja((-12.65,14,10),(14.7,3,22),pv),caja((12.65,14,10),(14.7,3,22),pv),caja((0,14,17.5),(10.8,3,9),pv,.05,(0,.03,0))))
    HUECO=objs_de(lambda:(caja((-6.1,30,7),(1,32,15),pv),caja((6.1,30,7),(1,32,15),pv),caja((0,30,14.8),(13,32,1),pv),caja((0,46.5,7),(13,1,15),emis('fondo_n',(0,0,0),0))))
    HOJAS=[]
    for lado,sg in((-1,1),(1,-1)):
        def hj(lado=lado,sg=sg):
            h=bisagra((lado*5.35,13.0,0)); h.rotation_euler=(0,0,sg*ap*math.radians(82)); hoja=caja((-lado*2.65,0,6.5),(5.3,.8,13),pv,.04); hoja.parent=h
            sello_rel((0,0,0),1.7,pv); se=[o for o in bpy.data.objects if o.type=='EMPTY' and o.name.startswith('sello')][-1]; se.parent=h; se.location=(-lado*2.65,-.45,8.0)
        HOJAS+=objs_de(hj)
    luz('AREA',(0,40,7),(0,10,6),900*max(ap,.05),(.3,.62,.68),10); humo(.03+.03*ap,(.4,.68,.66),(0,30,7),(12,30,14),.6)
    if ap>0: humo(.004+.018*ap,(.5,.72,.7),(0,9,5),(14,9,10),.5)
    C=cthulhu2(0,32-17.5*b,-2.0,1.0,0,1.2) if b>0 else []
    GENTE=objs_de(lambda:(persona(-1.2,5.0,0,1.75,M('silueta'),M('silueta'),4),persona(1.0,5.6,.2,1.7,M('silueta'),M('silueta'),6)))
    luz('POINT',(-.6,4.4,1.4),None,40,(1,.62,.3),.1); luz('AREA',(-1,4,2),(0,13,6),25*b,(1,.62,.3),2) if b>0 else None
    luz('AREA',(-15,-10,25),(0,12,6),900,(.5,.7,.62),12); humo(.025,(.6,.8,.7),(0,4,6),(40,20,16),.5)
    if k=='cerca': camara((1.6,7.6,0.9),(0,14,7.4),24,(0,13,6.8),6); saca('puerta_cerca',mas={'cria':C}); sys.exit()
    cam=camara((0,-6,1.0),(0,12,6.5),24,(0,5,1.5),5)
    if capa=='fondo':
        for o in HOJAS:
            if o.type!='EMPTY': o.hide_render=True
            for c in o.children_recursive: c.hide_render=True
        saca('puerta_fondo',mas={'gente':[o for o in GENTE if o.type=='MESH'],'hueco':[o for o in HUECO if o.type=='MESH']})
    elif capa in('hojas','cria'):
        import json; from bpy_extras.object_utils import world_to_camera_view as w2c
        vis=set(HOJAS+[q for o in HOJAS for q in o.children_recursive]) if capa=='hojas' else set(C)
        for o in bpy.data.objects:
            if o.type not in('MESH','CURVE') or o in vis: continue
            if capa=='cria' and (o in MUROS): o.is_holdout=True
            else: o.visible_camera=False
        if capa=='hojas':
            sc=bpy.context.scene; dep=bpy.context.evaluated_depsgraph_get(); px=lambda P:(lambda q:[round(q.x*1188,1),round((1-q.y)*2112,1)])(w2c(sc,cam,Vector(P)))
            Q={}
            for nom,lado,sg in(('izq',-1,1),('der',1,-1)):
                L=[]
                for ang in np.linspace(0,82,13):
                    a_=sg*math.radians(ang); hx,hy=lado*5.35,13.0; P=[]
                    for lx,lz in((0,13),(-lado*5.3,13),(-lado*5.3,0),(0,0)):
                        P.append(px((hx+lx*math.cos(a_)+.4*math.sin(a_),hy+lx*math.sin(a_)-.4*math.cos(a_),lz)))
                    L.append([round(float(ang)/82,4),P])
                Q[nom]=L
            Q['fuga']=px((0,1e5,1.0)); json.dump(Q,open(OUT+'puerta_quads.json','w'))
        saca_capa('puerta_'+capa)
    else: saca('puerta_a%d_b%d'%(round(ap*100),round(b*100)),mas={'cria':C} if C else {})
if v=='abismo': # el océano real: k=sub (un sumergible con sus focos baja hacia la oscuridad) · k=sombra (más abajo, una forma inmensa, distinta de Cthulhu, apenas se adivina)
    k=ARG.get('k','sub'); nueva((0,.008,.014),.02)
    rejilla('talud',90,90,lambda u,w:(-60+120*u,10+90*w,-8-40*w**1.3+3*ruido(u*8,w*8)+.6*ruido(u*40,w*40)),M('tierra'))
    pin=mat('casco',(.55,.45,.22),(.3,.24,.1),rug=.35,esc=6,bump=.2)
    def sub(x,y,z):
        cil((x,y,z),.9,4,pin,rot=(math.pi/2,0,0)); esf((x,y-2,z),.9,pin); esf((x,y+2,z),.9,M('hierro')); esf((x,y-2.6,z),.5,emis('cupula',(.8,.9,1),2))
        for dx in(-.8,.8): luz('SPOT',(x+dx,y-2.4,z-.3),(x+dx*3,y-25,z-14),9000,(.85,.92,1),.2,28,.4); esf((x+dx,y-2.4,z-.3),.18,emis('foco',(1,.95,.85),40))
        esf((x,y+2.9,z+.6),.12,emis('baliza',(1,.6,.2),30))
    if k=='sub':
        sub(1.5,26,-6); luz('POINT',(-1,22,-4),None,300,(.5,.7,.8),2); r=R(4)
        for i in range(3): luz('SPOT',(r.uniform(-20,20),r.uniform(10,50),40),(r.uniform(-5,5),30,-20),20000,(.3,.6,.75),.6,8,.5)
        humo(.028,(.35,.62,.7),(0,40,-15),(140,140,80),.7); camara((-4,15,-2.5),(1.5,30,-10),30,(1.5,26,-6),7); saca('abismo_sub')
    else:
        sub(-3,22,-5); pk=mat('piel_x',(.02,.02,.025),(.004,.004,.006),rug=.2,rug2=.5,esc=3,bump=.9,besc=40,spec=.9); r=R(66)
        bulto((4,95,-38),(30,22,18),pk,.25,1.2,9,60,40)
        for i in range(16): a=i/16*6.28; tentaculo2((4+24*math.cos(a),80,-38+14*math.sin(a)),(math.cos(a)*.8,-1,math.sin(a)*.8),r.uniform(40,70),3.5,pk,i*5+1,rizo=r.uniform(1.5,3)*(1 if i%2 else -1),peso=.02,vent=False)
        luz('AREA',(4,160,-20),(4,95,-38),70000,(.25,.5,.6),80); humo(.03,(.3,.58,.66),(0,60,-25),(200,200,100),.7)
        camara((-6,2,0),(-1,40,-18),28,(-3,22,-10),9); saca('abismo_sombra')
if v=='calamar': # un calamar de las profundidades en silueta, iluminado de lado por un foco (animal real, sin rasgos de ninguna marca)
    nueva((0,.008,.014),.02); pc=mat('calamar',(.14,.05,.05),(.05,.015,.02),rug=.25,rug2=.5,esc=5,bump=.6,besc=50,spec=.9,sss=.05)
    bulto((0,4,0),(1.1,3.6,1.1),pc,.08,1.0,3,48,30); bulto((0,7.2,0),(2.3,.9,.12),pc,.1,1.2,4,30,16); bulto((0,.1,0),(.95,1.1,.95),pc,.1,1.5,5,30,20)
    for kx in(-1,1): esf((kx*.82,-.1,.15),.32,mat('ojo_c',(.01,.01,.012),rug=.05,spec=1),(.4,1,1))
    for i in range(8): a=i/8*6.28; tentaculo2((.5*math.cos(a),-.8,.5*math.sin(a)),(.35*math.cos(a),-1,.35*math.sin(a)),4.2+.6*math.sin(i*1.7),.24,pc,i*9+2,rizo=1.6*(1 if i%2 else -1),peso=.03)
    for kx in(-1,1): tentaculo2((kx*.3,-.9,-.2),(kx*.25,-1,-.1),11,.11,pc,40+kx,rizo=.9*kx,peso=.015,n=30)
    luz('SPOT',(-9,-6,4),(0,1,0),14000,(.8,.9,1),.3,26,.5); luz('AREA',(4,14,6),(0,2,0),600,(.3,.55,.65),8)
    humo(.03,(.35,.62,.7),(0,0,0),(60,60,40),.7); camara((9,-11,-2.5),(0,-.5,0),38,(0,0,0),6); saca('calamar')
