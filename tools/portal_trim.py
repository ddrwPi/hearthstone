"""Bake the portal's four gilded clasps and the swept arcs between them.
blender --background --factory-startup --python tools/portal_trim.py
The 512-unit orthographic camera maps each modelling unit to one texel.
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
from math import sin, cos, radians, pi

if not bpy.app.background:
    raise RuntimeError('Run this bake in a separate Blender background process.')
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
output = Path(args[0]) if args else Path(__file__).resolve().parents[1] / 'src/art/portal-trim.png'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = False
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.compression = 95
scene.render.filepath = str(output)
scene.view_settings.view_transform = 'Standard'
scene.view_settings.exposure = -1.05
scene.world = bpy.data.worlds.new('Blue sky')
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes.get('Background')
sky.inputs['Color'].default_value = (.49,.52,.63,1)
sky.inputs['Strength'].default_value = .51
bpy.ops.object.camera_add(location=(0,0,650))
camera = scene.camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 512

def light(name, position, size, power, color, width=0):
    data=bpy.data.lights.new(name, type='AREA')
    data.size=size
    if width:
        data.shape='RECTANGLE'
        data.size_y=width
    data.energy=power
    data.color=color
    obj=bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location=position
    obj.rotation_euler=Vector(position).to_track_quat('Z','Y').to_euler()
light('Sun gilding', (-280,320,480), 380, 4700000, (1,.87,.64), 170)
light('Sky strip', (455,60,180), 150, 3200000, (.7,.89,1), 490)
light('Hearth', (-140,-325,200), 290, 1450000, (1,.56,.3), 75)
light('Eye', (125,75,580), 100, 920000, (1,1,.97), 350)

# Materials from base to crest. The cut amber is lit from within.
metals=[]
def finish(name, color, metal, rough, glow):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    node=mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=rough
    node.inputs['Emission Color'].default_value=(*color,1)
    node.inputs['Emission Strength'].default_value=glow
    metals.append(mat)
finish('Oxidized brass', (.25,.068,.022), .72, .31, .05)
finish('Gilt', (.95,.44,.064), .82, .28, .21)
finish('Burnished edge', (1,.72,.32), .7, .25, .36)
finish('Recessed enamel', (.03,.015,.038), .33, .37, .04)
finish('Amber', (1,.245,.009), .55, .19, .65)
finish('Sunlit facets', (1,.55,.045), .4, .15, 1.70)
finish('Heart', (1,.85,.38), .26, .18, 3.00)

vertices=[]; faces=[]; finishes=[]
def point(x,y,z):
    vertices.append((x,y,z))
    return len(vertices)-1
def face(indices,m):
    p,q,r=[vertices[i] for i in indices[:3]]
    if (q[0]-p[0])*(r[1]-q[1]) < (q[1]-p[1])*(r[0]-q[0]): indices=indices[::-1]
    faces.append(indices); finishes.append(m)
def polar(a,r):
    return sin(radians(a))*r, cos(radians(a))*r
def facet(a,r,x,y,z):
    c=cos(radians(a)); s=sin(radians(a))
    return point(s*(r+y)+c*x,c*(r+y)-s*x,z)

# Bevelled ribbons follow a polar curve. Width can taper right down to a point.
def ribbon(fn,z,relief=1.6,n=48,mats=(0,1,2,1)):
    path=[fn(i/n) for i in range(n+1)]
    prev=None
    for i,(a,r,w) in enumerate(path):
        x,y=polar(a,r)
        u,v=polar(*path[max(0,i-1)][:2]); p,q=polar(*path[min(n,i+1)][:2])
        dx,dy=p-u,q-v
        L=max(.0001,math.hypot(dx,dy))
        section=[]
        for offset,lift in ((-.5,0),(-.34,.64),(-.07,1),(.24,.9),(.5,0)):
            section.append(point(x-dy/L*offset*w,y+dx/L*offset*w,z+relief*lift*min(1,w*.32)))
        if prev:
            for k,m in enumerate(mats): face((prev[k],prev[k+1],section[k+1],section[k]),m)
        prev=section

def gem(a,r,w,h,z,main=True):
    # Diamond cuts, each with its own reflective bevel, seat and a raised table.
    rings=[(1,0,0),(.87,2,1),(.75,3,2),(.68,2.5,0),(.6,2,3),(.54,2,1),(.39,4,4),(.20,5,5)]
    if not main: rings=[(1,0,0),(.78,1,1),(.44,2,2),(.28,3,5)]
    last=None
    for scale,lift,m in rings:
        row=[facet(a,r,x*scale*w,y*scale*h,z+lift) for x,y in [(0,1),(1,0),(0,-1),(-1,0)]]
        if last:
            for k in range(4):
                j=(k+1)%4
                face((last[k],last[j],row[j],row[k]),(5 if k==3 and m==4 else 4 if k==1 and m==5 else m))
        last=row
    face(last,6)

for a in range(0,360,90):
    # Each quadrant is split at a free-floating lozenge.
    gem(a+45,196,4.9,8,1,False)
    for s in [-1,1]:
        ribbon(lambda t: (a+s*(5.6+36.1*t),196,3+3.2*(1-t)**2),0)
        ribbon(lambda t: (a+s*(9.6+32*t),202-5*t+3*sin(pi*t),.14+2.80*sin(pi*t)**.72),0,1.1)
        ribbon(lambda t: (a+s*(13+23*t),188+3.2*t,.2+2*sin(pi*t)**.45),0,.8)
        for i in range(4):
            gem(a+s*(15.2+6.65*i),192,1.75,4.7,1,False)
        # Wings link each main clasp to the arc. A pair of pointed tips curl away.
        ribbon(lambda t:(a+s*(2.2+12*t),210-22*t-4*sin(pi*t),.22+8.6*(1-t)**.84),2,2.1)
        ribbon(lambda t:(a+s*(2+8*t),190-4*t-3*sin(pi*t),.15+5.6*(1-t)**.78),2,1.6)
        ribbon(lambda t:(a+s*(2+8*t),210+6*t-6*sin(pi*t),.10+4.2*sin(pi*t)**.66),2,1.7)
    tall = a in (0,180)
    gem(a,196,14 if tall else 13,23 if tall else 19,4)
    gem(a,227 if tall else 222,3.3,6.2,2,False)

mesh=bpy.data.meshes.new('Plaza compass')
mesh.from_pydata(vertices,[],faces)
mesh.update()
for mat in metals: mesh.materials.append(mat)
for poly,i in zip(mesh.polygons,finishes): poly.material_index=i
obj=bpy.data.objects.new('Gold and amber',mesh)
scene.collection.objects.link(obj)
bpy.ops.render.render(write_still=True)
