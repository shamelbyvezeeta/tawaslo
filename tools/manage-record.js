#!/usr/bin/env node
'use strict';
// Changes an existing record. Used by the "Manage record" GitHub Action (form values read from the
// run's event file, never printed). Actions:
//   update-details  change any of: name, whatsapp, links, backup contact, away note (needs fresh consent + date).
//                   Leave a field empty to keep it; type a single "-" to REMOVE it (e.g. whatsapp "-" = links only).
//   hide            turn the page OFF: active → hidden (page shows "not active"; details stay in the private record)
//   reactivate      turn the page ON again: hidden → active
//   retire          ERASES every personal field and the consent; page shows "not active"; code never reused
// Local use: npm run manage-record -- --code 7KQ2M9XH4D --action hide
const fs = require('fs');
const path = require('path');
const { normalizeCode } = require('./lib/codes');
const { validateRecord, normalizeEgyptMobile, cleanName, splitLinks, ROOT } = require('./lib/data');
const { readWorkflowInputs, maskInLogs, isTrue, readCliArgs } = require('./lib/inputs');

const ACTIONS = ['update-details', 'hide', 'reactivate', 'retire'];
const EDITABLE = ['name', 'whatsapp', 'links', 'backup_label', 'backup_whatsapp', 'away_message'];
const FIELDS = ['code', 'action', ...EDITABLE, 'consent_confirmed', 'consent_date'];
const mobile = (v) => (String(v ?? '').trim() ? (normalizeEgyptMobile(v) || String(v).trim()) : '');
const CLEAR = '-';

function fail(...errors) { const e = new Error('The record was NOT changed.'); e.errors = errors; throw e; }

function manageRecord(input, { root = ROOT } = {}) {
  const code = normalizeCode(String(input.code || ''));
  if (!code) fail('"code" must be the 10-character code of the record (e.g. 7KQ2M9XH4D)');
  const action = String(input.action || '').trim();
  if (!ACTIONS.includes(action)) fail(`"action" must be one of: ${ACTIONS.join(', ')}`);
  const file = path.join(root, 'records', `${code}.json`);
  if (!fs.existsSync(file)) fail(`there is no record with the code ${code}`);
  let cur;
  try { cur = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); } catch (_) { cur = null; }
  if ((!cur || typeof cur !== 'object') && action !== 'retire') fail(`records/${code}.json is not valid JSON — fix the file first, or retire the record`);
  cur = cur || {};
  const status = String(cur.status || '').trim();
  let next;
  if (action === 'retire') {
    if (status === 'retired') fail(`record ${code} is already retired`);
    next = { status: 'retired', name: '', whatsapp: '', links: [], backup_label: '', backup_whatsapp: '', away_message: '', consent_confirmed: false, consent_date: '' };
  } else {
    if (status === 'retired') fail(`record ${code} is retired: its details were erased and it cannot be reused. Use "Add record" to create a new code`);
    if (status === 'unassigned') fail(`record ${code} is a blank (unassigned) code: fill in its details from the admin site (tawaslo.github.io/admin)`);
    next = {
      status, name: cleanName(cur.name), whatsapp: mobile(cur.whatsapp), links: Array.isArray(cur.links) ? cur.links : [],
      backup_label: cleanName(cur.backup_label), backup_whatsapp: mobile(cur.backup_whatsapp), away_message: String(cur.away_message ?? '').trim(),
      consent_confirmed: cur.consent_confirmed === true, consent_date: String(cur.consent_date ?? ''),
    };
    if (action === 'hide') {
      if (status !== 'active') fail(`record ${code} is not active, so it cannot be hidden`);
      next.status = 'hidden';
    } else if (action === 'reactivate') {
      if (status !== 'hidden') fail(`record ${code} is not hidden, so it cannot be reactivated`);
      next.status = 'active';
    } else { // update-details
      const given = EDITABLE.filter((k) => String(input[k] ?? '').trim() !== '');
      if (!given.length) fail(`fill in at least one field to change (${EDITABLE.join(', ')}); type "${CLEAR}" to remove one`);
      if (!isTrue(input.consent_confirmed)) fail('tick the consent box: the person must agree to publish the new details');
      for (const k of given) {
        const v = String(input[k]).trim();
        if (v === CLEAR) { next[k] = k === 'links' ? [] : ''; continue; }
        if (k === 'name' || k === 'backup_label') next[k] = cleanName(v);
        else if (k === 'whatsapp' || k === 'backup_whatsapp') next[k] = mobile(v);
        else if (k === 'links') next[k] = splitLinks(v);
        else next[k] = v.replace(/\s+/g, ' ');
      }
      if (given.includes('name') && String(input.name).trim() === CLEAR) fail('the display name cannot be removed');
      next.consent_confirmed = true;
      next.consent_date = String(input.consent_date || '').trim();
    }
  }
  const v = validateRecord(code, next);
  if (v.errors.length) fail(...v.errors.map((x) => x.replace(`records/${code}.json: `, '')));
  fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
  return { code, action, status: next.status, file: `records/${code}.json` };
}

if (require.main === module) {
  const input = process.env.GITHUB_ACTIONS === 'true' ? readWorkflowInputs() : readCliArgs(FIELDS);
  maskInLogs(EDITABLE.flatMap((k) => (k === 'links' ? splitLinks(input[k]) : [input[k]])).filter((v) => v && v !== CLEAR));
  const summary = (lines) => process.env.GITHUB_STEP_SUMMARY && fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
  try {
    const r = manageRecord(input);
    console.log(`Record ${r.code}: ${r.action} done (status now: ${r.status})`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `code=${r.code}\naction=${r.action}\n`);
    summary([`## ✅ Record \`${r.code}\`: ${r.action}`, '', `- Status now: **${r.status}**`, '- The public page updates in about 2 minutes (phones may show the old page for up to 10 minutes).',
      ...(r.action === 'retire' ? ['- All personal details were erased from the current record. Older versions still exist in the repository history — see docs/PRIVACY_AND_PUBLIC_DATA.md for full deletion.'] : []), '']);
  } catch (e) {
    console.error('❌ ' + e.message);
    (e.errors || []).forEach((x) => console.error('   - ' + x));
    summary(['## ❌ Record not changed', '', ...(e.errors || [e.message]).map((x) => '- ' + x), '', 'Nothing was saved or published.']);
    process.exit(1);
  }
}
module.exports = { manageRecord, ACTIONS };
