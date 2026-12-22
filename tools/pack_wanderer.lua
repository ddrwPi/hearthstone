-- From the project root:
-- aseprite -b art-src/heroes/wanderer.aseprite --script-param out="$PWD/public/sprites" --script tools/pack_wanderer.lua
-- Each facing is a six-second idle, four alternating walk beats, then the
-- old steps, intermediate walk poses and four combat keys. Diagonal combat
-- cells stay blank. The game chooses the matching side for weapon attacks.
local src = app.activeSprite
local out = app.params.out or "public/sprites"
assert(src.width == 80 and src.height == 120 and #src.frames == 8 * 38, "Unexpected Wanderer layout")
local function sheet(name, frames)
  local image = Image(#frames * 80, 8 * 120, ColorMode.RGB)
  for row = 0,7 do
    for i,index in ipairs(frames) do
      image:drawSprite(src, row * 38 + index, Point((i-1) * 80, row * 120))
    end
  end
  image:saveAs(app.fs.joinPath(out, name .. ".png"))
end
sheet("hero", {1,28,29,30,35,7,9,4,36,37,38,24,31,25,32,26,33,27,34})
-- Repeated idle drawings share columns. See heroIdle.js for playback times.
sheet("hero_idle", {1,2,4,6,7,8,9,12,13,16})
