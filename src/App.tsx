import React, { useCallback, useMemo, useState } from 'react';

type LyricsResponse = {
  title: string;
  lyrics: string;
  title_en: string;
  lyrics_en: string
  inspiration: string;
};

const FALLBACK_BACKEND = '';
const BACKEND_BASE = (typeof __BACKEND_URL__ !== 'undefined' && __BACKEND_URL__) || FALLBACK_BACKEND;
const buildEndpoint = () => {
  const normalized = BACKEND_BASE.trim().replace(/\/$/, '');
  // const normalized = 'localhost:8787';
  return normalized ? `${normalized}/api/lyrics` : '/api/lyrics';
};

const suggestions = ['小熊捉迷藏', '关于四季更替的儿歌', '睡前想听的摇篮曲', '关于太空的童谣'];

function App() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<LyricsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endpoint = useMemo(buildEndpoint, []);

  const disabled = !prompt.trim() || loading;

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (disabled) return;
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: prompt.trim() }),
        });

        // const response = await fetch('http://localhost:8787/health', {
        //    method: 'GET',
        // })
        console.log('response-health', response)
        if (!response.ok) {
          throw new Error(`服务返回 ${response.status}`);
        }
        const data: LyricsResponse = await response.json();
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '未知错误');
      } finally {
        setLoading(false);
      }
    },
    [disabled, endpoint, prompt]
  );

  return (
    <main className="app-shell">
      <header>
        <h3>儿歌推荐</h3>
        <p className="subtitle">输入一个故事或主题，AI Agent 会返回最贴近的儿歌曲段</p>
      </header>

      <section className="card">
        <form onSubmit={handleSubmit}>
          <label htmlFor="prompt">描述你的儿歌场景</label>
          <div className='promptWrap'>
            <textarea
              id="prompt"
              placeholder="例如：关于夏天海边的欢乐亲子时光"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={2}
            />
            <button type="submit" disabled={disabled}>
              {loading ? '生成中...' : '查找'}
            </button>
          </div>
        </form>
        <div className="suggestions">
          <span>灵感示例：</span>
          {suggestions.map((text) => (
            <button key={text} type="button" onClick={() => setPrompt(text)}>
              {text}
            </button>
          ))}
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="cardWrap" >
        <section className="card result">
          <p className="tag">{result.inspiration}</p>
          <h2>{result.title}</h2>
          <pre>{result.lyrics}</pre>
        </section>
        <section className="card result">
          <p className="tag">{result.inspiration}</p>
          <h2>{result.title}</h2>
          <pre>{result.lyrics_en}</pre>
        </section>
        </div>
      )}
    </main>
  );
}

export default App;
