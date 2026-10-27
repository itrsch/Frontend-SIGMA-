import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSensorForm, sensorKind } from './sensorValidation.js';

const temp = { sensor_code: 'TEMP-01', sensor_name: 'Suhu 1' };
const humidity = { sensor_code: 'HUM-01', sensor_name: 'Kelembapan 1' };
const data = { sensor_name: 'Suhu 1', location: 'Server Room 1', normalRange: '0–26', warningRange: '27–29', criticalRange: '≥30', toleranceSeconds: 2 };
const humData = { ...data, normalRange: '40–60', warningRange: '30–39 & 61–70', criticalRange: '≤29 & ≥71' };

test('accepts existing defaults, decimal values, negative temperatures and ASCII bounds', () => {
  assert.deepEqual(validateSensorForm(data, temp), {});
  assert.deepEqual(validateSensorForm(humData, humidity), {});
  assert.deepEqual(validateSensorForm({ ...data, normalRange: '-10 - 26,5', warningRange: '26.6–29.9', criticalRange: '>=30' }, temp), {});
});

test('rejects blank, oversized and duplicate names and unknown locations', () => {
  for (const sensor_name of ['   ', 'a'.repeat(101)]) {
    assert.ok(validateSensorForm({ ...data, sensor_name }, temp).sensor_name);
  }
  assert.ok(validateSensorForm({ ...data, sensor_name: ' suhu 2 ' }, temp, [{ sensor_code: 'TEMP-02', sensor_name: 'Suhu 2' }]).sensor_name);
  assert.deepEqual(validateSensorForm(data, temp, [temp]), {});
  assert.ok(validateSensorForm({ ...data, location: 'Unknown' }, temp).location);
});

test('rejects missing, malformed, reversed, overlapping and unordered thresholds', () => {
  for (const normalRange of ['', 'abc', '30–20', '0–27', '80–90', '0–20 & 15–26']) {
    assert.ok(Object.keys(validateSensorForm({ ...data, normalRange }, temp)).length);
  }
  assert.ok(validateSensorForm({ ...humData, criticalRange: '≤-1 & ≥101' }, humidity).criticalRange);
  assert.ok(validateSensorForm({ ...humData, warningRange: '≤29 & ≥71', criticalRange: '30–39 & 61–70' }, humidity).criticalRange);
});

test('requires integer duration between 1 and 30 and determines type independently of name', () => {
  const sensor = { sensor_code: 'VBR-01', sensor_name: 'Sensor Getaran' };
  for (const toleranceSeconds of ['', ' ', 0, 31, 1.5, 'abc']) {
    assert.ok(validateSensorForm({ ...data, toleranceSeconds }, sensor).toleranceSeconds);
  }
  for (const toleranceSeconds of [1, '30']) {
    assert.deepEqual(validateSensorForm({ ...data, toleranceSeconds }, sensor), {});
  }
  assert.equal(sensorKind({ ...temp, sensor_name: 'Ruangan utama' }), 'temperature');
  assert.equal(sensorKind({ sensor_code: 'SHU-01', sensor_name: 'Suhu Ruang Server' }), 'temperature');
  assert.equal(sensorKind({ sensor_code: 'SHU-02', sensor_name: 'Suhu Rak Server' }), 'temperature');
});
