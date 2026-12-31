// SPDX-License-Identifier: GPL-3.0-or-later
import { get, set } from "@api/DataStore";
import { copyToClipboard } from "@utils/clipboard";
import definePlugin, { PluginNative } from "@utils/types";
import { RunningGameStore } from "@webpack/common";
import { mountOpal } from "./panel";
import { mountMedia } from "./media";
import "./panel.css";
import "./media.css";

let ui: ReturnType<typeof mountOpal> | undefined;
let player: ReturnType<typeof mountMedia> | undefined;
export default definePlugin({
    name: "OpalGlass",
    description: "Live glass controls, profiles, voice highlights and a low-motion game mode for Opal Glass.",
    authors: [{ name: "MrKloner", id: 0n }],
    dependencies: ["SpotifyControls"],
    enabledByDefault: true,
    start() {
        player?.();
        ui?.dispose();
        const native = VencordNative.pluginHelpers.OpalGlass as PluginNative<typeof import("./native")>;
        ui = mountOpal({ get, set, copy: copyToClipboard, homeAsset: native?.homeAsset });
        if (native?.media) player = mountMedia({ get, set, media: native.media });
        ui.setPlayingGame(!!RunningGameStore?.getRunningGames()?.length);
    },
    flux: {
        RUNNING_GAMES_CHANGE({ games }) {
            ui?.setPlayingGame(!!games?.length);
        }
    },
    stop() {
        player?.();
        player = undefined;
        ui?.dispose();
        ui = undefined;
    }
});
