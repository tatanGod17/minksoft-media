from figuras import *
COL=[(.10,.03,.02),(.05,.035,.022),(.03,.045,.04),(.075,.05,.028),(.028,.026,.035),(.12,.075,.035),(.045,.02,.028),(.06,.06,.05)]
def lomo_m(i,c): return mat('lomo%d'%i,c,tuple(q*.35 for q in c),rug=.5,rug2=.8,esc=18,bump=.35,dist=.003)
def libro(c,w,d,h,m,oro=None,hojas=None,incl=0,n=0,r=None):
    """libro de pie con el lomo hacia -Y, curvo y con nervios"""
    L=[]; x,y,z=c
    def lo(u,v): a=(u-.5)*math.pi; return (x+math.sin(a)*w*.5,y-math.cos(a)*w*.28,z+h*v)
    L.append(rejilla('lomo',10,2,lo,m)); L.append(caja((x,y+d*.5,z+h*.5),(w,d,h),m,.002))
    if hojas: L.append(caja((x,y+d*.5,z+h-.0005),(w*.8,d*.94,.006),hojas))
    if oro:
        for q in n if hasattr(n,'__len__') else (.12,.25,.75,.88):
            L.append(rejilla('nervio',10,1,lambda u,v:(x+math.sin((u-.5)*math.pi)*w*.515,y-math.cos((u-.5)*math.pi)*w*.30-.0015,z+h*q-.006+.012*v),oro))
    if incl:
        for o in L: pass
    return L
def estante(x0,x1,y,z,r,ms,s=1,prof=.22,alto=.31,eje='x',oro=None,hoj=None):
    """fila de libros; eje x (lomo a -Y) o eje y (lomo hacia s)"""
    a=x0
    while a<x1:
        w=r.uniform(.022,.062); h=alto*r.uniform(.62,.94); m=ms[int(r.integers(len(ms)))]
        if r.uniform()<.035: a+=r.uniform(.05,.16); continue
        d=prof*r.uniform(.75,1)
        if eje=='x': libro((a+w/2,y+r.uniform(0,.03),z),w,d,h,m,oro if r.uniform()<.4 else None,hoj)
        else:
            c=(y-s*(0+r.uniform(0,.03)),a+w/2,z); X=c[0]
            rejilla('lomo',8,1,lambda u,v:(X+s*math.cos((u-.5)*math.pi)*w*.28,c[1]+math.sin((u-.5)*math.pi)*w*.5,z+h*v),m); caja((X-s*d*.5,c[1],z+h*.5),(d,w,h),m)
            if oro and r.uniform()<.35:
                for q in(.14,.27,.82): rejilla('nerv',8,1,lambda u,v:(X+s*(math.cos((u-.5)*math.pi)*w*.30+.0015),c[1]+math.sin((u-.5)*math.pi)*w*.52,z+h*q+.010*v),oro)
        a+=w+r.uniform(0,.003)
