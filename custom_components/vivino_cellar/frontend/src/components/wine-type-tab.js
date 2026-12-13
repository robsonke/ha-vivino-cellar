import { LitElement, css, html } from "lit";

import { cellarLines } from "../logic/cellar-lines.js";
import { t } from "../logic/i18n.js";
import { STATUS_ORDER } from "../logic/status.js";
import { vintageId } from "../logic/util.js";
import { themeStyles } from "../styles/theme.js";
import { LanguageController } from "./language.js";
import "./wine-row.js";

const STATUS_RANK = new Map(STATUS_ORDER.map((status, index) => [status, index]));

export class VcWineTypeTab extends LitElement {
  static properties = {
    wines: { attribute: false },
    typeIds: { attribute: false },
  };

  constructor() {
    super();
    this.wines = [];
    this.typeIds = [];
    this._language = new LanguageController(this);
  }

  get _filtered() {
    const ids = new Set(this.typeIds || []);
    return (this.wines || [])
      .filter((w) => ids.has(w.type_id) && (w.bottles || []).length)
      .sort(
        (a, b) =>
          (STATUS_RANK.get(a.window_status || "unknown") ?? STATUS_ORDER.length) -
            (STATUS_RANK.get(b.window_status || "unknown") ?? STATUS_ORDER.length) ||
          (a.name || "").localeCompare(b.name || "")
      );
  }

  _row(w) {
    return html`<vc-wine-row .wine=${w} .lines=${cellarLines(w)} data-id=${vintageId(w)}></vc-wine-row>`;
  }

  render() {
    const wines = this._filtered;
    const bottles = wines.reduce((n, w) => n + w.bottles.length, 0);

    return html`
      <div class="result">
        <span>${t("common.wines", { count: wines.length })} · ${t("common.bottles", { count: bottles })}</span>
      </div>
      ${wines.length
        ? html`<div class="list">${wines.map((w) => this._row(w))}</div>`
        : html`<div class="empty">${t("cellar.empty")}</div>`}
    `;
  }

  static styles = [
    themeStyles,
    css`
      :host { display: flex; flex-direction: column; gap: 12px; }
      .result {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 13px;
        color: var(--vc-muted);
      }
      .list { display: flex; flex-direction: column; gap: 8px; }
    `,
  ];
}

if (!customElements.get("vc-wine-type-tab")) {
  customElements.define("vc-wine-type-tab", VcWineTypeTab);
}
