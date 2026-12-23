"""Blender 5.3: blender -b --factory-startup --python-exit-code 1 -P tools/pack_rift_gate.py

The source shows a complete gate. Export one example of each linked part.
The engine turns the leaves about their pins and can separate every joint.
"""
from pathlib import Path

import bpy
from mathutils import Matrix

if not bpy.app.background:
    raise RuntimeError('Run in background mode to preserve the open scene.')
root = Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root / 'art-src/models/rift-gate.blend'))
bpy.ops.object.select_all(action='DESELECT')
parts = {}
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH' and obj.get('batch'):
        parts.setdefault(obj['batch'], []).append(obj)

models = []
for name, pieces in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for piece in pieces:
        piece.select_set(True)
        piece.data = piece.data.copy()  # The other sectors share these meshes.
    bpy.context.view_layer.objects.active = pieces[0]
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.data.transform(obj.parent.matrix_world.inverted() @ obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    obj.name = name
    assert obj.data.color_attributes.get('Tint') and obj.data.uv_layers.active, name
    for corner in obj.data.uv_layers.active.data:
        corner.uv.y = 1 - corner.uv.y
    models.append(obj)

for obj in models:
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(root / 'public/models/rift-gate.glb'), export_format='GLB',
    use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE',
    export_meshopt_compression_enable=True, export_animations=False,
    export_cameras=False, export_lights=False,
)
