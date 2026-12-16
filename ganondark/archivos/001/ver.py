# hoja de revisión: python3 ver.py salida.jpg nombre[:exposición] …
import sys,numpy as np,cv2
o=[]
for q in sys.argv[2:]:
    n,_,e=q.partition(':'); a=np.load(f'/root/rey/out/{n}.npy').astype(np.float32)*2**float(e or 0); a=np.clip(a,0,None); a=a*(1+a/9)/(1+a); a=np.clip(a,0,1)**(1/2.2); h=960; o.append(cv2.resize(a[:,:,::-1],(540,h)))
cv2.imwrite(sys.argv[1],np.hstack(o)*255)
