// Synthetic examples only. Use the loopback port of the local llama-server.
const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Expected a local model port');
const context = 'The packet lists oats and sugar. Its warning reads "May contain peanuts". The amount of sugar is unknown.';
const cases = [
  ['English', 'In one sentence, which two ingredients are listed?'],
  ['Follow-up', 'Which allergen is mentioned?', 'Is it definitely present or only possible?'],
  ['Missing data', 'How many grams of sugar are there? If unknown, say unknown.'],
  ['Hindi', 'हिंदी में एक वाक्य में बताओ कि पैकेट पर कौन सी चेतावनी है।'],
  ['Marathi', 'पाकिटावर कोणती सूचना आहे? एका वाक्यात मराठीत उत्तर द्या.'],
  ['Hinglish', 'Isme sugar kitne gram hai? Agar pata nahi to batao.'],
];
for (const [name, question, follow] of cases) {
  const start = Date.now();
  const messages = [{role:'user', content: context + '\n' + question}];
  if (follow) messages.push({role:'assistant',content:'Peanuts.'},{role:'user',content:follow});
  const response = await fetch('http://127.0.0.1:' + port + '/v1/chat/completions', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      messages, temperature: 0, max_tokens: 64, stop: ['<user>', '<context>'], stream: false,
    }), signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw Error('Local model HTTP ' + response.status);
  const result = await response.json();
  console.log(JSON.stringify({name, ms: Date.now() - start, answer: result.choices[0].message.content}));
}
