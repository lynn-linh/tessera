# Generates a hand-cut mosaic crescent: three tiles, rounded corners, curved grout.
# Run: python3 scripts/favicon.py > public/favicon.svg
import math, sys
C1, R1 = (30.0, 33.0), 28.0    # outer disc
C2, R2 = (44.0, 22.0), 21.0    # bite
def inter():
    (x1,y1),(x2,y2)=C1,C2; d=math.dist(C1,C2)
    a=(R1**2-R2**2+d**2)/(2*d); h=math.sqrt(R1**2-a**2)
    xm=x1+a*(x2-x1)/d; ym=y1+a*(y2-y1)/d
    return [(xm+h*(y2-y1)/d, ym-h*(x2-x1)/d),(xm-h*(y2-y1)/d, ym+h*(x2-x1)/d)]
P,Q=inter()
ang=lambda c,p: math.atan2(p[1]-c[1],p[0]-c[0])
# outer arc: from tip P, the long way round (through the left side) to tip Q
aP,aQ=ang(C1,P),ang(C1,Q)
def norm(a):
    while a<0: a+=2*math.pi
    return a
# choose direction that passes through angle pi (left)
o0,o1=aP,aQ
span=norm(o1-o0)
if not (norm(math.pi-o0)<span): span=span-2*math.pi
bP,bQ=ang(C2,P),ang(C2,Q)
ispan=norm(bQ-bP)
if norm(math.radians(200)-bP)>ispan: ispan=ispan-2*math.pi  # inner arc faces the left too
def wob(s, seed, amp):
    amp *= min(1, 4 * min(s, 1 - s))  # calm near the tips so they taper cleanly
    return amp*(math.sin(s*7.1+seed)*0.6+math.sin(s*3.3+seed*1.7)*0.4)
def outer(f, seed, inset):
    a=o0+span*f; r=R1-inset+wob(f,seed,0.55)
    return (C1[0]+r*math.cos(a), C1[1]+r*math.sin(a))
def inner(f, seed, inset):
    a=bP+ispan*f; r=R2+inset+wob(f,seed+3,0.45)
    return (C2[0]+r*math.cos(a), C2[1]+r*math.sin(a))
def cut(f, seed, inset, rev):
    a=outer(f,seed,inset); b=inner(f,seed,inset)
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; dx,dy=b[0]-a[0],b[1]-a[1]
    bow=1.4*math.sin(seed*2.3)
    c=(mx-dy*bow/10, my+dx*bow/10)
    pts=[]
    for i in range(1,8):
        t=i/8; pts.append(((1-t)**2*a[0]+2*(1-t)*t*c[0]+t*t*b[0], (1-t)**2*a[1]+2*(1-t)*t*c[1]+t*t*b[1]))
    return pts[::-1] if rev else pts
def tile(f0,f1,seed,inset=1.9,gap=0.035):
    f0g=f0+(gap if f0>0 else 0.035); f1g=f1-(gap if f1<1 else 0.035)
    n=36
    pts=[outer(f0g+(f1g-f0g)*i/n,seed,inset) for i in range(n+1)]
    if f1<1: pts+=cut(f1g,seed+1,inset,False)
    pts+=[inner(f1g-(f1g-f0g)*i/n,seed,inset) for i in range(n+1)]
    if f0>0: pts+=cut(f0g,seed+5,inset,True)
    return 'M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+' Z'
cuts=[0.0,0.31,0.64,1.0]
cols=['#F2CF84','#E3A64A','#D07A5A']
paths=[f'  <path d="{tile(cuts[i],cuts[i+1],seed=i*2.7+1)}" fill="{c}" stroke="{c}"/>' for i,c in enumerate(cols)]
print('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- A mosaic moon: a crescent of three hand-cut tiles with rounded, softly curved edges. -->
  <g stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
'''+'\n'.join(paths)+'''
  </g>
</svg>''')
