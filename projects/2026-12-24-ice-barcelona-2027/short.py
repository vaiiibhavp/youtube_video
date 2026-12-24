"""Soft synthesised bed for the slide Short (A minor, 84 BPM). usage: short.py <seconds> <out.wav>"""
import sys, numpy as np, soundfile as sf
D=float(sys.argv[1]); R=48000; n=int(D*R); out=np.zeros(n+R*4); hz=lambda m:440*2**((m-69)/12)
def put(x,t,g):
    s=int(t*R); e=min(len(out),s+len(x)); out[s:e]+=g*x[:e-s]
B=60/84; ch=[[45,52,57,60],[41,48,57,60],[48,55,60,64],[43,50,59,62]]; mel=[69,72,76,72,74,72,69,67]
t=0;i=0
while t<D:
    L=min(B*8,D-t)+1; k=np.arange(int(L*R))/R; e=np.minimum(1,k/1.2)*np.minimum(1,(L-k)/1.0)
    put(sum(np.sin(2*np.pi*hz(m)*d*k) for m in ch[i%4] for d in(.998,1.002))/8*e,t,.5)
    for j in range(8):
        if j in(0,2,3,5,6) and t+j*B<D-1.5:
            k2=np.arange(int(1.3*R))/R; put(np.sin(2*np.pi*hz(mel[(j+i*3)%8])*k2)*np.exp(-k2/.35)*np.minimum(1,k2/.006),t+j*B,.16)
        if j%2==0 and t+j*B<D-1.5:
            k3=np.arange(int(.35*R))/R; put(np.sin(2*np.pi*55*k3)*np.exp(-k3/.12)*np.minimum(1,k3/.01),t+j*B,.2)
    t+=B*8;i+=1
out=out[:n]; out[:R//2]*=np.linspace(0,1,R//2); out[-2*R:]*=np.linspace(1,0,2*R); sf.write(sys.argv[2],(out/np.abs(out).max()*.6).astype('float32'),R)
