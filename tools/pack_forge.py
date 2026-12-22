"""Run blender --background --factory-startup --python-exit-code 1 --python tools/pack_forge.py"""
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError("Export in background mode to keep the open scene intact.")
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models/vane-forge.blend'))


def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


# Keep all three material batches and the smoke marker in the same local coordinates.
scene = bpy.context.scene
objects = [o for o in scene.objects if o.type == 'MESH']
slots = ('Carving', 'Glass', 'Tiles')
assert {o.active_material.name for o in objects} == set(slots)
groups = {name: [o for o in objects if o.active_material.name == name] for name in slots}
parts = [scene.objects['Flue']]
for name, pieces in groups.items():
    select(pieces)
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    mesh = obj.data
    assert len(mesh.materials) == 1 and mesh.color_attributes.get('Tint') and mesh.uv_layers.active
    # Match the existing town atlas after glTF's V inversion.
    for corner in mesh.uv_layers.active.data:
        corner.uv.y = 1 - corner.uv.y
    parts.append(obj)

select(parts)
out = ROOT / 'public/models/vane-forge.glb'
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(out), export_format='GLB', use_selection=True, export_materials='NONE',
    export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
    export_animations=False, export_cameras=False, export_lights=False,
)
