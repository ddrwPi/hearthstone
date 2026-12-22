"""Run from the root with Blender 5.3.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_plaza.py
"""
from pathlib import Path

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError("Use background mode so the open scene stays intact.")
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models/west-plaza.blend'))


def select(parts):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]


# One mesh per paint or illumination pass. Animation pivots are relative to each
# prop's empty, so the full square remains arranged at actual size in the source.
batches = {}
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        batches.setdefault(obj['batch'], []).append(obj)

models = []
for name, pieces in batches.items():
    assert len({obj.parent for obj in pieces}) == 1
    select(pieces)
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.data.transform(obj.parent.matrix_world.inverted() @ obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    obj.name = name
    assert len(obj.data.materials) == 1 and obj.data.color_attributes.get('Tint'), name
    # Preserve the game's texture orientation during conversion to glTF.
    for loop in obj.data.uv_layers.active.data:
        loop.uv.y = 1 - loop.uv.y
    models.append(obj)

select(models)
out = ROOT / 'public/models/west-plaza.glb'
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(out), export_format='GLB', use_selection=True, export_materials='NONE',
    export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
    export_animations=False, export_cameras=False, export_lights=False,
)
