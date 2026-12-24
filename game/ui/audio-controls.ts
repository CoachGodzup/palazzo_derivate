import { byId } from "../../shared/dom";
import { t } from "../../shared/i18n";
import { gameAudio } from "../audio/engine";

/**
 * Il pulsante ♪ della barra spegne e riaccende tutto; nel taccuino musica,
 * ambiente ed effetti si scelgono separatamente.
 */
export function mountAudioControls(): void {
  const button = byId<HTMLButtonElement>("audio-button");
  const boxes = {
    music: byId<HTMLInputElement>("audio-music"),
    ambient: byId<HTMLInputElement>("audio-ambient"),
    sfx: byId<HTMLInputElement>("audio-sfx"),
  };
  const channels = Object.keys(boxes) as (keyof typeof boxes)[];
  const sync = (): void => {
    const on = gameAudio.isOn("master") && channels.some((channel) => gameAudio.isOn(channel));
    const label = t(on ? "hud.audioOn" : "hud.audioOff");
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", label);
    button.title = label;
    for (const channel of channels) {
      boxes[channel].checked = gameAudio.isOn("master") && gameAudio.isOn(channel);
    }
  };
  gameAudio.onChange(sync);
  sync();
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") === "true";
    gameAudio.set("master", !on);
    if (!on) gameAudio.play("click");
  });
  for (const channel of channels) {
    boxes[channel].addEventListener("change", () => {
      const { checked } = boxes[channel];
      // Dal taccuino si può riaccendere un canale anche con l'audio generale spento.
      if (checked && !gameAudio.isOn("master")) {
        for (const other of channels) gameAudio.set(other, other === channel);
        gameAudio.set("master", true);
      } else {
        gameAudio.set(channel, checked);
      }
    });
  }
}
