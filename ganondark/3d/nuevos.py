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
