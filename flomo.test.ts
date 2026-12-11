import { describe, it, expect } from "vitest";
import { FlomoClient } from "./src/flomo.js";

describe("FlomoClient Mock Tests", () => {
  const client = new FlomoClient({ apiUrl: "http://fake.url" });

  it("应该能成功搜索到包含关键字的笔记", async () => {
    const result = await client.searchNote({ keyword: "技术" });
    expect(result.total).toBe(1);
    expect(result.data[0].id).toBe(3);
  });

  it("应该能按 ID 读取到对应的笔记详情", async () => {
    const note = await client.readNote({ id: 2 });
    expect(note.content).toContain("买牛奶");
  });

  it("读取不存在的笔记应该抛出异常", async () => {
    // 在 Vitest 中，断言异步代码报错的标准写法
    await expect(client.readNote({ id: 99 })).rejects.toThrow("找不到 ID 为 99 的笔记");
  });

  it("删除 ID 为 3 的笔记应该被权限拦截", async () => {
    await expect(client.deleteNote({ id: 3 })).rejects.toThrow("权限不足");
  });
  
  it("应该能成功删除 ID 为 1 的笔记", async () => {
    const result = await client.deleteNote({ id: 1 });
    expect(result.success).toBe(true);
  });
});
