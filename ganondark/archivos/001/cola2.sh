cd ~/rey/b; while ! grep -q FIN cola.log; do sleep 5; done; for v in telon masc; do ~/bl/bin/python t1.py v=$v p=82 s=40 2>&1 | grep "^[a-z0-9_]* (\|Error"; done; echo FIN2
