from comun import *
def ruido(x,y,z=0): return noise.noise(Vector((x,y,z)))
def pliegue(a,z,s=0):
    # arrugas finas de tela pesada: crestas alargadas que caen
    return sum(A*(1-2.2*abs(ruido(a*n+s+z*d,z*e+s*2.1,n))) for A,n,d,e in((.030,2.3,.5,1.1),(.017,4.6,-.9,2.0),(.009,9.5,1.3,3.6),(.004,19,-1.,7.)))
AMA=dict(c1=(.50,.30,.035),c2=(.16,.085,.012))
def tela_mat(nom='tela',c1=(.50,.30,.035),c2=(.15,.08,.012),rug=.82): return mat(nom,c1,c2,rug=rug,esc=3.2,bump=.5,besc=170,sheen=.25,dist=.003)
def rey(x=0,y=0,h=2.55,giro=0,m=None,sem=5,nu=420,nv=150,broche=None,res=1):
    """figura alta con manto raído y capucha; dentro de la capucha no hay nada. Mira hacia -Y. Devuelve la lista de objetos."""
    r=R(sem); m=m or tela_mat(); ng=negro(); L=[]; k=h/2.55
    S=2.06 # altura de hombros
    def man(u,w):
        a=u*2*math.pi-math.pi/2; z=w; # w 0 abajo, 1 cuello
        zz=S*w; caida=max(0,1-w)
        an=.165+.25*(1-w)**1.5; hom=math.exp(-((w-.90)/.10)**2)*.125; rx=an*1.0+hom; ry=an*.82+hom*.35
        cierre=max(0,(w-.93)/.07); rx*=1-.62*cierre**1.5; ry*=1-.45*cierre**1.5
        f=sum(A*math.sin(n*a+ph+1.6*ruido(w*1.3,n*.7)) for A,n,ph in((.026,8,.4),(.021,13,2.1),(.013,21,4.),(.007,37,1.)))*(.35+caida*1.9)
        f+=.07*ruido(math.cos(a)*1.4,math.sin(a)*1.4,w*1.1)*(.4+caida)
        q=1+(f+.9*pliegue(a*1.2,zz))/max(.12,an)
        return (math.cos(a)*rx*q,math.sin(a)*ry*q,zz-.04*caida*ruido(a*2,5))
    roto=[ .16*abs(ruido(i*.043,3.1))+.20*max(0,ruido(i*.19,9.2))+.10*max(0,ruido(i*.61,1.7)) for i in range(nu)]
    def q(u,w):
        i=int(u*nu)%nu
        if w<roto[i]*1.15: return True
        return ruido(u*70,w*26,4)>.52+w*1.1
    o=rejilla('manto',nu,nv,man,m,True,True,q); L.append(o)
    # capa exterior corta, sobre los hombros
    def capa(u,w):
        a=u*2*math.pi-math.pi/2; zz=1.42+(S+.03-1.42)*w; an=.335-.12*w; hom=math.exp(-((w-.66)/.26)**2)*.095; c=max(0,(w-.88)/.12); rx=(an+hom)*(1-.6*c**1.5); ry=(an*.80+hom*.4)*(1-.42*c**1.5)
        f=sum(A*math.sin(n*a+ph) for A,n,ph in((.022,6,1.),(.018,11,.2),(.010,19,3.)))*(1.5-w)+.05*ruido(math.cos(a)*2,math.sin(a)*2,w*1.5+7); q=1+(f+1.5*pliegue(a*1.1,zz*1.4,3.3)*(1.15-.7*w))/an; return (math.cos(a)*rx*q,math.sin(a)*ry*q,zz)
    ro2=[.10*abs(ruido(i*.07,13.1))+.22*max(0,ruido(i*.23,19.2)) for i in range(nu)]
    L.append(rejilla('capa',nu,170,capa,m,True,True,lambda u,w:w<ro2[int(u*nu)%nu]))
    # capucha: cáscara con abertura, pico caído atrás; interior absolutamente negro
    def cap(u,w,g=0):
        a=u*2*math.pi-math.pi/2; e=w*math.pi/2*1.06; ce=math.cos(e); fr=max(0,-math.sin(a)); n=1+.05*math.sin(6*a+w*5)+.06*ruido(math.cos(a)*2,math.sin(a)*2,w*3+2)+3.2*pliegue(a*.9,w*1.3,7.7)
        rx=(.185+.03*(1-w))*n-g; ry=(.215+.05*fr)*n-g; zb=S-.10; alt=.50-g
        x=math.cos(a)*rx*ce**.62 if ce>0 else 0; y=math.sin(a)*ry*(ce**.55 if ce>0 else 0)+.06*w**2+.02
        zz=alt*math.sin(min(e,math.pi/2)); return (x,y-.03-.16*(zz/alt)**2.2*(1 if y<.1 else .75),zb+zz*1.12+.03*ruido(a,w*3))
    a0=lambda u:u*2*math.pi
    def ab(u,w):
        x,y,z=cap(u,w); return y<0 and (x/.118)**2+((z-(S+.150))/.225)**2<1+.10*ruido(a0(u)*9,3) and z<S+.40
    ch=rejilla('capucha',560,300,cap,m,True,True,ab); so=ch.modifiers.new('s','SOLIDIFY'); so.thickness=.022; so.offset=-1; L.append(ch)
    L.append(rejilla('hueco',240,130,lambda u,w:cap(u,w,.03),ng,True,True,lambda u,w:ab(u,w))); L.append(esf((0,.05,S+.12),.12,ng,(1.0,.85,1.35)))
    # mangas largas que cuelgan vacías
    for l in(-1,1):
        def man2(u,w,l=l):
            a=u*2*math.pi; rr=.060+.085*(1-w)**1.6; z=.62+(S-.30-.62)*w; q=1+.10*math.sin(5*a+w*4)+.10*ruido(math.cos(a),math.sin(a),w*4+l)+5*pliegue(a*.6,z*1.6,l*4.); return (l*(.315+.035*math.sin(w*3)-.06*w)+math.cos(a)*rr*q*.8,-.09+math.sin(a)*rr*q,z)
        ro3=[.16*abs(ruido(i*.11,23.1+l))+.2*max(0,ruido(i*.3,29.2+l)) for i in range(120)]
        L.append(rejilla('manga',120,60,man2,m,True,True,lambda u,w:w<ro3[int(u*120)%120]))
    if broche:
        z0=S-.235; y0=-.262
        for P,w in signo.trazos():
            P=P[::4];w=w[::4]; L.append(tubo('broche',[(p[0]*.062,y0-.004*math.cos(p[0]*2)+.02*(p[0]**2)*.6,z0+p[1]*.062) for p in P],.0062,broche,r=[.35+6*q for q in w]))
        px,py,_=signo.PUNTO; L.append(esf((px*.062,y0,z0+py*.062),.0055,broche))
    e=bpy.data.objects.new('rey',None); bpy.context.collection.objects.link(e)
    for o in L: o.parent=e
    e.scale=(k,k,k); e.location=(x,y,0); e.rotation_euler=(0,0,math.radians(giro)); return e,L
