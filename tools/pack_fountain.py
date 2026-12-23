"""Run from the project root with Blender 5.3.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_fountain.py
"""
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "art-src/models/grand-plaza-fountain.blend"
MODEL = ROOT / "public/models/grand-plaza-fountain.glb"

if not bpy.app.background:
    raise RuntimeError("Run the exporter in background mode to keep your open scene intact.")

bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
scene = bpy.context.scene
stone = bpy.data.materials["Limestone"]
pieces = [o for o in scene.objects if o.type == "MESH" and o.active_material == stone]
for name in ("Ember", "Cascades", "Pools"):
    obj = scene.objects[name]
    assert obj.active_material.name == name, f"Expected the {name} material on {name}"
for tier, count in (("mantle", 6), ("crown", 5)):
    for i in range(count):
        spout = scene.objects[f"Carp {tier} {i + 1:02}"]
        splash = scene.objects[f"Splash_{count}_{i}"]
        assert spout in pieces and splash.type == 'EMPTY', f"Missing spillway at {spout.name}"
        assert spout.location.z > splash.location.z, f"Misplaced landing for {spout.name}"

# Keep each carving editable in the .blend. Batch the opaque stonework only in the export.
bpy.ops.object.select_all(action='DESELECT')
for obj in pieces:
    obj.select_set(True)
bpy.context.view_layer.objects.active = pieces[0]
bpy.ops.object.join()
bpy.context.object.name = "Limestone"

# The runtime supplies the shared plaza texture. Keep the UVs and vertex tints.
nodes = stone.node_tree.nodes
tint = next(n for n in nodes if n.type == 'VERTEX_COLOR')
shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
stone.node_tree.links.new(tint.outputs[0], shader.inputs['Base Color'])
MODEL.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(MODEL), export_format='GLB', export_meshopt_compression_enable=True,
    export_vertex_color='ACTIVE', export_animations=False, export_cameras=False, export_lights=False,
)
