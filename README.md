# Blockborough Animator

Turn a short written story into a vertical animated video, using only code. Blocky 3D characters with drawn faces and clothes, a street, rooms, camera moves, word-by-word captions, music and sound effects.

It runs on a normal laptop. The 10 second demo renders in about 10 seconds on an 8 GB M1 MacBook.

![The demo film](docs/demo.jpg)

> Early version, made by one beginner. It is the tool behind the Blockborough channel. Expect rough edges.

## What you need

- [Node.js](https://nodejs.org) 20 or newer
- Google Chrome (it does the drawing)
- [ffmpeg](https://ffmpeg.org) to make the video file
- Python 3.10 or newer, only for sound

Tested on a Mac. Linux should work but is slower and has not been tested. Windows has not been tested.

## Make the demo

```bash
npm install
node render.mjs still demo     # one picture per shot, in out/stills
node render.mjs film demo      # the silent video, out/demo.mp4
```

Add the sound:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python films/demo.sound.py
ffmpeg -i out/demo.mp4 -i out/demo.wav -map 0:v -map 1:a -c:v copy -c:a aac out/demo-final.mp4
```

If Chrome is somewhere unusual, set its path first: `export CHROME="/path/to/chrome"`.

## Make your own film

1. Write the story in `films/mystory.txt`, one spoken line per row.
2. Run `node tools/timing.mjs mystory`. This guesses when each word is said.
3. Copy `films/demo.js` to `films/mystory.js` and change the characters and shots.
4. Run `node render.mjs still mystory` and look at every shot. Fix, repeat.
5. Run `node render.mjs film mystory`.

Have a voice recording? Save it as `out/mystory.voice.wav`, run `pip install faster-whisper`, then `python tools/align.py mystory`. Captions and shots move to match the real voice. It lists any words it was unsure about, often numbers, so check those shots. The sound script mixes the voice in by itself.

### Characters

```js
mkc('pip', {
  skin: '#c98d5e',
  shirt: {t: 'hoodie', c: '#2fa38f'},
  pants: {t: 'jeans', c: '#35507d'},
  hair: 'messy', hc: '#2a1a12',
  s: .84,                       // size, under 1 looks like a kid
});
```

- **Shirts:** `hoodie`, `tee`, `stripe`, `plaid`, `knit`, `apron`, `suit`
- **Hair:** `spiky`, `messy`, `curly`, `bob`, `long`, `bun`, `short`, `bald`
- **Hats:** `chef`, `top`, `cap` (with `hatc` for its color)

### Shots

A shot is a start time and a function that places everything for one moment:

```js
[s(1), (u, k, t) => {            // starts with spoken line 1
  walk(put('pip', 0, -6 + u * 3, 0), t);
  L([0, 3.4, 6], [0, 2.4, 0], 44);   // camera position, where it looks, zoom
}]
```

`u` is seconds since the shot began, `k` goes from 0 to 1 through the shot, `t` is the time in the film.

- `put(name, x, z, turn, pose, face)` places a character. Pose parts are `la` `ra` (arms), `ll` `rl` (legs), `h` (head), `b` (body).
- `prop(name, x, y, z, [turns], size)` places an object.
- Mouths: `smile` `open` `talk` `o` `flat` `sad` `smirk` `grin` `wavy`. `brow` above 0 is worried, below 0 is angry.

## Files

| Path | What it does |
|---|---|
| `src/kit.js` | characters, clothes, hair, faces, poses |
| `src/sets.js` | street, classroom, home, dog, bike, trees |
| `src/core.js` | camera, light, captions, shot list |
| `render.mjs` | pictures and video |
| `tools/` | caption timing, voice matching, sound, picture sheet |
| `films/` | one film per name |

## License

The code is MIT: use it for anything, including videos you earn from. The Fredoka font is under the SIL Open Font License (`fonts/OFL.txt`). [three.js](https://threejs.org) is MIT and [Playwright](https://playwright.dev) is Apache 2.0; both are installed by npm.

Not connected to or endorsed by Roblox or any other game company.
