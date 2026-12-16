import json
# (toma, voz, silencio antes, silencio después)
F=[('ojo','No leas esto.',.75,.65),
('biblioteca','Hay un libro que nadie recuerda haber comprado.',.35,.45),
('repisa','Un día… está entre los tuyos.',.25,.45),
('libro','Dentro hay una obra de teatro.',.2,.1),('libro','Dos actos.',.15,.35),
('telon','El primero es inofensivo.',.25,.2),('telon','Por eso llegas al segundo.',.2,.6),
('lacre','Después, empiezas a ver el Signo.',.35,.45),
('pasillo','En la humedad de una pared.',.2,.45),
('mano','En tu propia mano.',.2,.2),('mano','Con tu propia letra.',.15,.45),
('sello','Alguien quiso encerrarlo con el Sello de Salomón.',.3,.2),('sello','El sello sigue intacto.',.15,.25),('sello','Lo que encerraba… no está.',.2,.75),
('carcosa','Esa noche, sueñas con Carcosa.',.4,.5),
('lago','En el lago se refleja alguien.',.35,.35),('lago','En la orilla… no hay nadie.',.25,.9),
('mascaras','En el teatro, todos se quitan la máscara.',.3,.25),('rey','Menos él.',.25,.5),('rey','«No llevo máscara».',.3,.8),
('paginas','¿El segundo acto?',.2,.15),('paginas','Se escribe… con quien lo lee.',.15,.5),
('butaca','Llevas casi un minuto leyéndolo.',.75,.6)]
S=[{"type":"statement","bg":"noche","trans":"corte","text":"","say":t,"pre":a,"post":b,"captions":True,"toma":k} for k,t,a,b in F]
json.dump({"marca":"ganondark","serie":"Archivos del Abismo · 001","speed":.92,"scenes":S},open('video.json','w'),ensure_ascii=False,indent=1); print(sum(len(f[1]) for f in F))