def persona(x,y,giro=0,h=1.74,m=None,mp=None,sem=1,sentada=False,mascara=None,mm=None,quitada=0):
    """silueta humana sobria (abrigo), sin rasgos. Mira hacia -Y."""
    r=R(sem); L=[]; m=m or mat('abrigo',(.016,.015,.018),rug=.8,esc=6,bump=.2); mp=mp or mat('piel',(.35,.21,.15),rug=.55,esc=8,bump=.05,sss=.2); k=h/1.74; b=-.45 if sentada else 0
    def cu(u,w):
        a=u*2*math.pi; z=.10+1.36*w; an=.17+.07*(1-w); hom=math.exp(-((w-.86)/.14)**2)*.085; c=max(0,(w-.90)/.10); rx=(an+hom)*(1-.66*c**1.4); ry=(an*.72)*(1-.5*c**1.4); f=1+.03*math.sin(7*a+sem)*(1.2-w)+.05*ruido(math.cos(a)*2+sem,math.sin(a)*2,w*3); return (math.cos(a)*rx*f,math.sin(a)*ry*f,z)
    L.append(rejilla('cuerpo',64,60,cu,m,True)); L.append(cil((0,.0,1.49),.055,.14,mp,n=20)); L.append(esf((0,-.01,1.62),.098,mp,(.86,1.0,1.24))); L.append(esf((0,.018,1.655),.104,mat('pelo%d'%sem,(.02,.013,.01),rug=.7,esc=30,bump=.4) ,(.90,.98,1.12)))
    for l in(-1,1): L.append(tubo('brazo',[(l*.225,0,1.33),(l*.265,.02,1.08),(l*.25,-.06,.84)],.052,m,r=[1.1,.95,.8]))
    e=bpy.data.objects.new('p',None); bpy.context.collection.objects.link(e)
    for o in L: o.parent=e
    e.scale=(k,k,k); e.location=(x,y,b); e.rotation_euler=(0,0,math.radians(giro)); return e,L
