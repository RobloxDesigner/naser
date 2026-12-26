"""Generate the NASER geographic globe in Blender. Uses the repo's land.js geometry."""
import bpy, math, base64, struct, re, os
from mathutils import Vector
from pathlib import Path
from math import sin, cos, radians, pi
root = Path(__file__).resolve().parent.parent
out = root / 'public/hq/static'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def mat(name, color, metal=0, rough=.4, emission=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    b.inputs['Emission Color'].default_value=(*color,1);b.inputs['Emission Strength'].default_value=emission
    return m
ocean=mat("Obsidian ocean",(.014,.037,.064),.58,.27)
landmat=mat("Turquoise geography",(.06,.63,.58),.28,.34,.42)
grid=mat("Geographic grid",(.055,.21,.27),.55,.42,.20)
ringmat=mat("Orbital brushed chrome",(.13,.3,.36),.78,.29,.16)
home=mat("NASER home base",(.65,1,.2),.3,.25,2.2)
def point(lat,lng,r=2):
    p,l=radians(lat),radians(lng)
    return Vector((r*cos(p)*cos(l),r*cos(p)*sin(l),r*sin(p)))
def curve(name,coords,material,r=.006,closed=False):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=r;c.bevel_resolution=2
    s=c.splines.new('POLY');s.points.add(len(coords)-1)
    for p,co in zip(s.points,coords):p.co=(*co,1)
    s.use_cyclic_u=closed
    obj=bpy.data.objects.new(name,c);scene.collection.objects.link(obj);obj.data.materials.append(material)
    return obj
bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=2)
earth=bpy.context.object;earth.name="Earth / glossy ocean";earth.data.materials.append(ocean)
for p in earth.data.polygons:p.use_smooth=True
for lat in range(-60,61,30):curve(f"Latitude {lat}",[point(lat,l,2.007) for l in range(-180,180,3)],grid,.005,True)
for lon in range(0,180,30):curve(f"Longitude {lon}",[point(p,lon,2.007) for p in range(-90,91,3)]+[point(p,lon+180,2.007) for p in range(90,-91,-3)],grid,.005,True)
raw=base64.b64decode(re.search(r'"([A-Za-z0-9+/=]+)"',(out/'land.js').read_text()).group(1))
verts=[];faces=[]
for lat,lon in struct.iter_unpack('<hh',raw):
    n=point(lat/10,lon/10,1);q=n*2.012;t=Vector((-n.y,n.x,0))
    if t.length<.001:t=Vector((1,0,0))
    t.normalize();b=n.cross(t).normalized();s=.014
    k=len(verts);verts.extend([tuple(q+cos(i*pi/3)*t*s+sin(i*pi/3)*b*s) for i in range(6)]);faces.append(tuple(range(k,k+6)))
mesh=bpy.data.meshes.new("Geographic dot mesh");mesh.from_pydata(verts,[],faces);mesh.update();obj=bpy.data.objects.new("Land points",mesh);scene.collection.objects.link(obj);obj.data.materials.append(landmat)
# Only the public city-level NASER headquarters is represented as a network marker.
pos=point(37.0871,-76.473,2.04)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=.078,location=pos)
bpy.context.object.name="Newport News / public city";bpy.context.object.data.materials.append(home)
n=pos.normalized();t=Vector((-n.y,n.x,0)).normalized();b=n.cross(t).normalized()
curve("Headquarters halo",[pos+(.14*cos(i*pi/45))*t+(.14*sin(i*pi/45))*b for i in range(90)],home,.012,True)
# Two chrome orbital accents, purely decorative, not claimed network connections.
for tilt,r in [(radians(17),2.26),(radians(-12),2.42)]:
    curve("Decorative orbital ring",[Vector((r*cos(i*pi/90),r*sin(i*pi/90)*cos(tilt),r*sin(i*pi/90)*sin(tilt))) for i in range(180)],ringmat,.012,True)
def aim(obj,target=(0,0,0)):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=point(22,-66,8.0))
cam=bpy.context.object;aim(cam);cam.data.type='ORTHO';cam.data.ortho_scale=5.7;scene.camera=cam
def light(name,loc,color,power,size):
    bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.name=name;l.data.color=color;l.data.energy=power;l.data.shape='DISK';l.data.size=size;aim(l)
light("Softbox key",(1,-5,7),(.7,.9,1),1100,5)
light("Teal rim",(-5,3,1),(.14,1,.76),1250,4)
light("Blue fill",(5,3,-3),(.18,.45,1),650,5)
scene.world=bpy.data.worlds.new("Deep midnight");scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.008,.015,.028,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.resolution_x=1000;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.film_transparent=True
scene.view_settings.view_transform='AgX'
scene.render.filepath=str(out/'network-globe.png')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art'/'NASER-Network-Globe.blend'))
bpy.ops.render.render(write_still=True)
