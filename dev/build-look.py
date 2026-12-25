"""look.src.css -> look.css. In the source, & stands for "the new look is on" and %V(name)% for one of the color looks."""
import re, os
D = os.path.dirname(os.path.abspath(__file__))
s = open(D + '/look.src.css').read()
def v(m):
    n = m.group(1); return f'html[data-nl][data-nl].{n}.{n}.{n},html[data-nl][data-nl].{n}.{n}.{n} body'
NIGHT = ('skynight', 'lavendernight', 'papernight')
s = re.sub(r'%V\((\w+)\)%', v, s)
s = s.replace('& body.', 'html[data-nl][data-nl] body.')
s = re.sub(r'(?<=[,{}\s])&(?= )', 'html[data-nl][data-nl] body', s)
s = re.sub(r'^&(?= )', 'html[data-nl][data-nl] body', s, flags=re.M)
open(D + '/../look.css', 'w').write('/* Built from dev/look.src.css by dev/build-look.py – change it there. */\n' + s)
