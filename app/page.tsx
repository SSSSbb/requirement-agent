"use client";

import { FormEvent, useState } from "react";

type Task = {
  title: string;
  type: string;
  description: string;
};

type AnalyzeResult = {
  tasks: Task[];
  questions: string[];
  risks: string[];
};

export default function Home() {
  const [requirement, setRequirement] = useState("");
  const [AnalyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!requirement.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requirement }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "分析需求失败，请稍后重试。");
      }

      const result: AnalyzeResult = data;
      setAnalyzeResult(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "请求失败，请稍后重试。",
      );
      setAnalyzeResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Requirement Agent</h1>
          <p>把模糊想法拆成开发任务</p>
        </div>
        <span className="badge">演示模式</span>
      </header>

      <section className="intro">
        <p className="eyebrow">AI 产品规划助手</p>
        <h2>你想做什么？</h2>
        <p>输入一句需求，先看看它可以怎样拆分。</p>
      </section>

      <form className="input-card" onSubmit={handleSubmit}>
        <textarea
          value={requirement}
          onChange={(event) => setRequirement(event.target.value)}
          placeholder="例如：做一个用户登录功能，支持手机号验证码登录"
        />
        <div className="input-footer">
          <span>{requirement.length} 个字</span>
          <button disabled={loading} type="submit">
            {loading ? "正在拆解..." : "开始拆解"}
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <section className="result-card">
        <h2>开发任务</h2>

        {AnalyzeResult?.tasks.length === 0 ? (
          <p className="empty">提交需求后，任务会显示在这里。</p>
        ) : (
          <div className="task-list">
            {AnalyzeResult?.tasks.map((task, index) => (
              <article className="task" key={task.title}>
                <span className="number">{index + 1}</span>
                <div>
                  <div className="task-title">
                    <h3>{task.title}</h3>
                    <span className="type">{task.type}</span>
                  </div>
                  <p>{task.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="result-insights">
        <article className="result-unknown">
          <div className="insight-heading">
            <span className="insight-icon question-icon">?</span>
            <div>
              <h2>待确认问题</h2>
              <p>这些问题会影响最终方案</p>
            </div>
          </div>

          {AnalyzeResult?.questions.length ? (
            <ul className="insight-list">
              {AnalyzeResult.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          ) : (
            <p className="insight-empty">暂时没有需要确认的问题</p>
          )}
        </article>

        <article className="result-risk">
          <div className="insight-heading">
            <span className="insight-icon risk-icon">!</span>
            <div>
              <h2>风险提醒</h2>
              <p>提前留意可能的问题</p>
            </div>
          </div>

          {AnalyzeResult?.risks.length ? (
            <ul className="insight-list">
              {AnalyzeResult.risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
          ) : (
            <p className="insight-empty">暂时没有识别到明显风险</p>
          )}
        </article>
      </section>
    </main>
  );
}
