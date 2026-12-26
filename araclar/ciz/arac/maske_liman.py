import cv2,numpy as np,sys,time
exec(open('mat.py').read().split('I=sys.argv')[0])
im=cv2.imread('liman.png')
B={'konak':(1470,10,1920,350),'kulube':(700,375,930,503),'atolye':(1372,325,1575,498),'kulubecik':(1838,345,1962,500),'ambar':(545,405,662,512),'fici_kume':(1003,430,1157,566),'cam1':(895,300,1012,492),'cam2':(1642,360,1750,478),'cam3':(1765,40,1912,310),'gozcu':(735,150,950,365),'kayik':(778,605,1000,715),'gemi':(0,160,312,530),'kaya1':(1525,540,1860,728),'kaya2':(1598,690,1965,793),'kaya3':(1175,555,1278,690),'flama':(1440,122,1492,335),'fici_masa':(1545,500,1692,588),'cit':(150,640,860,793)}
t=time.time();R=[]
for ad in (sys.argv[1].split(',') if len(sys.argv)>1 else B):
    x0,y0,x1,y1=B[ad];q=cv2.convertScaleAbs(im[y0:y1,x0:x1],alpha=1.25);p=16;a=m(cv2.cvtColor(cv2.copyMakeBorder(q,p,p,p,p,cv2.BORDER_REPLICATE),4))[p:-p,p:-p];cv2.imwrite(f'lm_{ad}.png',(a*255).astype(np.uint8))
print(time.time()-t)
