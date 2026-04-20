import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  console.error(
    "Missing required environment variables. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false
  }
});

const seedUsers = [
  {
    email: "admin@devflow.local",
    password: "Vishwa@24##",
    fullName: "Vishwa Admin",
    role: "admin"
  },
  {
    email: "vishwajeet@devflow.local",
    password: "Vishwa@24",
    fullName: "vishwajeet",
    role: "member"
  }
];

async function ensureUser({ email, password, fullName, role }) {
  const existingUsers = [];
  let page = 1;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200
    });

    if (error) {
      throw error;
    }

    const users = data.users ?? [];
    existingUsers.push(...users);

    if (users.length < 200) {
      break;
    }

    page += 1;
  }

  const existing = existingUsers.find((user) => user.email === email);

  if (existing) {
    const { error: authError } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email,
      user_metadata: {
        full_name: fullName
      },
      app_metadata: {
        role
      }
    });

    if (authError) {
      throw authError;
    }

    const { error: profileError } = await supabase.from("users").upsert({
      id: existing.id,
      email,
      full_name: fullName,
      role,
      is_active: true,
      deactivated_at: null
    });

    if (profileError) {
      throw profileError;
    }

    return { id: existing.id, email, created: false, role };
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName
    },
    app_metadata: {
      role
    }
  });

  if (error || !data.user) {
    throw error ?? new Error(`Failed to create user ${email}`);
  }

  const { error: profileError } = await supabase.from("users").upsert({
    id: data.user.id,
    email,
    full_name: fullName,
    role,
    is_active: true,
    deactivated_at: null
  });

  if (profileError) {
    throw profileError;
  }

  return { id: data.user.id, email, created: true, role };
}

async function main() {
  const results = [];

  for (const user of seedUsers) {
    results.push(await ensureUser(user));
  }

  console.log("Seeded users:");
  for (const result of results) {
    console.log(
      `- ${result.email} | role=${result.role} | ${result.created ? "created" : "updated"} | id=${result.id}`
    );
  }
}

main().catch((error) => {
  console.error("Failed to seed users.");
  console.error(error);
  process.exit(1);
});
