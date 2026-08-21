import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";

const taskSchema = z.object({
  title: z.string(),
  type: z.string(),
  description: z.string(),
});

const resultSchema = z.object({
  summary: z.string(),
  tasks: z.array(taskSchema),
  questions: z.array(z.string()),
  risks: z.array(z.string()),
});

const requestSchema = z.object({
  requirement: z.string().trim().min(1).max(2000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedRequest = requestSchema.safeParse(body);

    if (!parsedRequest.success) {
      return NextResponse.json(
        { error: "请输入有效的需求内容。" },
        { status: 400 },
      );
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;
    const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";

    if (!apiKey) {
      return NextResponse.json(
        { error: "服务端没有配置 DEEPSEEK_API_KEY。" },
        { status: 500 },
      );
    }

    const client = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com",
    });

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `你是一个需求分析助手。请严格返回 JSON，不要返回 Markdown 代码块。
JSON 格式必须是：
{
  "summary": "需求摘要",
  "tasks": [{ "title": "任务名称", "type": "前端/后端/数据库/其他", "description": "任务说明" }],
  "questions": ["需要确认的问题"],
  "risks": ["潜在风险"]
}
把需求拆成 3 到 8 个具体、可执行的开发任务。`,
        },
        {
          role: "user",
          content: parsedRequest.data.requirement,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "模型没有返回有效内容。" },
        { status: 502 },
      );
    }

    const result = resultSchema.safeParse(JSON.parse(content));

    if (!result.success) {
      return NextResponse.json(
        { error: "模型返回的数据格式不正确。" },
        { status: 502 },
      );
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error("分析需求失败：", error);
    return NextResponse.json(
      { error: "调用模型失败，请稍后重试。" },
      { status: 500 },
    );
  }
}
