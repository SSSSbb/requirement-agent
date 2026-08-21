"use client";

import { FormEvent, useState } from "react";

type Task = {
  title: string;
  type: string;
  description: string;
};

type AnalyzeResult = {
  tasks: Task[];
};

export default function Home() {
  const [requirement, setRequirement] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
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
      setTasks(result.tasks);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "请求失败，请稍后重试。",
      );
      setTasks([]);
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

        {tasks.length === 0 ? (
          <p className="empty">提交需求后，任务会显示在这里。</p>
        ) : (
          <div className="task-list">
            {tasks.map((task, index) => (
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
    </main>
  );
}
