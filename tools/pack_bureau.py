"""Export the Guild Bureau and its reusable flowers from the project root with Blender 5.3.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_bureau.py
"""
from pathlib import Path

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art-src/models"
OUTPUT = ROOT / "public/models"

if not bpy.app.background:
    raise RuntimeError("Run the exporter in background mode to keep your open scene intact.")


def select(parts):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]


def batch(name, parts):
    select(parts)
    if len(parts) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    return obj


def export(filename, parts):
    for obj in parts:
        data = obj.data
        assert len(data.materials) == 1 and data.color_attributes.get("Tint") and data.uv_layers.active, obj.name
        # Cancel glTF's V inversion so these UVs sample the existing town textures.
        for loop in data.uv_layers.active.data:
            loop.uv.y = 1 - loop.uv.y
    select(parts)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / filename), export_format='GLB', use_selection=True,
        export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
        export_animations=False, export_cameras=False, export_lights=False,
    )


bpy.ops.wm.open_mainfile(filepath=str(SOURCE / 'guild-bureau.blend'))
OUTPUT.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
materials = ['Carving', 'Glass', 'Masonry', 'Oak', 'Slate']
assert {o.active_material.name for o in scene.objects if o.type == 'MESH'} == set(materials)
for name in materials:
    mat = bpy.data.materials[name]
    tint = next(n for n in mat.node_tree.nodes if n.type == 'VERTEX_COLOR')
    shader = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    mat.node_tree.links.new(tint.outputs[0], shader.inputs['Base Color'])

# Separate the two original arrangements from the facade and put each origin at its foot.
flowers = []
for side, x in [('West', -1.6), ('East', 1.6)]:
    collection = next(c for c in scene.collection.children if c.name.endswith(side + ' planter'))
    urn = batch('Urn' + side, list(collection.objects))
    urn.data.transform(Matrix.Translation((-x, 3.289, 0)) @ urn.matrix_world)
    urn.matrix_world = Matrix.Identity(4)
    flowers.append(urn)

building = []
for name in materials:
    pieces = [o for o in scene.objects if o.type == 'MESH' and o not in flowers and o.active_material.name == name]
    building.append(batch(name, pieces))
export('guild-bureau.glb', building)

# The nursery scene lays the smaller arrangements side by side for editing.
with bpy.data.libraries.load(str(SOURCE / 'flowers.blend')) as (source, target):
    target.objects = ['Bed', 'Box', 'Wild0', 'Wild1', 'Wild2', 'Wild3']
for obj in target.objects:
    scene.collection.objects.link(obj)
    obj.location = (0, 0, 0)
    obj.active_material = bpy.data.materials['Carving']
    flowers.append(obj)
bpy.context.view_layer.update()
export('flowers.glb', flowers)
