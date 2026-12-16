"""Piezas sueltas para armar un escenario nuevo en pocas líneas. Ejemplos completos: nuevos.py"""
from figuras import *
_MT=dict(madera=((.085,.045,.022),(.022,.011,.006),dict(rug=.35,rug2=.7,esc=6,bump=.35,estira=(1,1,.2),dist=.006)),piedra=((.15,.125,.095),(.045,.036,.028),dict(rug=.92,esc=2.2,bump=.9,dist=.05)),ladrillo=((.20,.075,.045),(.07,.025,.018),dict(rug=.9,esc=7,bump=.8,dist=.02)),yeso=((.22,.18,.14),(.07,.05,.038),dict(rug=.92,esc=1.6,bump=.5,dist=.02)),losa=((.10,.085,.068),(.028,.022,.018),dict(rug=.22,rug2=.75,esc=1.6,bump=.6,dist=.02)),tierra=((.07,.048,.030),(.022,.015,.010),dict(rug=.95,esc=3,bump=.9,dist=.08)),hierro=((.045,.043,.042),(.015,.012,.011),dict(rug=.45,rug2=.75,metal=.9,esc=14,bump=.5,dist=.004)),laton=((.60,.40,.15),(.22,.12,.04),dict(rug=.3,rug2=.6,metal=1,esc=40,bump=.2,dist=.002)),tela_negra=((.016,.015,.018),(.006,.006,.007),dict(rug=.85,esc=6,bump=.3)),tela_roja=((.16,.018,.014),(.05,.008,.007),dict(rug=.8,esc=6,bump=.3,sheen=.3)),cera=((.74,.62,.40),(.5,.38,.2),dict(rug=.45,esc=8,bump=.15,sss=.4)),hueso=((.60,.52,.38),(.28,.21,.13),dict(rug=.6,esc=9,bump=.3,dist=.004)),corteza=((.055,.042,.032),(.016,.012,.009),dict(rug=.95,esc=5,bump=1.,estira=(3,3,.5),dist=.04)),silueta=((.012,.011,.011),(.006,.006,.006),dict(rug=.95,bump=0)))
_mc={}
def M(n):
    """material por nombre: """
    if n not in _mc: a,b,k=_MT[n]; _mc[n]=mat(n,a,b,**k)
    return _mc[n]
M.__doc__+=', '.join(_MT)
def vela(x,y,z=0,e=4,h=.14,r=.022): cil((x,y,z+h/2),r,h,M('cera'),r*.94); esf((x,y,z+h+r*.9),r*.30,emis('llama',(1,.56,.18),90),(1,1,2.9)); return luz('POINT',(x,y,z+h+r*1.6),None,e,(1,.60,.25),r*.5)
def columna(x,y,h=3.4,r=.26,m='piedra'): m=M(m); cil((x,y,h/2),r,h,m,r*.92,n=28); cil((x,y,.10),r*1.5,.2,m,r*1.35,n=28); cil((x,y,h-.12),r*1.05,.24,m,r*1.6,n=28); caja((x,y,h+.06),(r*3.3,r*3.3,.14),m,.015)
def arco(x0,x1,y,h=3.4,g=.34,ojiva=.75,m='piedra',n=26):
    """arco entre dos columnas (plano XZ) con dovelas"""
    c=(x0+x1)/2; a=(x1-x0)/2; P=[(c+a*math.cos(t),y,h+a*(math.sin(t)**(1-.35*ojiva*0))*(1+.35*ojiva*(1-abs(math.cos(t))))) for t in np.linspace(0,math.pi,n)]
    for i in range(n-1): p,q=Vector(P[i]),Vector(P[i+1]); d=q-p; caja((p+q)/2,(d.length*.985,g*1.2,g),M(m),.012,(0,-math.atan2(d.z,d.x),0))
def losas(x0,x1,y0,y1,t=.9,m='losa',sem=1,z=0):
    r=R(sem); y=y0; j=0
    while y<y1:
        x=x0-(j%2)*t*.5
        while x<x1: caja((x+t/2,y+t*.35,z-.10+r.normal(0,.004)),(t*.985,t*.69,.2),M(m),.012,(r.normal(0,.004),r.normal(0,.004),0)); x+=t
        y+=t*.70; j+=1
def arbol_seco(x,y,h=6,r0=.16,sem=1,m='corteza',niv=4):
    r=R(sem)
    def ra(P,d,l,g,n):
        Q=[Vector(P)]; v=Vector(d)
        for _ in range(6): v=(v+Vector(r.normal(0,.10,3))).normalized(); Q.append(Q[-1]+v*l/6)
        tubo('rama',Q,g,M(m),r=np.linspace(1,.5,7),res=3)
        if n:
            for _ in range(3 if n<niv else 5): k=int(r.integers(3,7)); ra(Q[k],(v+Vector(r.normal(0,.62,3))+Vector((0,0,.18))).normalized(),l*.58,g*.46,n-1)
    ra((x,y,-.1),(r.normal(0,.05),r.normal(0,.05),1),h*.6,r0,niv-1)
def ventana(x,y,z,w=1.,h=2.4,f=3,col=(.62,.75,1),barras=2):
    P=[(x-w/2,y,z),(x+w/2,y,z),(x+w/2,y,z+h-w/2)]+[(x+w/2*math.cos(a),y,z+h-w/2+w/2*math.sin(a)) for a in np.linspace(0,math.pi,18)[1:-1]]+[(x-w/2,y,z+h-w/2)]; malla('vent',P,[tuple(range(len(P)))],emis('cielo_v',tuple(a*b for a,b in zip(col,TONO)),f*KLUZ))
    for i in range(1,barras+1): caja((x-w/2+w*i/(barras+1),y-.03,z+h/2),(.03,.03,h),M('hierro'))
    for i in range(1,int(h/.45)): caja((x,y-.03,z+i*.45),(w,.03,.03),M('hierro'))
    return luz('AREA',(x,y-.25,z+h*.55),(x,y-6,0),70*w*h/2.4,col,w)
