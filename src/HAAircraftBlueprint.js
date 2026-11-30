/* HAAircraftBlueprint - Home Assistant Lovelace card.
 * Reads the existing FlightRadar24 integration entity; it does not fetch FR24 itself.
 */
const CARD_VERSION = '0.2.0';
const DEFAULT_ENTITY = 'sensor.flightradar24_current_in_area';

// Clearly fictional preview records. Never mixed into live sensor data.
const MOCK_FLIGHTS = [
  { id:'mock-1', aircraft_code:'B738', aircraft_model:'Boeing 737-800 (mock)', aircraft_registration:'N738XX', flight_number:'UAL MOCK', callsign:'UALMOCK', altitude:35000, ground_speed:447, heading:265, distance:8.4, on_ground:0 },
  { id:'mock-2', aircraft_code:'E75L', aircraft_model:'Embraer E175 (mock)', aircraft_registration:'N175XX', flight_number:'SKW MOCK', callsign:'SKWMOCK', altitude:28000, ground_speed:392, heading:92, distance:12.1, on_ground:0 },
  { id:'mock-3', aircraft_code:'A320', aircraft_model:'Airbus A320 (mock)', aircraft_registration:'N320XX', flight_number:'AAL MOCK', callsign:'AALMOCK', altitude:19000, ground_speed:310, heading:180, distance:4.7, on_ground:0 }
];

const STYLE = `
:host{display:block;color:var(--primary-text-color);font-family:var(--primary-font-family,Roboto,sans-serif)}
.card{position:relative;overflow:hidden;min-height:390px;border-radius:var(--ha-card-border-radius,12px);background:#061a31;color:#eaf4ff;border:1px solid #28547d;isolation:isolate}
.card:before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#8dbce00d 1px,transparent 1px),linear-gradient(90deg,#8dbce00d 1px,transparent 1px);background-size:24px 24px}
.card:after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 50% 48%,#17436b55,transparent 65%)}
.head{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 0;color:#8eb9df;font:11px ui-monospace,monospace;letter-spacing:1.4px;text-transform:uppercase}
.live{color:#9be4bc}.live:before{content:"● ";font-size:9px}
.stage{height:255px;position:relative;display:grid;place-items:center;padding:0 12px}
.stage svg{width:min(100%,520px);height:245px;overflow:visible}
.guide{fill:none;stroke:#37658e;stroke-width:.8;stroke-dasharray:3 6;opacity:.8}
.airframe{fill:#b9dcf51a;stroke:#d9efff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 7px #74b9f477)}
.engine{fill:#3779a5;stroke:#a9d6f2;stroke-width:1;filter:drop-shadow(0 0 3px #74b9f477)}
.detail{fill:none;stroke:#83b5df;stroke-width:.8;opacity:.85}
.cross{stroke:#4d80a9;stroke-width:.7;fill:none}
.empty{color:#a8c6e2;font:12px ui-monospace,monospace;letter-spacing:1px;text-align:center;padding:70px 10px}
.info{border-top:1px solid #28547d;margin:0 18px;padding:13px 0 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:end}
.model{font-size:18px;font-weight:600;line-height:1.2;color:#f3f8ff}.ident{font:11px ui-monospace,monospace;color:#9ab9d7;margin-top:5px;letter-spacing:.3px}
.counter{font:10px ui-monospace,monospace;color:#83acd1;white-space:nowrap}
.specs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 18px 17px}
.spec{border-top:1px solid #28547d;padding-top:7px;min-width:0}.label{font:9px ui-monospace,monospace;color:#78a2ca;letter-spacing:1px;text-transform:uppercase}.value{font:12px ui-monospace,monospace;color:#e6f2ff;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav{display:flex;gap:8px;align-items:center}.nav button{border:1px solid #4779a5;background:#102f4c;color:#dceeff;border-radius:5px;padding:5px 10px;font:11px ui-monospace,monospace;cursor:pointer}.nav button:hover{background:#1c4b70}
@media(max-width:480px){.stage{height:210px}.stage svg{height:205px}.specs{grid-template-columns:repeat(2,minmax(0,1fr))}.card{min-height:350px}}
`;

