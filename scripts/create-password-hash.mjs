import { createPasswordHash } from "../server/auth.mjs";

const password = process.env.TODO_AUTH_PASSWORD;

if (!password) {
  console.error("请在终端临时设置 TODO_AUTH_PASSWORD 后再运行此命令，密码不会写入项目文件。");
  process.exitCode = 1;
} else {
  console.log(`TODO_AUTH_PASSWORD_HASH=${await createPasswordHash(password)}`);
}
