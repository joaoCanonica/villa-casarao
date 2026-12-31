import re,base64,subprocess,glob,urllib.parse as u,json
M='/home/claude/vc/m/';d=lambda f,m:'data:'+m+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
h=open('fonte.html').read();js=re.search(r'<script type="module">(.*?)</script>',h,re.S).group(1);open('m.js','w').write(js)
subprocess.run('npx esbuild m.js --bundle --minify --format=esm --outfile=m.min.js --log-level=warning',shell=True,check=True);h=h.replace(js,open('m.min.js').read().replace('</script','<\\/script'))
R={f.split('/')[-1][:-5]:d(f,'image/webp') for f in glob.glob(M+'*.webp')};F=lambda p:d(glob.glob('x_*/package/files/'+p)[0],'font/woff2')
R.update(ros=F('rosarivo-latin-400-normal.woff2'),ysa=F('ysabeau-office-latin-wght-normal.woff2'),logo=d('/home/claude/villa-casarao/logo.jpg','image/jpeg'),vaerea=d(M+'aerea.mp4','video/mp4'),vgansos=d(M+'gansos.mp4','video/mp4'),vovelhas=d(M+'ovelhas.mp4','video/mp4'),zap='https://wa.me/5548991520918?text='+u.quote('Olá! Vim pelo site da Villa Casarão e quero marcar uma visita.'))
h=re.sub(r'@@([a-z0-9-]+)',lambda m:R[m.group(1)],h);open('villa-casarao-prototipo.html','w').write(h);print(len(h)//1024,'KB')
