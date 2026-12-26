import ncnn,cv2,numpy as np,sys,time
g,c,mod=sys.argv[1],sys.argv[2],sys.argv[3];N=ncnn.Net();N.opt.num_threads=1;N.load_param(f'esr/models/{mod}.param');N.load_model(f'esr/models/{mod}.bin')
im=cv2.imread(g);
if len(sys.argv)>4: x0,y0,x1,y1=map(int,sys.argv[4].split(','));im=im[y0:y1,x0:x1]
h,w=im.shape[:2];O=np.zeros((h*4,w*4,3),np.uint8);T=200;P=10;im2=cv2.copyMakeBorder(im,P,P,P,P,cv2.BORDER_REFLECT);im2=cv2.copyMakeBorder(im2,0,4,0,4,cv2.BORDER_REFLECT);t=time.time()
for y in range(0,h,T):
    for x in range(0,w,T):
        hh,ww=min(T,h-y),min(T,w-x);q=im2[y:y+(hh+2*P+3)//4*4,x:x+(ww+2*P+3)//4*4,::-1].astype(np.float32)/255;e=N.create_extractor();qq=np.ascontiguousarray(q.transpose(2,0,1));mm=ncnn.Mat(qq).clone();e.input('data',mm);_,r=e.extract('output');r=np.array(r)[:, P*4:(P+hh)*4,P*4:(P+ww)*4];O[y*4:(y+hh)*4,x*4:(x+ww)*4]=(np.clip(r,0,1)*255).transpose(1,2,0)[...,::-1]
    print(y,time.time()-t,flush=True)
cv2.imwrite(c,O)
