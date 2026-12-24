// Border wait times: a closed crossing or lane never shows an old number. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPortClosed, parseBorderFeed } from '../app/lib/border.ts';

// One lane as CBP's feed writes it: every value a string.
const lane = (operational_status: string, delay_minutes = '', lanes_open = '') => ({
  operational_status,
  delay_minutes,
  lanes_open,
  update_time: 'At 10:00 am MST',
});

// A Paso del Norte row in CBP's shape, with lanes we can swap per case.
function row(port_status: string, cars: Record<string, unknown>, walk: Record<string, unknown> = {}) {
  return {
    port_number: '240202',
    port_name: 'El Paso',
    crossing_name: 'Paso Del Norte (PDN)',
    hours: '24 hrs/day',
    port_status,
    construction_notice: '',
    date: '12/24/2026',
    time: '10:05:00',
    passenger_vehicle_lanes: { maximum_lanes: '12', ...cars },
    pedestrian_lanes: { maximum_lanes: '10', ...walk },
  };
}

const only = (r: unknown) => {
  const report = parseBorderFeed([r]);
  assert.ok(report, 'feed should parse');
  assert.equal(report.crossings.length, 1);
  return report.crossings[0];
};

test('an open crossing shows CBP minutes and lane counts', () => {
  const c = only(
    row('Open', { standard_lanes: lane('delay', '30', '4'), NEXUS_SENTRI_lanes: lane('no delay', '1', '1') }, {
      standard_lanes: lane('no delay', '5', '8'),
    }),
  );
  assert.deepEqual(
    c.cars.map((l) => [l.kind, l.minutes, l.lanesOpen]),
    [
      ['standard', 30, 4],
      ['sentri', 1, 1],
    ],
  );
  assert.deepEqual([c.walk[0].minutes, c.walk[0].lanesOpen], [5, 8]);
});

test('a closed crossing shows Closed on every lane, even when the feed kept old numbers', () => {
  for (const status of ['Closed', 'Temporarily Closed', 'closed']) {
    const c = only(
      row(status, { standard_lanes: lane('delay', '45', '6'), ready_lanes: lane('no delay', '10', '3') }, {
        standard_lanes: lane('no delay', '5', '8'),
      }),
    );
    assert.equal(c.portStatus, status);
    for (const l of [...c.cars, ...c.walk]) {
      assert.equal(l.status, 'Closed');
      assert.equal(l.minutes, null, `${status}: no minutes`);
      assert.equal(l.lanesOpen, null, `${status}: no lane count`);
    }
  }
});

test('a closed, pending or unreported lane shows no wait number or lane count', () => {
  const c = only(
    row('Open', {
      standard_lanes: lane('Lanes Closed', '25', '3'),
      NEXUS_SENTRI_lanes: lane('Update Pending', '15', '2'),
      ready_lanes: lane('', '20', '1'),
    }, {
      standard_lanes: lane('N/A', '5', '2'),
      ready_lanes: lane('delay', '35', '2'),
    }),
  );
  assert.deepEqual(
    c.cars.map((l) => [l.kind, l.status, l.minutes, l.lanesOpen]),
    [
      ['standard', 'Lanes Closed', null, null],
      ['sentri', 'Update Pending', null, null],
      ['ready', '', null, null],
    ],
  );
  assert.deepEqual(
    c.walk.map((l) => [l.kind, l.status, l.minutes, l.lanesOpen]),
    [
      ['standard', 'N/A', null, null],
      ['ready', 'delay', 35, 2],
    ],
  );
});

test('a lane the crossing does not have is still left out', () => {
  const c = only(row('Open', { standard_lanes: lane('delay', '30', '4'), NEXUS_SENTRI_lanes: lane('N/A') }));
  assert.deepEqual(
    c.cars.map((l) => l.kind),
    ['standard'],
  );
  assert.equal(c.walk.length, 0);
});

test('an open crossing is not read as closed', () => {
  assert.equal(isPortClosed('Open'), false);
  assert.equal(isPortClosed(''), false);
  assert.equal(isPortClosed('Closed'), true);
  assert.equal(isPortClosed('Temporarily Closed'), true);
});

test('a feed that is not a list gives no report', () => {
  assert.equal(parseBorderFeed({}), null);
  assert.equal(parseBorderFeed([]), null);
});
