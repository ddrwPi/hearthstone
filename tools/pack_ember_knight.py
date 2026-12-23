"""Repack the monument with Blender 5.3 in background mode.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_ember_knight.py
"""
from pathlib import Path

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError('Export in background mode to keep the open scene intact.')
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models/ember-knight.blend'))

# Keep the inscription in its own mesh for Garrick's replacement plaque.
batches = {'EmberKnight': [], 'Inscription': []}
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        batches[obj['batch']].append(obj)

models = []
for name, pieces in batches.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in pieces:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = pieces[0]
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.data.transform(obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    obj.name = name
    assert len(obj.data.materials) == 1 and obj.data.color_attributes.get('Tint'), name
    for loop in obj.data.uv_layers.active.data:
        loop.uv.y = 1 - loop.uv.y
    models.append(obj)

for obj in models:
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(ROOT / 'public/models/ember-knight.glb'), export_format='GLB',
    use_selection=True, export_materials='NONE', export_meshopt_compression_enable=True,
    export_vertex_color='ACTIVE', export_animations=False, export_cameras=False, export_lights=False,
)
