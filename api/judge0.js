'use strict';

// Judge0 CE language_id -> Wandbox free compiler mapping (fallback when RapidAPI is unsubscribed/unavailable)
const WANDBOX_COMPILERS = {
  71: { compiler: 'cpython-3.12.16', label: 'Python 3.12' },
  63: { compiler: 'nodejs-20.17.0', label: 'JavaScript (Node 20)' },
  74: { compiler: 'typescript-5.6.2', label: 'TypeScript 5.6' },
  54: { compiler: 'gcc-13.2.0', label: 'C++ (GCC 13.2)' },
  50: { compiler: 'gcc-13.2.0-c', label: 'C (GCC 13.2)' },
  62: { compiler: 'openjdk-jdk-21+35', label: 'Java 21', isJava: true },
  60: { compiler: 'go-1.27.4', label: 'Go' },
  73: { compiler: 'rust-1.100.0', label: 'Rust' },
  51: { compiler: 'mono-6.12.0.199', label: 'C# (Mono)' },
  82: { compiler: 'sqlite-3.46.1', label: 'SQL (SQLite)' },
  68: { compiler: 'php-8.3.12', label: 'PHP 8.3' },
  72: { compiler: 'ruby-3.4.9', label: 'Ruby 3.4' },
  46: { compiler: 'bash', label: 'Bash' }
};

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

async function runViaRapidApi({ sourceCode, languageId, stdin }) {
  const rapidApiKey = process.env.RAPIDAPI_KEY;
  const rapidApiHost = process.env.RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com';
  if (!rapidApiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(
      `https://${rapidApiHost}/submissions?base64_encoded=false&wait=true`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rapidapi-key': rapidApiKey,
          'x-rapidapi-host': rapidApiHost
        },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: Number(languageId) || 71,
          stdin: stdin || ''
        }),
        signal: controller.signal
      }
    );
    if (!response.ok) {
      return null; // Fall back to Wandbox on 401/403/429/5xx
    }
    const data = await response.json();
    if (data && (data.stdout !== undefined || data.stderr !== undefined || data.compile_output !== undefined)) {
      return { ...data, engine: 'judge0-rapidapi' };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function runViaWandbox({ sourceCode, languageId, stdin }) {
  const entry = WANDBOX_COMPILERS[Number(languageId)] || WANDBOX_COMPILERS[71];
  let code = sourceCode;
  if (entry.isJava) {
    // Wandbox saves Java source as prog.java, so public class Main causes a filename error
    code = code.replace(/\bpublic\s+class\s+\w+/, 'class Main');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        compiler: entry.compiler,
        stdin: stdin || ''
      }),
      signal: controller.signal
    });
    if (response.status === 429) {
      return { _rateLimited: true, error: 'Free compiler is temporarily busy (rate limited). Please retry in a few seconds.' };
    }
    if (!response.ok) {
      return { error: `Compiler returned HTTP ${response.status}` };
    }
    const data = await response.json();
    const statusCode = Number(data.status || 0);
    const compileError = String(data.compiler_error || '');
    const stdout = String(data.program_output || '');
    const stderr = String(data.program_error || '');

    return {
      stdout,
      stderr,
      compile_output: compileError,
      status: {
        id: compileError ? 6 : statusCode === 0 ? 3 : 11,
        description: compileError ? 'Compilation Error' : statusCode === 0 ? 'Accepted' : 'Runtime Error'
      },
      engine: `wandbox:${entry.compiler}`
    };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseBody(req.body);
    const sourceCode = String(body.source_code || body.sourceCode || '');
    const languageId = Number(body.language_id || body.languageId || 71);
    const stdin = String(body.stdin || '');

    if (!sourceCode.trim()) {
      return res.status(400).json({ error: 'Source code is required' });
    }
    if (sourceCode.length > 100000) {
      return res.status(400).json({ error: 'Source code exceeds 100KB limit' });
    }

    // 1. Try RapidAPI Judge0 if configured & subscribed
    const rapidResult = await runViaRapidApi({ sourceCode, languageId, stdin });
    if (rapidResult) {
      return res.status(200).json(rapidResult);
    }

    // 2. Fallback to free Wandbox compiler API
    const wandboxResult = await runViaWandbox({ sourceCode, languageId, stdin });
    if (wandboxResult && wandboxResult._rateLimited) {
      return res.status(429).json({ error: wandboxResult.error, _rateLimited: true });
    }
    if (wandboxResult && wandboxResult.error && !wandboxResult.status) {
      return res.status(502).json({ error: wandboxResult.error });
    }
    return res.status(200).json(wandboxResult);
  } catch (error) {
    console.error('Code execution proxy error:', error);
    return res.status(500).json({ error: 'Failed to execute code' });
  }
};
