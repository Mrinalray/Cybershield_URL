const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

function buildConversationMessages(message, history) {
  const conversationMessages = [];
  if (Array.isArray(history)) {
    for (const turn of history) {
      if (turn && turn.role === 'user') {
        conversationMessages.push({ role: 'user', parts: [{ text: String(turn.text ?? '') }] });
      } else if (turn && turn.role === 'model') {
        conversationMessages.push({ role: 'model', parts: [{ text: String(turn.text ?? '') }] });
      }
    }
  }
  conversationMessages.push({ role: 'user', parts: [{ text: `Analyze this message:\n\n${message}` }] });
  return conversationMessages;
}

function sanitizeAndParseResponse(rawText) {
  const cleaned = String(rawText || '{}').replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned || '{}');
}

function executeTask(task) {
  if (task.type === 'buildHistory') {
    return buildConversationMessages(task.message, task.history);
  }
  if (task.type === 'parseResponse') {
    return sanitizeAndParseResponse(task.rawText);
  }
  throw new Error(`Unknown worker task type: ${task.type}`);
}

if (!isMainThread && parentPort) {
  try {
    const result = executeTask(workerData);
    parentPort.postMessage({ ok: true, result });
  } catch (err) {
    parentPort.postMessage({ ok: false, error: err.message });
  }
}

function runScamWorkerTask(task) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: task });
    worker.once('message', (msg) => {
      if (msg && msg.ok) {
        resolve(msg.result);
      } else {
        reject(new Error(msg?.error || 'Worker task failed'));
      }
    });
    worker.once('error', reject);
    worker.once('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker stopped with exit code ${code}`));
      }
    });
  });
}

module.exports = {
  buildConversationMessages,
  sanitizeAndParseResponse,
  runScamWorkerTask,
};
