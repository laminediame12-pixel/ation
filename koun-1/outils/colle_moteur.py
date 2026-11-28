# Recopie le moteur 4 (moteur4/moteur.js) dans koun.html, entre « /* koun — moteur 4 » et la fin de l'enveloppe,
# puis le surveillant (moteur4/surveillant.js) juste après le moteur, dans le même bloc de script (il lit KOUN_NOYAU et KOUN4).
p='/home/user/ation/koun-1/koun.html';s=open(p).read();m=open('/home/user/ation/koun-1/moteur4/moteur.js').read()
FIN="})(typeof window !== 'undefined' ? window : globalThis);\n"
a=m.index('/* koun — moteur 4');b=m.index(FIN)
new=m[a:b].replace("(typeof require !== 'undefined' && typeof module !== 'undefined') ? require('../moteur3/noyau.js') : root.KOUN_NOYAU","root.KOUN_NOYAU")
a2=s.index('/* koun — moteur 4');b2=s.index(FIN,a2)
s=s[:a2]+new+s[b2:]
sv=open('/home/user/ation/koun-1/moteur4/surveillant.js').read();sv=sv[sv.index('/* koun — surveillant'):]
fm=s.index(FIN,s.index('/* koun — moteur 4'))+len(FIN)
if '/* koun — surveillant' in s:
    a3=s.index('/* koun — surveillant');b3=s.index(FIN,a3)+len(FIN);s=s[:a3]+sv+s[b3:]
else:
    s=s[:fm]+sv+s[fm:]
open(p,'w').write(s)
