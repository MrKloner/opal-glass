# Opal Glass

[Open Studio](https://mrkloner.github.io/opal-glass/) · [Spotify theme](https://github.com/MrKloner/opal-spicetify) · [Discord theme](https://github.com/MrKloner/opal-discord) · [Offline Studio](https://github.com/MrKloner/opal-glass/releases/latest/download/Opal.html)

Two desktop themes with a shared palette. Try the sliders in Studio, choose a preset and export the files. Switch between English and Russian in the top bar. The previews are illustrations made with fictional content.

[![Spotify illustration in Opal Studio](docs/spotify.png)](https://mrkloner.github.io/opal-glass/)

## Installation

| Client | Download | What to do |
| --- | --- | --- |
| Spotify desktop with Spicetify | [opal-glass.js](https://github.com/MrKloner/opal-glass/releases/latest/download/opal-glass.js) | Copy to Extensions, run `spicetify config extensions opal-glass.js` then `spicetify apply`. Alternatively install the [full theme](https://github.com/MrKloner/opal-spicetify). Choose one method. |
| BetterDiscord or Vencord | [Opal.theme.css](https://github.com/MrKloner/opal-glass/releases/latest/download/Opal.theme.css) | Open Themes in Settings, open the themes folder, copy in the file and enable Opal. |
| Vencord desktop with a custom build | [OpalGlass source](vencord/opalGlass) | Optional controls, avatar colors, Home and media panel. See below. |

### Spotify

The star opens glass settings. The wave button changes the size and speed of the record, the bass response, cover glow and transitions. The sliders open Spotify’s native EQ where supported. Eco reduces rendering work. Full uses a higher resolution wave ring. Artwork colors fall back to the accent if sampling is unavailable.

On Windows 11, desktop blur needs hardware acceleration, system transparency and a compatible [CEF Titlebar Enabler](https://windhawk.net/mods/cef-titlebar-enabler-universal) setup with transparent rendering on and native frames off. The theme does not install Windows mods. Without native glass it uses an opaque gradient.

**Optional live meter** for Windows 11 and the standard desktop Spotify.exe. Build [Pulse.cpp](windows/Pulse.cpp) with the Windows SDK in an x64 Visual Studio developer prompt using `cl /std:c++17 /EHsc /O2 Pulse.cpp /Fe:OpalPulse.exe`. Run it alongside Spotify. It measures the Spotify process tree while connected and serves numeric levels on loopback port 48763 to Spotify. No microphone or audio files. Run `OpalPulse.exe stop` to exit. Without the helper the visualizer uses track timing when available. Some tracks have no timing. The record can still spin.

### Discord

![Discord illustration in Studio](docs/discord.png)

The CSS imports [Translucence by CapnKitten](https://github.com/CapnKitten/BetterDiscord/tree/master/Themes/Translucence). Window transparency depends on the client. A CSS file cannot enable native window blur on its own. You can embed a local Home image in Studio. Anyone receiving the exported CSS can extract that image. Style codes contain settings only.

#### Optional Vencord controls

1. Follow the [custom plugin guide](https://docs.vencord.dev/installing/custom-plugins/). Copy the **opalGlass** folder from `vencord` here to `src/userplugins/opalGlass` inside the Vencord checkout before building. Tested against Vencord commit `39263b01`. Use a matching version. Client updates can require a rebuild.
2. Build and install Vencord using its guide. Enable OpalGlass and SpotifyControls. Open the orb next to User Settings or press Ctrl+Alt+O. This plugin is for Vencord only. Its source is under [GPL-3.0-or-later](vencord/LICENSE).
3. For optional Windows media integration, run [BuildMedia.ps1](windows/BuildMedia.ps1) with the Windows SDK installed. Copy the resulting OpalMedia.exe beside the Vencord patcher.js used by Discord. Restart Discord. Select a source in Effects. Windows reports browser playback generically, so other tabs may appear as Web. Media details stay in the local panel, with no public listening status.
4. In Home, load a local file, a direct image link or a public Pinterest pin, preview and apply. Host restrictions, private pins and videos over 30 seconds may prevent import. Remote imports contact the selected host and Pinterest media hosts. The selected asset is stored locally. Speaker glow reads small avatar samples from the Discord CDN when available.

### Build and tests

Run `node build.mjs` with Node 22+ for Studio and exported themes in dist. With Chrome installed, run `node test/run.mjs`. Set the CHROME environment variable to override the browser path. Tests use mock players and fictional profiles. This repository contains source for the optional helpers, with no precompiled native binaries.

Opal Glass by [MrKloner](https://github.com/MrKloner), built with AI assistance. The personal Spotify setup used [LiquidMusic by fraustiz](https://github.com/fraustiz/LiquidMusic) for layout. Its code is not bundled. The standalone theme uses Spotify's layout. This is an independent community project.