function first(obj, keys, fallback = '—') {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return fallback;
}
function asFlights(value) {
  if (Array.isArray(value)) return value.filter(v => v && typeof v === 'object');
  if (value && typeof value === 'object') return Object.values(value).filter(v => v && typeof v === 'object');
  return [];
}
function safe(value) {
  return String(value ?? '—').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function numeric(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n).toLocaleString() : '—';
}
function familyOf(f) {
  const code = String(first(f, ['aircraft_code','icao_type','aircraft_icao','type'], '')).toUpperCase();
  const model = String(first(f, ['aircraft_model','aircraft','model'], '')).toLowerCase();
  const category = String(first(f, ['aircraft_category','category'], '')).toLowerCase();
  if (/helicopter|rotor/.test(category + ' ' + model) || /^(H|R)/.test(code)) return 'rotor';
  if (/turboprop|propeller|cessna|piper|pilatus|king air|beechcraft/.test(category + ' ' + model) || /^(AT|DH8|SF|BE|C[12]|PA|PC|SR|DA|TBM)/.test(code)) return 'prop';
  if (/^(A|B|E|CRJ|MD|DC|F|G|L)/.test(code) || /airbus|boeing|embraer|business jet|jet/.test(model)) return 'jet';
  return 'unknown';
}
function planeDrawing(family, heading, code, model) {
  const library = window.HAAircraftBlueprintLibrary;
  const aircraftDrawing = library?.draw(code, heading, model);
  if (aircraftDrawing) return aircraftDrawing;

  const h = Number(heading);
  const rotation = Number.isFinite(h) ? `rotate(${h} 260 125)` : '';
  // Deliberately generic family silhouettes until model-specific art is curated.
  if (family === 'rotor') return `<g transform="${rotation}" class="airframe"><ellipse cx="260" cy="128" rx="17" ry="35"/><path d="M260 92V53M244 53H276M260 163V194M248 194H272M260 128H145M145 128L119 114M145 128L119 142M260 103L245 128L260 153L275 128Z"/><path class="detail" d="M242 128H278M260 92V163"/></g>`;
  if (family === 'prop') return `<g transform="${rotation}" class="airframe"><path d="M260 20L273 96L405 124L405 137L274 119L283 177L320 197V205L260 188L200 205V197L237 177L246 119L115 137V124L247 96Z"/><path class="detail" d="M150 118V142M370 118V142M246 119L260 20L274 119"/><circle class="detail" cx="150" cy="130" r="17"/><circle class="detail" cx="370" cy="130" r="17"/></g>`;
  return `<g transform="${rotation}" class="airframe"><path d="M260 12L274 92L445 126L445 140L275 119L285 178L325 200V208L260 190L195 208V200L235 178L245 119L75 140V126L246 92Z"/><path class="detail" d="M246 92L260 12L274 92M235 178H285M108 132H145M375 132H412"/></g>`;
}

