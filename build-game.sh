#!/bin/sh
# Rebuilds index.html (the game the .exe loads) from the files in src/.
cd "$(dirname "$0")"
{
 cat src/a.html
 echo '<script src="three.min.js"></script>'
 echo '<script>(()=>{'
 cat src/b.js src/c.js src/d.js src/f.js src/g.js src/h.js src/q.js src/s.js src/t.js src/e.js
 echo '})();</script>'
 echo '</body></html>'
} > index.html
