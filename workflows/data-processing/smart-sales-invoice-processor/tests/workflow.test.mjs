// Runs the Code nodes of workflow.json, loaded from the file, through the
// success path with the cases in cases.json. Run: node --test workflows/
//
// shortcut: Webhook, Data table, Aggregate and Set nodes are emulated here from
// their parameters, not run by n8n. Re-check on a real n8n instance when
// one of those nodes changes or n8n changes their item shape.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const workflow = JSON.parse(readFileSync(new URL('../workflow.json', import.meta.url), 'utf8'));
const { products, cases } = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8'));

function getNode(name) {
  const node = workflow.nodes.find(n => n.name === name);
  assert.ok(node, `node missing in workflow.json: ${name}`);
  return node;
}

// "={{ $json.subtotal }}" -> "subtotal"
function jsonField(expression) {
  const match = /^=\{\{\s*\$json\.(\w+)\s*\}\}$/.exec(expression);
  assert.ok(match, `unsupported expression in emulated node: ${expression}`);
  return match[1];
}

const toItems = list => list.map(json => ({ json }));
// JSON round trip: plain objects of this realm, as n8n serialises item data
const plain = value => JSON.parse(JSON.stringify(value));

// Code node, mode "Run Once for All Items"
function runCode(name, input, outputs) {
  const items = toItems(input);
  const $input = { all: () => items, first: () => items[0], last: () => items.at(-1) };
  const $ = ref => {
    if (!(ref in outputs)) throw new Error(`Referenced node is unexecuted or missing: ${ref}`);
    const refItems = toItems(outputs[ref]);
    return { all: () => refItems, first: () => refItems[0], item: refItems[0] };
  };
  const result = vm.runInNewContext(
    `(() => {\n${getNode(name).parameters.jsCode}\n})()`,
    { $input, $, $json: items[0]?.json },
  );
  return plain([result].flat().map(r => (r && typeof r === 'object' && 'json' in r ? r.json : r)));
}

// Data table insert: stores the mapped columns, returns the stored row
function insertRow(input) {
  const mapping = getNode('Insert row').parameters.columns.value;
  return input.map((json, index) => ({
    id: index + 1,
    ...Object.fromEntries(Object.entries(mapping).map(([column, expr]) => [column, json[jsonField(expr)]])),
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }));
}

// Aggregate "All Item Data" into the default field "data"
function aggregate(input) {
  const { parameters } = getNode('Aggregate');
  assert.equal(parameters.aggregate, 'aggregateAllItemData');
  return [{ [parameters.destinationFieldName ?? 'data']: input }];
}

// Set node without "Include Other Fields": keeps only the assigned fields
function setFields(name, input) {
  const { parameters } = getNode(name);
  assert.ok(!parameters.includeOtherFields, `${name}: includeOtherFields not emulated`);
  const assignments = parameters.assignments.assignments;
  return input.map(json => Object.fromEntries(assignments.map(a => [a.name, json[jsonField(a.value)]])));
}

function runWorkflow(csv) {
  const outputs = { 'Load Product Catalog': products };
  const step = (name, fn) => (outputs[name] = fn());
  step('Parse & Validate CSV', () => runCode('Parse & Validate CSV', [{ data: csv }], outputs));
  step('Enrich with Product Data', () => runCode('Enrich with Product Data', products, outputs));
  step('Calculate Invoice Totals', () => runCode('Calculate Invoice Totals', outputs['Enrich with Product Data'], outputs));
  step('Check for Duplicates', () => runCode('Check for Duplicates', outputs['Calculate Invoice Totals'], outputs));
  assert.ok(!outputs['Check for Duplicates'][0].no_valid_invoices, 'unexpected duplicate branch');
  step('Insert row', () => insertRow(outputs['Check for Duplicates']));
  step('Aggregate', () => aggregate(outputs['Insert row']));
  step('Prepare Email Notifications', () => runCode('Prepare Email Notifications', outputs.Aggregate, outputs));
  step('Email Output Preview', () => setFields('Email Output Preview', outputs['Prepare Email Notifications']));
  step('Merge Results', () => runCode('Merge Results', outputs['Email Output Preview'], outputs));
  return outputs;
}

for (const testCase of cases) {
  test(testCase.name, () => {
    const { expect } = testCase;
    if (expect.error) {
      assert.throws(() => runWorkflow(testCase.csv), err => err.message.includes(expect.error));
      return;
    }

    const outputs = runWorkflow(testCase.csv);
    assert.equal(outputs['Merge Results'].length, 1, 'Merge Results must return one summary item');
    const summary = outputs['Merge Results'][0];

    assert.equal(summary.success, true);
    assert.match(summary.processed_at, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(summary.invoice_count, expect.invoices.length, 'invoice_count');
    assert.ok(Array.isArray(summary.invoices), 'invoices must be an array');
    assert.deepEqual(
      summary.invoices.map(({ customer_email, subtotal, total_tax, grand_total }) => ({ customer_email, subtotal, total_tax, grand_total })),
      expect.invoices,
    );
    for (const invoice of summary.invoices) assert.match(invoice.invoice_id, /^INV-\d+-\d+$/);

    // one prepared confirmation per invoice, none lost
    assert.equal(summary.email_notifications.length, summary.invoices.length, 'email_notifications count');
    summary.email_notifications.forEach((email, index) => {
      const invoice = summary.invoices[index];
      assert.equal(email.to, invoice.customer_email);
      assert.equal(email.subject, `Invoice ${invoice.invoice_id} - Order Confirmation`);
      assert.ok(email.body.includes(`Grand Total: $${invoice.grand_total.toFixed(2)}`), 'body shows grand total');
    });
  });
}
