from lago import *
r=R(int(ARG.get('sem',12))); nueva((.42,.25,.07),.16); a=np.load(TMP+'cielo.npy') if os.path.exists(TMP+'cielo.npy') else cielo_tex(); rng=R(5); a=a[:,::-1]*1.0
# este cielo no lleva el Signo: se tapan las estrellas de esa zona con nube limpia
h,w=a.shape[:2]; c0=w-1-1212; z=a[1240:1560,c0-170:c0+170]; a[1240:1560,c0-170:c0+170]=cv2.resize(cv2.resize(a[820:1140,c0-600:c0-260],(10,10),interpolation=cv2.INTER_AREA),(340,320),interpolation=cv2.INTER_CUBIC)*(z.mean()/a[820:1140,c0-600:c0-260].mean())
cielo_obj(np.ascontiguousarray(a),y=420,w=1150,z0=-60,f=1.25)
pie=mat('piedra',(.13,.095,.055),(.035,.025,.015),rug=.9,esc=.35,bump=.9,dist=.15); ve=negro()
def edificio(x,y,h,w,inv=False):
    L=torre(0,0,h,w,pie,r,0); s=1 if x<0 else -1
    if inv: L.append(caja((0,0,-60),(w,w,120),pie))
    for k in range(int(h/3.1)): # arcos ciegos
        zz=.6+k*3.1
        for q in range(max(1,int(w/1.9))):
            yy=(q-(max(1,int(w/1.9))-1)/2)*1.75; L.append(caja((s*w*.5,yy,zz+1.0),(.12,.72,1.7),ve)); L.append(cil((s*w*.5,yy,zz+1.85),.36,.12,ve,n=16,rot=(0,math.pi/2,0))); L.append(caja((yy,-w*.5,zz+1.0),(.72,.12,1.7),ve)); L.append(cil((yy,-w*.5,zz+1.85),.36,.12,ve,n=16,rot=(math.pi/2,0,0)))
        L.append(caja((0,0,zz-.35),(w*1.05,w*1.05,.22),pie))
    e=bpy.data.objects.new('ed',None); bpy.context.collection.objects.link(e)
    for o in L: o.parent=e
    e.location=(x,y,0 if not inv else inv); e.rotation_euler=(math.pi if inv else 0,r.normal(0,.012),r.normal(0,.05)); return e
y=13
for k in range(10):
    for s in(-1,1):
        w0=r.uniform(4.2,6.4); edificio(s*(8.2+w0/2+r.uniform(0,1.6)-k*.12),y+r.uniform(-1,1),r.uniform(9,17)+k*1.5,w0)
    y+=8.2+k*.6
edificio(-9,150,62,12); edificio(17,165,54,10)
for x,yy,hh,ww,al in((-13,118,40,8,96),(6,124,50,9,104),(17,130,38,7,100),(-3,150,44,7,118),(-24,135,42,9,108),(27,142,46,9,112),(-7,96,24,4.4,84),(12,100,22,4,84)): edificio(x,yy,hh,ww,al) # torres que cuelgan del cielo
su=mat('losas',(.10,.075,.045),(.028,.02,.013),rug=.28,rug2=.8,esc=.8,bump=.6,dist=.03)
for i in range(-9,10):
    for j in range(40): caja((i*1.12+(j%2)*.5,-3+j*1.6,-.10+r.normal(0,.006)),(1.10,1.58,.2),su,.02,(r.normal(0,.004),r.normal(0,.004),0))
caja((0,110,-.1),(80,120,.16),su)
for x,c,f,q in((-1.6,150,40,5.6),(3.4,170,92,3.0)): esf((x*3.1,395,c*.34+f*.2),q*2.0,emis('sol%g'%x,(1,.80,.42),16))
luz('SUN',(-25,100,42),(0,0,0),3.4,(1,.72,.34),.04); humo(.0062,(1,.80,.45),(0,110,170),(700,260,346),.6)
ab=mat('abrigo',(.012,.010,.010),rug=.9,bump=0)
for x,yy,g in((-2.6,13,3),(2.1,17,-4),(4.6,24,8),(-.6,27,0),(-4.9,33,5),(1.5,40,0),(-2.2,50,2),(3.6,58,0)): persona(x,yy,g,1.75,ab,ab,int(yy))
camara((.25,-3,1.5),(.4,40,14.5),23); saca('carcosa')
