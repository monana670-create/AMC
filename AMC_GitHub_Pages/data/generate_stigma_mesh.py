"""Sculpted AMC anatomical-study model using blended implicit ellipsoids.
Original non-graphic mannequin based on the user's reference proportions.
Offline generator, requires NumPy and VTK; generated mesh is browser-ready."""
from pathlib import Path
import numpy as np, vtk, base64, json
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy
from math import sin,cos,atan2,sqrt
step=.0128
origin=np.array([-1.16,-.025,-.36],np.float32)
end=[1.16,3.89,.39]
dims=tuple(int(np.ceil((end[i]-origin[i])/step))+1 for i in range(3))
# VTK ordering x fastest, NumPy stores z,y,x
field=np.full((dims[2],dims[1],dims[0]),.40,np.float32)
grid=[origin[i]+np.arange(dims[i],dtype=np.float32)*step for i in range(3)]
def ell(center,radii,angle=0,blend=.018):
    cx,cy,cz=center;rx,ry,rz=radii;c,s=cos(angle),sin(angle)
    bx=abs(c)*rx+abs(s)*ry+blend+.06;by=abs(s)*rx+abs(c)*ry+blend+.06;bz=rz+blend+.06
    bounds=[]
    for ax,C,B in zip(grid,center,[bx,by,bz]):
        bounds.append((max(0,np.searchsorted(ax,C-B)),min(len(ax),np.searchsorted(ax,C+B))))
    (a,b),(d,e),(f,g)=bounds
    x=grid[0][a:b][None,None,:]-cx;y=grid[1][d:e][None,:,None]-cy;z=grid[2][f:g][:,None,None]-cz
    xx=x*c+y*s;yy=-x*s+y*c
    k0=np.sqrt((xx/rx)**2+(yy/ry)**2+(z/rz)**2)
    k1=np.sqrt((xx/rx**2)**2+(yy/ry**2)**2+(z/rz**2)**2)
    sd=np.where(k1>1e-7,k0*(k0-1)/np.maximum(k1,1e-7),-min(radii))
    old=field[f:g,d:e,a:b]
    if blend:
        h=np.maximum(blend-np.abs(old-sd),0)/blend
        old[:]=np.minimum(old,sd)-h*h*blend*.25
    else:old[:]=np.minimum(old,sd)
def link(a,b,width,depth,blend=.025,extra=.035):
    center=tuple((x+y)*.5 for x,y in zip(a,b))
    dx=b[0]-a[0];dy=b[1]-a[1];dz=b[2]-a[2]
    angle=atan2(-dx,dy)
    ell(center,(width,.5*sqrt(dx*dx+dy*dy+dz*dz)+extra,depth),angle,blend)
# Skull and blank face, tapered jaw, anatomically plausible head/neck proportions.
ell((0,3.48,-.015),(.181,.252,.167),blend=.035)
ell((0,3.343,.041),(.146,.139,.133),blend=.044)
ell((0,3.257,.047),(.082,.066,.085),blend=.034)
ell((0,3.165,-.008),(.110,.200,.106),blend=.055)
for s in [-1,1]:
    ell((s*.181,3.435,-.002),(.028,.060,.038),blend=.012)
    ell((s*.188,3.434,.009),(.018,.037,.025),blend=.006)
    link((s*.071,3.245,.056),(s*.125,3.073,.061),.052,.047,.026)
    link((s*.085,3.148,-.047),(s*.323,2.989,-.039),.093,.094,.045)
