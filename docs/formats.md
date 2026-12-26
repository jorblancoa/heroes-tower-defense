# HoMM2 files, as read by `src/assets.js`

All numbers are little endian. fheroes2 is the reference when in doubt.

- **HEROES2.AGG**: u16 file count; then 12 bytes per file (hash, offset, size as u32); 15-byte names at the end of the archive.
- **KB.PAL**: 256 RGB triples with 6-bit values, shifted left by 2.
- **ICN** (sprites): u16 count, u32 size, then 13 bytes per frame: x, y (i16), width, height (u16), type (u8), data offset (u32, counted from byte 6). Type bit 0x20 means one color.
  - Data bytes: 0 = next line; 1 to 0x7F = that many pixels follow; 0x80 = end; 0x81 to 0xBF = skip; 0xC0 = shadow or highlight; 0xC1 = long run, count in the next byte; above = run of (byte - 0xC0).
- **TIL** (terrain): u16 count, width, height, then raw pixels. Shape bit 1 flips top to bottom, bit 2 left to right.
- **82M** (sounds): raw unsigned 8-bit mono.
- **FRM.BIN** (creature animation): 34 sequences; lengths at byte 243, frames at 277 (16 each), walking shifts at 5, move time at 162, shoot time at 166, arrow start points at 174.
- **Music**: `MUSIC/homm2_XX.ogg` in the GOG version, numbered one lower than the CD tracks: battles are tracks 2 to 4 (files 01 to 03), Knight castle 8, map 18, defeat 19, new week 20, battle won 29, victory 43. The game works without it.
