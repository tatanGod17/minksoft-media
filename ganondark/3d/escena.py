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
'vlad_cerca':('nuevos.py','v=vlad k=cerca','Vlad III (gorro de perlas, bigote, capa carmesí) en primer plano a la luz de una antorcha'),
'vlad_trono':('nuevos.py','v=vlad k=trono','salón de piedra del castillo con estandartes, antorchas y Vlad sentado en el trono'),
'estacas_ejercito':('nuevos.py','v=estacas k=ejercito','valle con niebla y cientos de estacas; soldados de espaldas con lanzas y estandarte'),
'estacas_vlad':('nuevos.py','v=estacas k=vlad','el mismo valle con Vlad de espaldas en primer plano'),
'carta':('nuevos.py','v=carta','carta antigua en mesa de laboratorio, película que se levanta, pinzas, luz fría y vela'),
'lagrima':('nuevos.py','v=lagrima','el ojo de la placa «ojo» con una lágrima de sangre (mismo encuadre)'),
'lagrima_baja':('nuevos.py','v=lagrima cam=0.02,-4.35,-0.42 mira=0.02,-0.9,-0.48','la lágrima de sangre con la cámara más baja: el reguero queda en el centro'),
'vlad_amenaza':('nuevos.py','v=vlad k=amenaza','Vlad a contraluz en contrapicado, luz roja, capa con máscara para que respire'),
'snagov':('nuevos.py','v=snagov','monasterio de Snagov en su isla, de noche, lago negro y niebla'),
'tumba':('nuevos.py','v=tumba','losa funeraria desplazada sobre una fosa vacía, velas y humo'),
'mar_vacio':('nuevos.py','v=mar k=vacio','Punto Nemo de noche: océano inmenso y vacío, luna tras la bruma (máscara agua)'),
'mar_barco':('nuevos.py','v=mar k=barco','el mismo océano con una goleta de luces cálidas (máscara agua)'),
'mar_tormenta':('nuevos.py','v=mar k=tormenta','goleta en mar picado con un rayo (máscara agua)'),
'rlyeh_ciudad':('nuevos.py','v=rlyeh k=ciudad','ciudad de monolitos inclinados que emerge del mar, algas, bruma verde (máscara agua)'),
'rlyeh_puerta':('nuevos.py','v=rlyeh k=puerta','puerta colosal entreabierta con sellos tallados, brillo rojo dentro y dos siluetas'),
'cthulhu_lejos':('nuevos.py','v=cthulhu k=lejos','criatura colosal (diseño propio) que se alza tras los monolitos, ojos rojos (máscaras agua y cria)'),
'cthulhu_ojos':('nuevos.py','v=cthulhu k=ojos','rostro de tentáculos y ojos rojos justo sobre el agua (máscaras agua y cria)'),
'sello_lejos':('nuevos.py','v=sello k=lejos','bajo el agua: ruinas hundidas y la puerta con el sello, grieta roja, rayos de luz'),
'sello_cerca':('nuevos.py','v=sello k=cerca','el sello de cerca, la grieta roja'),
'idolo':('nuevos.py','v=idolo','figura tallada de la criatura en piedra verdinegra, vela y papeles'),
'lagrima_paso':('nuevos.py','v=lagrima cam=0.02,-4.35,-0.42 mira=0.02,-0.9,-0.48 k=0.5','la lágrima a medio camino (k=0 nada … 1 completa), encuadre de lagrima_baja'),
'vlad2_trono':('nuevos.py','v=vlad2 k=trono','Vlad con rostro (MakeHuman CC0) sentado en un trono de piedra tallada, antorchas y estandartes'),
'vlad2_medio':('nuevos.py','v=vlad2 k=medio','el mismo, plano medio'),
'vlad2_rostro':('nuevos.py','v=vlad2 k=rostro','el mismo, primer plano del rostro'),
'masa':('nuevos.py','v=masa','bosque de empalados hasta el horizonte desde una colina, Vlad de pie de espaldas'),
'cripta':('nuevos.py','v=cripta','nave subterránea de arcos con velas y puerta entreabierta'),
'bosque':('nuevos.py','v=bosque','sendero entre árboles secos, niebla, luz al fondo y silueta (alguien=0 la quita)')}
if __name__=='__main__':
    if len(sys.argv)<2 or sys.argv[1] not in C: print(__doc__); [print(f'  {k:22}{v[2]}') for k,v in C.items()]; sys.exit()
    k=sys.argv[1]; f,a,_=C[k]; x=sys.argv[2:]; y=[q for q in a.split() if q.split('=')[0] not in [z.split('=')[0] for z in x]]; x+=[] if any(q.startswith('n=') for q in x) else ['n='+k]
    r=subprocess.run([os.path.expanduser('~/bl/bin/python'),os.path.join(os.path.dirname(os.path.abspath(__file__)),f),*y,*x],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True); L=[l for l in r.stdout.split('\n') if ' s' in l[-3:] and '(' in l]; print('\n'.join(L) if r.returncode==0 else r.stdout[-1500:]); sys.exit(r.returncode)