class HAAircraftBlueprint extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._hass = null;
    this._config = { entity: DEFAULT_ENTITY, rotate_seconds: 10, max_aircraft: 16 };
    this._index = 0;
    this._timer = null;
    this._connected = false;
    this._signature = '';
    this._onClick = this._onClick.bind(this);
  }
  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid card configuration');
    this._config = { ...this._config, ...config };
    if (!this._config.entity) throw new Error('Please configure a FlightRadar24 entity');
    this._config.rotate_seconds = Math.min(120, Math.max(4, Number(this._config.rotate_seconds) || 10));
    this._config.max_aircraft = Math.min(100, Math.max(1, Number(this._config.max_aircraft) || 16));
    this._config.stale_after_seconds = Math.min(3600, Math.max(60, Number(this._config.stale_after_seconds) || 300));
    if (this._connected) this._restartTimer();
    this._render();
  }
  set hass(hass) { this._hass = hass; this._render(); }
  connectedCallback() { this._connected = true; this.shadowRoot.addEventListener('click', this._onClick); this._restartTimer(); this._render(); }
  disconnectedCallback() { this._connected = false; this.shadowRoot.removeEventListener('click', this._onClick); if (this._timer) clearInterval(this._timer); this._timer = null; }
  getCardSize() { return 5; }
  static getConfigElement() { return document.createElement('ha-aircraft-blueprint-editor'); }
  static getStubConfig() { return { entity: DEFAULT_ENTITY }; }
  _flights() {
    // Mock data is deliberately opt-in and exists only for previews/demo dashboards.
    if (this._config.mock_data === true) return MOCK_FLIGHTS.slice();
    const entity = this._hass?.states?.[this._config.entity];
    if (!entity || ['unavailable', 'unknown'].includes(String(entity.state).toLowerCase())) return [];
    return asFlights(entity?.attributes?.flights).filter(f => {
      const onGround = first(f, ['on_ground'], 0);
      return onGround !== true && onGround !== 'true' && Number(onGround) !== 1;
    }).slice(0, this._config.max_aircraft);
  }
  _restartTimer() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
    if (!this._connected) return;
    const seconds = this._config.rotate_seconds;
    this._timer = setInterval(() => {
      const flights = this._flights();
      if (flights.length > 1) { this._index = (this._index + 1) % flights.length; this._signature = ''; this._render(); }
    }, seconds * 1000);
  }
  _onClick(event) {
    const action = event.composedPath().find(el => el?.dataset?.action)?.dataset?.action;
    const flights = this._flights();
    if (!flights.length) return;
    if (action === 'next') this._index = (this._index + 1) % flights.length;
    if (action === 'prev') this._index = (this._index - 1 + flights.length) % flights.length;
    if (action) { this._signature = ''; this._render(); }
  }
  _render() {
    if (!this.shadowRoot || !this._config) return;
    const all = this._flights();
    if (this._index >= all.length) this._index = 0;
    const f = all[this._index];
    const entity = this._hass?.states?.[this._config.entity];
    const entityState = entity?.state;
    const updatedAt = entity?.last_updated ? Date.parse(entity.last_updated) : NaN;
    const ageSeconds = Number.isFinite(updatedAt) ? Math.max(0, (Date.now() - updatedAt) / 1000) : null;
    const stale = !this._config.mock_data && ageSeconds !== null && ageSeconds > this._config.stale_after_seconds;
    const unavailable = !this._config.mock_data && (!entity || ['unavailable', 'unknown'].includes(String(entityState).toLowerCase()));
    const code = f ? first(f, ['aircraft_code','icao_type','aircraft_icao','type']) : '—';
    const model = f ? first(f, ['aircraft_model','aircraft','model'], 'Aircraft overhead') : 'No aircraft overhead';
    const reg = f ? first(f, ['aircraft_registration','registration','reg']) : '—';
    const flightNo = f ? first(f, ['flight_number','callsign']) : '—';
    const callsign = f ? first(f, ['callsign','flight_number']) : '—';
    const heading = f ? first(f, ['heading','track']) : '—';
    const family = f ? familyOf(f) : 'unknown';
    const sig = [all.length,this._index,code,model,reg,flightNo,heading,first(f,['altitude']),first(f,['ground_speed']),entityState,entity?.last_updated,stale,unavailable].join('|');
    if (sig === this._signature) return;
    this._signature = sig;
    const altitude = f ? `${numeric(first(f,['altitude']))} ft` : '—';
    const speed = f ? `${numeric(first(f,['ground_speed']))} kt` : '—';
    const direction = f ? `${safe(heading)}°` : '—';
    const distance = f ? `${safe(first(f,['distance']))} km` : '—';
    const status = this._config.mock_data === true ? 'DEMO DATA · NOT LIVE' : unavailable ? 'SENSOR UNAVAILABLE' : stale ? 'DATA MAY BE STALE' : 'FLIGHTRADAR24';
    const emptyMessage = unavailable ? 'FLIGHTRADAR24 SENSOR NOT FOUND OR UNAVAILABLE' : stale ? 'NO RECENT SENSOR UPDATE · CHECK INTEGRATION' : 'NO AIRCRAFT CURRENTLY REPORTED IN THIS AREA';
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card class="card">
      <div class="head"><span>HAAircraftBlueprint / Airspace</span><span class="live">${status}</span></div>
      <div class="stage">${f ? `<svg viewBox="0 0 520 250" role="img" aria-label="Blueprint illustration of ${safe(model)} (${safe(code)})">
        <path class="guide" d="M260 5V245M15 125H505"/><circle class="guide" cx="260" cy="125" r="104"/><circle class="guide" cx="260" cy="125" r="82"/>
        ${planeDrawing(family, heading, code, model)}<path class="cross" d="M24 24h20M34 14v20M476 226h20M486 216v20"/>
      </svg>` : `<div class="empty">${emptyMessage}</div>`}</div>
      <div class="info"><div><div class="model">${safe(model)}</div><div class="ident">${safe(code)} · ${safe(reg)} · ${safe(flightNo)} / ${safe(callsign)}</div></div>
      <div class="nav">${all.length > 1 ? `<button data-action="prev" aria-label="Previous aircraft">‹</button><span class="counter">${this._index+1} / ${all.length}</span><button data-action="next" aria-label="Next aircraft">›</button>` : `<span class="counter">${all.length ? '1 AIRCRAFT' : 'SCANNING'}</span>`}</div></div>
      <div class="specs"><div class="spec"><div class="label">Altitude</div><div class="value">${safe(altitude)}</div></div><div class="spec"><div class="label">Ground speed</div><div class="value">${safe(speed)}</div></div><div class="spec"><div class="label">Heading</div><div class="value">${safe(direction)}</div></div><div class="spec"><div class="label">Distance</div><div class="value">${safe(distance)}</div></div></div>
    </ha-card>`;
  }
}

class HAAircraftBlueprintEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    this._render();
  }
  _render() {
    if (!this._config || !this._hass) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.addEventListener('value-changed', event => {
        const value = event.detail?.value || {};
        this._config = { ...this._config, ...value };
        this.dispatchEvent(new CustomEvent('config-changed', {
          bubbles: true,
          composed: true,
          detail: { config: this._config }
        }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = [
      { name: 'entity', label: 'FlightRadar24 aircraft sensor', required: true,
        selector: { entity: { filter: [{ domain: 'sensor' }] } } },
      { name: 'rotate_seconds', label: 'Aircraft rotation interval (seconds)',
        selector: { number: { min: 4, max: 120, step: 1, mode: 'slider' } } },
      { name: 'max_aircraft', label: 'Maximum aircraft to cycle through',
        selector: { number: { min: 1, max: 100, step: 1, mode: 'box' } } },
      { name: 'stale_after_seconds', label: 'Mark sensor stale after (seconds)',
        selector: { number: { min: 60, max: 3600, step: 30, mode: 'box' } } },
      { name: 'mock_data', label: 'Show fictional demo aircraft',
        selector: { boolean: {} } }
    ];
    const formData = {
      entity: this._config.entity || DEFAULT_ENTITY,
      rotate_seconds: this._config.rotate_seconds ?? 10,
      max_aircraft: this._config.max_aircraft ?? 16,
      stale_after_seconds: this._config.stale_after_seconds ?? 300,
      mock_data: this._config.mock_data === true
    };
    const signature = JSON.stringify(formData);
    if (signature !== this._formDataSignature) {
      this._form.data = formData;
      this._formDataSignature = signature;
    }
  }
}

if (!customElements.get('ha-aircraft-blueprint')) customElements.define('ha-aircraft-blueprint', HAAircraftBlueprint);
if (!customElements.get('ha-aircraft-blueprint-editor')) customElements.define('ha-aircraft-blueprint-editor', HAAircraftBlueprintEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(card => card.type === 'ha-aircraft-blueprint')) window.customCards.push({ type:'ha-aircraft-blueprint', name:'Aircraft Blueprint', description:'Aircraft blueprint artwork from a FlightRadar24 Home Assistant sensor, with optional mock preview.', preview:true, version:CARD_VERSION });
