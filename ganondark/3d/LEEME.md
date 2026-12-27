# Taller 3D de Ganondark
Escenarios realistas (Blender) y montaje descrito en **un solo archivo JSON**. No toca el motor compartido ni MinkSoft. Fotos de todo: `catalogo.jpg`.

**Regla de oro para gastar poco:** no leas el código de los escenarios. Con este archivo, `catalogo.jpg` y `python3 escena.py` (lista) basta. Copia `ejemplo_guion.json` y edítalo.

## Pasos
1. `bash ganondark/3d/preparar.sh` (una vez por sesión, ~2 min).
2. Voz: `build_audio.py` + `subtitulos.py alinear` + `corregir` en la carpeta del video (EDITORIAL, sección 8), con `"speed":.92` y una frase corta por escena.
3. Imágenes:
   - **Listas** (`placas/`, gratis e inmediatas): usa su nombre tal cual.
   - **Variación** de un escenario: `python3 escena.py pasillo n=pasillo_rojo tono=rojo luz=.5 cam=0,-1,.6 p=30 s=24` para probar; al aprobarla, `p=62 s=32` (1-4 min cada una). Lánzalas juntas con `nohup … &`.
   - **Nuevo**: agrega un bloque `if v=='…'` a `nuevos.py` con las piezas de `piezas.py` (15-25 líneas; mira `cripta` o `bosque`) y regístralo en el diccionario de `escena.py`.
   - Guarda lo nuevo: `python3 guardar_placa.py nombre` (≈100 KB; rehace el catálogo).
4. `python3 montar.py guion.json fotos t1,t2,… hoja.jpg 9` → **una** hoja con todas las tomas; corrige el JSON.
5. `nohup python3 montar.py guion.json video salida.mp4 > log 2>&1 &` (60 s de video ≈ 12-13 min). Hace sonido, mezcla, MP4 a 30 cuadros/s y portada.

## piezas.py
`M('madera|piedra|ladrillo|yeso|losa|tierra|hierro|laton|tela_negra|tela_roja|cera|hueso|corteza|silueta')`, `columna(x,y,h,r)`, `arco(x0,x1,y,h)`, `losas(x0,x1,y0,y1)`, `vela(x,y,z,e,h)`, `ventana(x,y,z,w,h,f)`, `arbol_seco(x,y,h)`, `persona(x,y,giro,h,M('silueta'),M('silueta'),sem)`, `rey(x,y,h,giro)`, `caja(c,d,m)`, `cil`, `esf`, `tubo(nombre,puntos,radio,m)`, `rejilla(nombre,nu,nv,fn,m)`, `luz(tipo,pos,hacia,energía,color,tamaño)`, `humo(densidad,color,centro,tamaño)`, `camara(pos,hacia,lente,foco,f)`, `saca(nombre)`. Metros; la cámara mira hacia +Y; formato vertical.

## guion.json
- `fin`, `serie`, `gancho:{hasta, lineas:[[texto, tamaño, color]]}`, `sin_subtitulo:[…]`, `textos:[{de,a,lineas,color,tam,y}]` (sin voz; un crédito va con `tam:30,y:1560`), `marca_oculta:[[de,a]]`, `portada`.
- `tomas:[{t, img, entra, …}]`. `entra`: `corte` | `negro:0.15` | `fundido:0.3`. Un valor `[a,b]` va de inicio a fin de la toma:
  - cámara: `zoom`, `foco:[x,y]` (hacia dónde), `avance` (paralaje), `px`,`py`,`dx`,`dy`,`giro`,`temblor`
  - luz: `ev` (exposición), `tinte` (calido|vela|neutro|frio|enfermo|luna|rojo), `sat`, `contraste`, `brillo`, `parpadeo`, `apagones:[[a,b]]`, `luz:[x,y,ancho,alto,mínimo]`, `oscurece:[de,a,cuánto]`, `bruma`, `bruma_color`, `polvo`
  - efectos: `cambios:[{img,de,a,modo:"fundido|mancha",fuerza}]` (mismo encuadre: `lacre`→`lacre_signo`, `pasillo`→`pasillo_signo`, `teatro_butaca`→`teatro_butaca_rey`, `lago`→`lago_reflejo`→`lago_reflejo_cerca`, `manuscrito_sello`→`manuscrito_hueco`), `respira:{mascara,fuerza,ciclo}`, `agua:{mascara:"lago_m_agua",horizonte:0.507,gotas:[t]}`, `escribe:{uv:"libro_blanco_uv",lineas,de,a}`
- `sonido`: `cama:[[t,nivel]]`, `silencios:[[a,b]]`, `eco_voz:[[t,0-.4]]`, `efectos:[[nombre,t,volumen,paneo,duración]]`. Nombres: `python3 sonar.py lista`.

## Cuándo no usarlo
Rostros realistas, animales, gente en movimiento o batallas: salen caros y se ven mal. Siluetas, objetos, lugares y luz: excelentes. El Signo y el Rey son del 001: no los repitas en otras historias.

## Cthulhu (A003 v2)
El diseño oficial es `cthulhu2(x,y,z,s,alas,ojos)` en `nuevos.py` (escenarios `cth_*` e `idolo2`): úsalo siempre que vuelva la criatura, para que sea la misma en todas las tomas. `cthulhu()` (v1, caricaturesco) queda solo por las placas viejas.
