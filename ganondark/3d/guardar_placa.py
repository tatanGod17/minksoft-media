#!/usr/bin/env python3
"""Guarda imágenes de ~/g3d/out en placas/ (≈100 KB cada una) para no volver a calcularlas, y rehace catalogo.jpg.  python3 guardar_placa.py nombre [nombre…]"""
import sys,os,glob,numpy as np,cv2
A=os.path.dirname(os.path.abspath(__file__)); O=os.path.expanduser(os.environ.get('G3D','~/g3d'))+'/out/'; P=A+'/placas/'; W=lambda n,a,q:cv2.imwrite(P+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])
for n in sys.argv[1:]:
    x=np.load(O+n+'.npy').astype(np.float32).clip(0,16); W(n,(np.clip(np.log1p(x*200)/np.log1p(3200),0,1)[:,:,::-1]*255+.5).astype(np.uint8),93)
    if os.path.exists(O+n+'_z.npy'): z=np.load(O+n+'_z.npy').astype(np.float32)[:,:,0]; z=np.where(z<.005,1e4,z); d=1/z; lo,hi=np.percentile(d,1),np.percentile(d,99.5); W(n+'_z',(np.clip((d-lo)/(hi-lo+1e-9),0,1)*255).astype(np.uint8),90)
    for f in glob.glob(O+n+'_m_*.npy'): W(os.path.basename(f)[:-4],(np.load(f).astype(np.float32)[:,:,0].clip(0,1)*255).astype(np.uint8),85)
L=[]
for f in sorted(glob.glob(P+'*.webp')):
    n=os.path.basename(f)[:-5]
    if n.endswith('_z') or '_m_' in n: continue
    a=np.expm1(cv2.imread(f).astype(np.float32)/255*np.log1p(3200))/200; a*=.16/max(.02,np.percentile(a,80))*1.; a=np.clip(a/(1+a)*1.5,0,1)**(1/2.2)*255; a=cv2.resize(a,(200,356),interpolation=cv2.INTER_AREA); b=np.zeros((384,200,3),np.uint8); b[:356]=a.astype(np.uint8); cv2.putText(b,n[:26],(4,374),cv2.FONT_HERSHEY_SIMPLEX,.38,(255,255,255),1,cv2.LINE_AA); L.append(b)
c=9; L+=[np.zeros_like(L[0])]*((-len(L))%c); cv2.imwrite(A+'/catalogo.jpg',np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]),[1,82]); print('catalogo.jpg al día')
