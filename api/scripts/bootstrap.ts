
import { hashPassword, makeSalt, magicToken } from "../src/utils/password.js"
import { db } from "../src/db/db.js";
import { NewUser } from "../src/db/types.js";
import {Role} from "@umf/shared/users"
import { userTable } from "../src/db/schema.js";

const username = process.env.ADMIN_USERNAME ?? "umf-admin";
const password = process.env.ADMIN_PASSWORD ?? "change-me";


const salt = makeSalt();
const passwordHash = hashPassword(password, salt);
const signInToken = magicToken();

var admin: NewUser = {
  username: username,
  realname: "Real Admin",
  password_hash: passwordHash,
  password_salt: salt,
  sign_in_token: signInToken,
  role: Role.ADMIN
};

await db.insertInto("users")
  .values(admin)
  .execute();

console.log("✅ Admin created");