# Torso core: tapered ribcage, lumbar region and pelvis.
ell((0,2.837,-.018),(.382,.333,.181),blend=.060)
ell((0,2.625,-.022),(.330,.358,.167),blend=.055)
ell((0,2.351,-.010),(.251,.337,.149),blend=.047)
ell((0,2.137,-.008),(.245,.201,.148),blend=.043)
ell((0,1.969,-.018),(.312,.229,.194),blend=.055)
# Pectoral plates, oblique ribs, abdominal definition and back musculature.
for s in [-1,1]:
    ell((s*.159,2.862,.118),(.191,.127,.107),angle=s*.10,blend=.025)
    ell((s*.155,2.795,.128),(.167,.077,.099),angle=-s*.035,blend=.016)
    for j,y in enumerate([2.626,2.479,2.341]):
        ell((s*.073,y,.128-(2-j)*.001),(.087,.077,.061),angle=s*.035,blend=.014)
    link((s*.248,2.693,.057),(s*.198,2.298,.082),.090,.079,.035)
    for j in range(3):
        ell((s*(.255-.017*j),2.704-.101*j,.086),(.066,.071,.063),angle=-s*.49,blend=.020)
    link((s*.278,2.884,-.076),(s*.188,2.464,-.086),.113,.101,.04)
    link((s*.095,3.059,-.058),(s*.301,2.924,-.062),.083,.102,.034)
    link((s*.059,2.72,-.110),(s*.069,2.12,-.102),.076,.090,.032)
    # Deep gluteal form remains under fitted shorts.
    ell((s*.151,1.976,-.086),(.166,.184,.154),blend=.038)
    # Shoulder, biceps, triceps, elbow and forearm.
    ell((s*.401,2.982,-.006),(.137,.174,.139),angle=s*.19,blend=.052)
    link((s*.440,2.941,0),(s*.617,2.565,0),.107,.106,.043)
    link((s*.468,2.877,.055),(s*.593,2.622,.057),.095,.085,.022)
    link((s*.463,2.874,-.048),(s*.605,2.614,-.040),.109,.087,.026)
    ell((s*.628,2.535,.003),(.077,.105,.081),angle=s*.40,blend=.042)
    link((s*.638,2.513,.001),(s*.817,2.114,.015),.073,.070,.036)
    link((s*.661,2.477,.030),(s*.771,2.246,.037),.076,.063,.020)
    link((s*.669,2.488,-.032),(s*.780,2.276,-.025),.074,.067,.022)
    link((s*.795,2.205,.010),(s*.826,2.093,.015),.051,.043,.025)
    # Hands with distinct natural fingers, slightly flexed.
    link((s*.824,2.112,.012),(s*.851,1.980,.030),.060,.039,.022)
    for j in range(4):
        x=s*(.813+j*.028);y=1.997-(.008 if j==3 else 0);L=[.123,.151,.144,.116][j]
        link((x,y,.026),(x+s*.010,y-L*.59,.043),.0165,.0165,.009,extra=.012)
        link((x+s*.010,y-L*.49,.043),(x+s*.010,y-L,.061),.013,.0135,.007,extra=.006)
    link((s*.802,2.061,.026),(s*.772,1.985,.065),.022,.021,.012)
    link((s*.772,1.995,.065),(s*.770,1.951,.075),.016,.015,.006,extra=.009)
    # Athletic leg form: thigh muscles, knee, calf, ankle, foot.
    link((s*.149,1.956,-.008),(s*.190,1.244,-.003),.139,.135,.052)
    ell((s*.159,1.747,.023),(.151,.242,.146),angle=s*.06,blend=.036)
    link((s*.195,1.803,.057),(s*.225,1.334,.063),.097,.093,.024)
    link((s*.111,1.761,.078),(s*.163,1.319,.062),.081,.088,.023)
    link((s*.190,1.785,-.075),(s*.203,1.356,-.060),.103,.101,.032)
    ell((s*.203,1.208,.005),(.088,.114,.094),blend=.044)
    ell((s*.205,1.202,.071),(.056,.072,.046),blend=.013)
    link((s*.205,1.156,-.002),(s*.239,.402,.005),.081,.078,.038)
    ell((s*.223,.932,-.035),(.113,.259,.124),angle=s*.027,blend=.036)
    link((s*.204,1.097,.046),(s*.235,.519,.040),.066,.067,.027)
    ell((s*.240,.370,-.002),(.060,.118,.064),blend=.043)
    ell((s*.242,.240,.025),(.073,.111,.090),blend=.035)
    ell((s*.244,.170,.102),(.088,.066,.162),blend=.038)
    for j,L in enumerate([.070,.064,.055,.047,.039]):
        ell((s*(.190+j*.028),.157,.216+L*.15),(.016,.025,L),blend=.011)
# Triangulate the unified signed-distance surface.
im=vtk.vtkImageData();im.SetDimensions(*dims);im.SetOrigin(*map(float,origin));im.SetSpacing(step,step,step)
im.GetPointData().SetScalars(numpy_to_vtk(field.ravel(),deep=True))
surf=vtk.vtkFlyingEdges3D();surf.SetInputData(im);surf.SetValue(0,0.0);surf.ComputeNormalsOff();surf.Update()
smooth=vtk.vtkWindowedSincPolyDataFilter();smooth.SetInputConnection(surf.GetOutputPort());smooth.SetNumberOfIterations(12);smooth.SetPassBand(.12);smooth.NonManifoldSmoothingOn();smooth.NormalizeCoordinatesOn();smooth.Update()
# A high quality smooth model with modest triangle count for WebGL and CPU fallback.
dec=vtk.vtkQuadricDecimation();dec.SetInputConnection(smooth.GetOutputPort());dec.SetTargetReduction(.35);dec.Update()
normals=vtk.vtkPolyDataNormals();normals.SetInputConnection(dec.GetOutputPort());normals.ComputePointNormalsOn();normals.SplittingOff();normals.ConsistencyOn();normals.AutoOrientNormalsOn();normals.Update()
mesh=normals.GetOutput();p=vtk_to_numpy(mesh.GetPoints().GetData()).astype(np.float32);n=vtk_to_numpy(mesh.GetPointData().GetNormals()).astype(np.float32)
tri=vtk_to_numpy(mesh.GetPolys().GetConnectivityArray()).astype('<u4')
# Verify orientation: at skull top y normal must be upward.
if n[p[:,1].argmax(),1]<0:n=-n
q=np.concatenate([np.round(p*8000),np.round(n*30000)],1).astype('<i2')
enc=lambda a:base64.b64encode(a.tobytes()).decode()
d={'v':enc(q),'i':enc(tri),'vertices':len(p),'triangles':len(tri)//3}
out=Path(__file__).resolve().parent/'stigma-mesh.js'
out.write_text('/* Original unified implicit-surface sculpture. */\nwindow.AMC_STIGMA_MESH='+json.dumps(d,separators=(',',':'))+';\n')
print('grid',dims,'vertices',len(p),'triangles',len(tri)//3,'bytes',out.stat().st_size)
