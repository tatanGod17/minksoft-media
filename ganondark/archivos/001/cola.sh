cd ~/rey/b; P="p=82 s=40"; PY=~/bl/bin/python
run(){ $PY "$@" $P 2>&1 | grep "^[a-z0-9_]* (\|Error"; }
run biblio.py; run lago.py v=a; run lago.py v=0; run lago.py v=b; run t1.py v=butaca; run t1.py v=butacab; run t1.py v=rey; run t1.py v=masc; run t1.py v=telon; run carcosa.py; run ojo.py; run pasillo.py k=1; run pasillo.py k=0.01; run mesa.py v=sello k=0; run mesa.py v=sello k=1; run mesa.py v=mano; run mesa.py v=lacre k=0; run mesa.py v=lacre k=.5; run mesa.py v=lacre k=1; run mesa.py v=libro; run mesa.py v=paginas; run repisa.py; run t1.py v=caida; echo FIN
