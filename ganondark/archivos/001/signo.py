# El Signo Amarillo de Ganondark (diseño propio): un arco roto como un ojo que no se cierra, otro que se enrosca hacia dentro, un trazo en gancho y un punto fuera de lugar
import numpy as np
def spl(P,n=60):
    P=np.array(P,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=P[i-1:i+3];o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    o.append(P[-2]);return np.array(o)
# trazos: puntos (x,y hacia arriba) y grosor (inicio, medio, fin)
T=[([(.60,.86),(.10,.93),(-.52,.70),(-.88,.18),(-.80,-.36),(-.42,-.70)],(.02,.12,.03)),
   ([(1.0,.02),(.62,.40),(.08,.40),(-.28,.08),(-.14,-.26),(.20,-.22),(.24,.04)],(.025,.095,.02)),
   ([(.66,.10),(.58,-.34),(.34,-.74),(-.06,-.99),(-.34,-.93)],(.03,.10,.015))]
PUNTO=(.90,.66,.075)
def trazos():
    for P,(a,b,c) in T:
        q=spl(P);u=np.linspace(0,1,len(q));w=np.where(u<.45,a+(b-a)*np.sin(u/.45*np.pi/2),c+(b-c)*np.cos((u-.45)/.55*np.pi/2)**.8);yield q,w
def mascara(n=1024,m=.82,rug=0,sem=3):
    import cv2
    S=2;A=np.zeros((n*S,n*S),np.float32);r=np.random.default_rng(sem);c=n*S/2;k=c*m
    for q,w in trazos():
        j=np.cumsum(r.normal(0,1,len(q)));j=(j-np.linspace(j[0],j[-1],len(q)));j/=abs(j).max()+1e-6
        for (x,y),e,d in zip(q,w,j): cv2.circle(A,(int((c+(x+rug*d*.02)*k)*16),int((c-(y+rug*d*.015)*k)*16)),int(e*k*(1+rug*.25*d)*.5*16*2*.5+8),1.,-1,cv2.LINE_AA,4)
    x,y,e=PUNTO;cv2.circle(A,(int(c+x*k),int(c-y*k)),int(e*k*.9),1.,-1,cv2.LINE_AA)
    return cv2.resize(A,(n,n),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    import cv2;cv2.imwrite('signo.png',(mascara(rug=1)*255).astype(np.uint8))
