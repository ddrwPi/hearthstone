"""Export the editable Millwater restoration and drive (Blender 5.3).

blender --background --factory-startup --python-exit-code 1 --python tools/pack_mill.py
"""
from pathlib import Path

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError('Use background mode to keep the open scene intact.')
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models/mill.blend'))

# Each collection is assembled around a placement empty. Preserve the axle
# origins when joining the painted components into one draw per moving part.
batches = {}
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        batches.setdefault(obj['batch'], []).append(obj)

models = []
for name, pieces in batches.items():
    assert len({obj.parent for obj in pieces}) == 1
    bpy.ops.object.select_all(action='DESELECT')
    for obj in pieces:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = pieces[0]
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.data.transform(obj.parent.matrix_world.inverted() @ obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    obj.name = name
    models.append(obj)
    assert len(obj.data.materials) == 1 and obj.data.color_attributes.get('Tint'), name
    for corner in obj.data.uv_layers.active.data:
        corner.uv.y = 1 - corner.uv.y

bpy.ops.object.select_all(action='DESELECT')
for obj in models:
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(ROOT / 'public/models/mill.glb'), export_format='GLB',
    export_materials='NONE', export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
    export_animations=False, export_cameras=False, export_lights=False, export_extras=False,
    use_selection=True,
)
