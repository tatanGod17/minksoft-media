#!/usr/bin/env python3
"""Catálogo de escenarios 3D. Usa:  python3 escena.py                         (lista)
   python3 escena.py teatro_telon n=apertura tono=luna luz=.6 p=30          (prueba, <1 min)
   python3 escena.py teatro_telon n=apertura tono=luna luz=.6 p=62 s=32     (final)
Opciones para todos: n=nombre · p=% de 1188x2112 · s=muestras · tono=normal|frio|luna|rojo|verde|sepia|gris · luz=× · niebla=× · cam=x,y,z mira=x,y,z foco=x,y,z lente=mm giro=grados"""
import sys,os,subprocess
C={'ojo':('ojo.py','','ojo en primerísimo plano; la pupila se dilata en el montaje'),
'biblioteca':('biblio.py','','pasillo de estantes, lámpara de aceite, ventana, silueta al fondo y sombra del Signo en el suelo'),
'repisa':('repisa.py','','libros de una casa actual con un lomo antiguo amarillo'),
'libro_rey':('mesa.py','v=libro','libro abierto con portada de El Rey de Amarillo, grabado y vela'),
'libro_blanco':('mesa.py','v=paginas','libro abierto en blanco; el montaje escribe encima (UV)'),
'lacre_signo':('mesa.py','v=lacre k=1','sello de lacre con el Signo (k=0 sin marca, k=.5 a medias)'),
'manuscrito_sello':('mesa.py','v=sello k=0','pergamino con el Sello de Salomón y figura (k=1 hueco)'),
'mano_signo':('mesa.py','v=mano','palma con el Signo en tinta'),
'teatro_telon':('tomas_teatro.py','v=telon','teatro abandonado desde la platea, telón cerrado y candilejas'),
'teatro_mascaras':('tomas_teatro.py','v=masc','público de espaldas con máscaras y el Rey en escena'),
'teatro_butaca':('tomas_teatro.py','v=butaca','sala vacía vista desde el escenario, teléfono en una butaca'),
'teatro_butaca_rey':('tomas_teatro.py','v=butacab','igual, con el Rey detrás'),
'teatro_telon_dentro':('tomas_teatro.py','v=caida','tela del telón para cerrar la escena'),
'rey_primer_plano':('tomas_teatro.py','v=rey','figura encapuchada a contraluz, sin rostro'),
'pasillo':('pasillo.py','k=0.01','pasillo de hotel interminable (k=1 con el Signo de humedad)'),
'carcosa':('carcosa.py','','ciudad gótica desierta, torres colgantes, dos soles'),
'lago':('lago.py','v=0','lago negro, muelle y ciudad (v=a figura solo en el reflejo, v=b más cerca)'),
'cripta':('nuevos.py','v=cripta','nave subterránea de arcos con velas y puerta entreabierta'),
'bosque':('nuevos.py','v=bosque','sendero entre árboles secos, niebla, luz al fondo y silueta (alguien=0 la quita)')}
if __name__=='__main__':
    if len(sys.argv)<2 or sys.argv[1] not in C: print(__doc__); [print(f'  {k:22}{v[2]}') for k,v in C.items()]; sys.exit()
    k=sys.argv[1]; f,a,_=C[k]; x=sys.argv[2:]; y=[q for q in a.split() if q.split('=')[0] not in [z.split('=')[0] for z in x]]; x+=[] if any(q.startswith('n=') for q in x) else ['n='+k]
    r=subprocess.run([os.path.expanduser('~/bl/bin/python'),os.path.join(os.path.dirname(os.path.abspath(__file__)),f),*y,*x],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True); L=[l for l in r.stdout.split('\n') if ' s' in l[-3:] and '(' in l]; print('\n'.join(L) if r.returncode==0 else r.stdout[-1500:]); sys.exit(r.returncode)
