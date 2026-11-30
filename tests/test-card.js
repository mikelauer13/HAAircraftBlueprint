'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'dist', 'HAAircraftBlueprint.js'), 'utf8');

const registry = new Map();
const intervals = new Map();
let nextTimer = 1;
class FakeHTMLElement {
  constructor() { this.shadowRoot = { innerHTML: '', addEventListener() {}, removeEventListener() {} }; this.listeners = {}; }
  attachShadow() { return this.shadowRoot; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  appendChild(child) { this.child = child; return child; }
  dispatchEvent(event) { this.dispatched = event; return true; }
}
class FakeForm {
  addEventListener(name, callback) { this.listeners ||= {}; this.listeners[name] = callback; }
}
const window = { customCards: [] };
const context = {
  HTMLElement: FakeHTMLElement,
  customElements: { get: name => registry.get(name), define: (name, ctor) => registry.set(name, ctor) },
  window,
  document: { createElement: tag => tag === 'ha-form' ? new FakeForm() : { tagName: tag } },
  CustomEvent: class { constructor(type, options) { this.type = type; Object.assign(this, options); } },
  setInterval: callback => { const id = nextTimer++; intervals.set(id, callback); return id; },
  clearInterval: id => intervals.delete(id),
  Date,
  console
};
vm.runInNewContext(source, context, { filename: 'HAAircraftBlueprint.js' });
assert.ok(registry.has('ha-aircraft-blueprint'), 'custom element registered');
assert.ok(registry.has('ha-aircraft-blueprint-editor'), 'visual editor registered');
assert.ok(window.customCards.some(card => card.type === 'ha-aircraft-blueprint'), 'HA card picker registration');
assert.equal(Object.keys(window.HAAircraftBlueprintLibrary.catalogue).length, 40, 'aircraft planform catalogue is loaded');
assert.notEqual(window.HAAircraftBlueprintLibrary.draw('B738', 0), window.HAAircraftBlueprintLibrary.draw('E75L', 0), 'catalogued aircraft receive distinct planform drawings');
const Card = registry.get('ha-aircraft-blueprint');
const card = new Card();
const flights = [
  { id: 'abc', aircraft_code: 'B738', aircraft_model: 'Boeing 737-800', aircraft_registration: 'N123AB', flight_number: 'UAL123', callsign: 'UAL123', altitude: 35000, ground_speed: 450, heading: 270, distance: 12.4, on_ground: 0 },
  { id: 'def', aircraft_code: 'E75L', aircraft_model: 'Embraer E175', aircraft_registration: 'N456CD', flight_number: 'SKW456', callsign: 'SKW456', altitude: 28000, ground_speed: 390, heading: 90, distance: 8.2, on_ground: 0 },
  { id: 'ground', aircraft_code: 'A320', aircraft_model: 'Airbus A320', on_ground: true }
];
card.setConfig({ entity: 'sensor.flightradar24_current_in_area', rotate_seconds: 120 });
assert.equal(intervals.size, 0, 'timer is not started before card is connected');
card.hass = { states: { 'sensor.flightradar24_current_in_area': { state: '2', last_updated: new Date().toISOString(), attributes: { flights } } } };
assert.match(card.shadowRoot.innerHTML, /<svg/, 'blueprint SVG renders');
assert.match(card.shadowRoot.innerHTML, /<path class="airframe" d="M /, 'catalogue planform is rendered in the card');
assert.match(card.shadowRoot.innerHTML, /Boeing 737-800/, 'model displayed');
assert.match(card.shadowRoot.innerHTML, /N123AB/, 'registration displayed');
assert.match(card.shadowRoot.innerHTML, /35,000 ft/, 'altitude displayed');
assert.match(card.shadowRoot.innerHTML, /1 \/ 2/, 'ground aircraft filtered from rotation');
card.connectedCallback();
assert.equal(intervals.size, 1, 'rotation timer starts when connected');
card._onClick({ composedPath: () => [{ dataset: { action: 'next' } }] });
assert.match(card.shadowRoot.innerHTML, /Embraer E175/, 'next aircraft control advances selection');
card.disconnectedCallback();
assert.equal(intervals.size, 0, 'rotation timer cleared when disconnected');
card.hass = { states: { 'sensor.flightradar24_current_in_area': { state: '0', last_updated: new Date().toISOString(), attributes: { flights: [] } } } };
assert.match(card.shadowRoot.innerHTML, /NO AIRCRAFT CURRENTLY REPORTED/, 'empty state renders');
card.hass = { states: { 'sensor.flightradar24_current_in_area': { state: 'unavailable', attributes: { flights } } } };
assert.match(card.shadowRoot.innerHTML, /SENSOR UNAVAILABLE/, 'unavailable sensor is distinguished from empty airspace');
card.hass = { states: { 'sensor.flightradar24_current_in_area': { state: '0', last_updated: new Date(Date.now() - 600000).toISOString(), attributes: { flights: [] } } } };
assert.match(card.shadowRoot.innerHTML, /DATA MAY BE STALE/, 'old sensor update is flagged');
card.hass = { states: { 'sensor.flightradar24_current_in_area': { state: '1', last_updated: new Date().toISOString(), attributes: { flights: [{ aircraft_model: '<img src=x onerror=alert(1)>', aircraft_code: 'B738' }] } } } };
assert.match(card.shadowRoot.innerHTML, /&lt;img/, 'untrusted aircraft text is HTML escaped');
assert.doesNotMatch(card.shadowRoot.innerHTML, /<img src=x/, 'untrusted aircraft text cannot inject HTML');
card.setConfig({ mock_data: true, rotate_seconds: 120 });
assert.match(card.shadowRoot.innerHTML, /DEMO DATA · NOT LIVE/, 'mock mode is visibly labelled');
assert.match(card.shadowRoot.innerHTML, /Boeing 737-800 \(mock\)/, 'mock data renders without FR24 sensor');
card.setConfig({ max_aircraft: 999, rotate_seconds: 1 });
assert.equal(card._config.max_aircraft, 100, 'maximum aircraft is bounded');
assert.equal(card._config.rotate_seconds, 4, 'rotation interval is bounded');
const Editor = registry.get('ha-aircraft-blueprint-editor');
const editor = new Editor();
editor.setConfig({ entity: 'sensor.flightradar24_current_in_area' });
editor.hass = { states: {} };
assert.ok(Array.isArray(editor.child.schema), 'visual editor exposes HA form schema');
assert.equal(editor.child.schema.length, 5, 'visual editor exposes entity, rotation, count, stale and demo controls');
editor.child.listeners['value-changed']({ detail: { value: { rotate_seconds: 25 } } });
assert.equal(editor.dispatched.detail.config.rotate_seconds, 25, 'visual editor emits config-changed values');
console.log('PASS: registration, editor schema, FR24 attributes, SVG, selection, empty/unavailable states, demo mode, bounds, timer lifecycle');
