import onnxruntime as o,numpy as np,cv2,sys
s=o.InferenceSession('isnet.onnx');n=s.get_inputs()[0].name
def m(im):
    h,w=im.shape[:2];x=cv2.resize(im,(1024,1024),interpolation=3).astype(np.float32)/255-.5;y=s.run(None,{n:x.transpose(2,0,1)[None]})[0][0,0];y=(y-y.min())/(y.max()-y.min());return cv2.resize(y,(w,h),interpolation=2)
I=sys.argv[1]
for f,b,ad in [(1,(5,40,205,385),'kn'),(1,(198,55,285,175),'knk'),(1,(218,185,308,362),'kns'),(1,(195,384,275,508),'knp'),(2,(312,60,500,372),'is'),(2,(496,48,582,176),'isk'),(2,(255,205,300,370),'gos'),(2,(1206,50,1455,372),'ib'),(2,(1408,45,1520,205),'ibk')]:
    im=cv2.imread(f'{I}/{f}.webp')[b[1]:b[3],b[0]:b[2]];p=14;q=cv2.copyMakeBorder(im,p,p,p,p,cv2.BORDER_REPLICATE);a=m(cv2.cvtColor(q,4))[p:-p,p:-p];np.save(ad+'.npy',a)
    k=int(max(1,round(620/im.shape[0])));bg=np.full_like(im,(200,60,200));o_=(im*a[...,None]+bg*(1-a[...,None])).astype(np.uint8);cv2.imwrite('m_'+ad+'.png',cv2.resize(o_,None,fx=k,fy=k))
