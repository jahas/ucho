# Piano samples

The app bundles the 36 notes it can play (MIDI 48–83, C3–B5 in Tone.js notation) from [fuhton/piano-mp3](https://github.com/fuhton/piano-mp3/tree/1238aa3635393ff143f9cc14643fd2d2ad66b8c4/piano-mp3), pinned to commit `1238aa3635393ff143f9cc14643fd2d2ad66b8c4`.

The source repository says its MP3s were sampled from [MIDI.js Soundfonts](https://github.com/gleitz/midi-js-soundfonts) (copyright 2012 Benjamin Gleitzman), using the [FluidR3_GM.sf2 soundfont](http://www.synthfont.com/SoundFonts/FluidR3_GM.sfArk). MIDI.js Soundfonts identifies FluidR3_GM as licensed under [Creative Commons Attribution 3.0 US (CC BY 3.0)](https://creativecommons.org/licenses/by/3.0/us/). The MP3 samples are redistributed with this attribution; no pitch or audio edits were made. The source repository's MIT notice is included in [`LICENSE-MIT.txt`](./LICENSE-MIT.txt); it does not replace the soundfont attribution.

The bundled subset is approximately 355 KiB. The source files use flat names (for example, `Db4.mp3`); `piano-samples.js` maps MIDI notes to those names while the app continues to display sharps.
