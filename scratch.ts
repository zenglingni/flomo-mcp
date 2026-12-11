// test.ts
import { FlomoClient } from "./src/flomo.js";

async function runTests() {
  const client = new FlomoClient({ apiUrl: "fake" });

  console.log("--- 测试 read_note ---");
  try {
    const note = await client.readNote({ id: 2 });
    console.log("✅ 成功读取:", note.content);
  } catch (e: any) {
    console.error("❌ 失败:", e.message);
  }

  console.log("\n--- 测试 delete_note ---");
  try {
    await client.deleteNote({ id: 3 });
  } catch (e: any) {
    console.log("✅ 成功拦截报错:", e.message);
  }
}

runTests();
