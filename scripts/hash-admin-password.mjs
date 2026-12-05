import { createInterface } from "node:readline";
import bcrypt from "bcryptjs";

if (!process.stdin.isTTY || !process.stdin.setRawMode) {
  console.error("Run this script in a local interactive terminal so the password can be entered without echo.");
  process.exitCode = 1;
} else {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  prompt.close();
  process.stdout.write("Enter a strong admin password (minimum 12 characters): ");
  process.stdin.setRawMode(true);
  process.stdin.setEncoding("utf8");
  process.stdin.resume();

  let password = "";
  const finish = async () => {
    process.stdin.setRawMode(false);
    process.stdin.pause();
    process.stdout.write("\n");
    if (Buffer.byteLength(password, "utf8") < 12 || Buffer.byteLength(password, "utf8") > 72) {
      console.error("Password must be between 12 and 72 UTF-8 bytes.");
      process.exitCode = 1;
      return;
    }
    console.log(await bcrypt.hash(password, 12));
    password = "";
    console.log("Set this hash as ADMIN_PASSWORD_HASH in your private .env.local file.");
  };

  process.stdin.on("data", async (chunk) => {
    for (const character of chunk) {
      if (character === "\u0003") {
        process.stdout.write("\nCancelled.\n");
        process.exit(130);
      } else if (character === "\r" || character === "\n") {
        await finish();
      } else if (character === "\u007f" || character === "\b") {
        password = password.slice(0, -1);
      } else {
        password += character;
      }
    }
  });
}
