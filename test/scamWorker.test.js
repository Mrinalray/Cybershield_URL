const test = require('node:test');
const assert = require('node:assert/strict');
const { runScamWorkerTask } = require('../scamWorker');

test('builds conversation history in worker thread (#218)', async () => {
  const messages = await runScamWorkerTask({
    type: 'buildHistory',
    message: 'Click this link for a prize',
    history: [
      { role: 'user', text: 'prev question' },
      { role: 'model', text: 'prev answer' },
      { role: 'ignored', text: 'skip' },
    ],
  });

  assert.equal(messages.length, 3);
  assert.deepEqual(messages[0], { role: 'user', parts: [{ text: 'prev question' }] });
  assert.deepEqual(messages[1], { role: 'model', parts: [{ text: 'prev answer' }] });
  assert.match(messages[2].parts[0].text, /Click this link for a prize/);
});

test('strips markdown code fences and parses JSON in worker thread (#218)', async () => {
  const parsed = await runScamWorkerTask({
    type: 'parseResponse',
    rawText: '```json\n{"classification":"danger","confidence":95}\n```',
  });

  assert.deepEqual(parsed, { classification: 'danger', confidence: 95 });
});
