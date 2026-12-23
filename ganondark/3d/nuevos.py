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
